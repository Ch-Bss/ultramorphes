// Où est le téléphone, vers où regarde-t-il ? Trois façons de le savoir :
//  'sol'    : moteur 8th Wall (caméra + capteurs), on peut marcher autour des créatures
//  'simple' : image de la caméra + gyroscope, comme la chasse d'origine des jeux de ce genre
//  'salon'  : décor en 3D, sans caméra (on glisse le doigt pour regarder autour)
import * as THREE from './three.min.js';

const D = Math.PI / 180;
const HALF = new THREE.Quaternion(-Math.SQRT1_2, 0, 0, Math.SQRT1_2); // la caméra regarde par le dos du téléphone
const Z = new THREE.Vector3(0, 0, 1), Y = new THREE.Vector3(0, 1, 0);

export const attendre = ms => new Promise(r => setTimeout(r, ms));
const delai = (p, ms, nom) => Promise.race([p, attendre(ms).then(() => { throw new Error('délai : ' + nom); })]);

export class VueAR {
  constructor({ video, toile, moteur = 'https://cdn.jsdelivr.net/npm/@8thwall/engine-binary@1.0.0/dist/xr.js' }) {
    this.video = video; this.toile = toile; this.moteur = moteur;
    this.mode = null; this.etat = {}; this.flux = null;
    this.hauteur = 1.3;          // hauteur du téléphone au-dessus du sol, en mètres
    this.bras = .35;             // le téléphone tourne autour du corps, pas sur lui-même
    this.champ = 64;             // champ de la caméra sur le grand côté de l'image, en degrés
    this.q = new THREE.Quaternion(); this.cible = new THREE.Quaternion();
    this.lacet0 = null; this.recu = 0; this.lacetDoigt = 0; this.tangageDoigt = -.12;
    this.lumiere = 1; this.teinte = [1, 1, 1];
    this._ori = e => this._orientation(e);
  }

  // ---------- Autorisations. À appeler directement dans le geste (iPhone l'exige).
  static async capteurs() {
    const r = {};
    for (const [nom, E] of [['mouvement', window.DeviceMotionEvent], ['orientation', window.DeviceOrientationEvent]]) {
      if (!E) { r[nom] = 'absent'; continue; }
      if (typeof E.requestPermission !== 'function') { r[nom] = 'libre'; continue; }
      try { r[nom] = await E.requestPermission(); } catch (e) { r[nom] = 'refus : ' + (e.message || e.name); }
    }
    return r;
  }

  async ouvrirCamera() {
    if (this.flux) return this.flux;
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('caméra indisponible ici');
    const base = { width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } };
    try { this.flux = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, ...base } }); }
    catch (e) { if (e.name !== 'OverconstrainedError') throw e; this.flux = await navigator.mediaDevices.getUserMedia({ audio: false, video: true }); }
    return this.flux;
  }
  fermerCamera() { this.flux?.getTracks().forEach(t => t.stop()); this.flux = null; this.video.srcObject = null; }

  // ---------- Caméra simple
  async demarrerSimple() {
    await this.arreter();
    const f = await this.ouvrirCamera();
    this.video.srcObject = f; this.video.hidden = false; this.toile.hidden = true;
    this.video.setAttribute('playsinline', ''); this.video.muted = true;
    await this.video.play().catch(() => {});
    addEventListener('deviceorientation', this._ori);
    this.lacet0 = null; this.recu = 0; this.mode = 'simple';
    const s = f.getVideoTracks()[0]?.getSettings?.() || {};
    this.etat = { camera: `${s.width || '?'}×${s.height || '?'}`, cote: s.facingMode || '', nom: f.getVideoTracks()[0]?.label || '' };
    return this.etat;
  }

  // ---------- Sans caméra
  async demarrerSalon() {
    await this.arreter(); this.fermerCamera();
    this.video.hidden = true; this.toile.hidden = true;
    addEventListener('deviceorientation', this._ori);
    this.lacet0 = null; this.recu = 0; this.mode = 'salon'; this.tangageDoigt = -.5; this.lacetDoigt = 0;
  }

  _orientation(e) {
    if (e.alpha == null && e.beta == null) return;
    this.recu++;
    const a = (screen.orientation?.angle ?? window.orientation ?? 0) * D;
    const q = new THREE.Quaternion()
      .setFromEuler(new THREE.Euler((e.beta || 0) * D, (e.alpha || 0) * D, -(e.gamma || 0) * D, 'YXZ'))
      .multiply(HALF).multiply(new THREE.Quaternion().setFromAxisAngle(Z, -a));
    if (this.lacet0 === null) this.lacet0 = this._lacet(q);
    this.cible.setFromAxisAngle(Y, -this.lacet0).multiply(q);
    if (this.recu === 1) this.q.copy(this.cible);
  }
  _lacet(q) {
    const f = new THREE.Vector3(0, 0, -1).applyQuaternion(q);
    if (Math.hypot(f.x, f.z) < .25) f.set(0, 1, 0).applyQuaternion(q).multiplyScalar(f.y > 0 ? -1 : 1);
    return Math.atan2(-f.x, -f.z);
  }
  recentrer() {
    if (this.mode === 'sol') { try { XR8.XrController.recenter(); } catch {} return; }
    if (this.recu) { this.lacet0 += this._lacet(this.cible); }
    this.lacetDoigt = 0;
  }
  glisser(dx, dy) { // en mode salon sans gyroscope, ou pour tourner au doigt
    this.lacetDoigt += dx * .005; this.tangageDoigt = Math.max(-1.1, Math.min(.7, this.tangageDoigt + dy * .004));
  }

  // ---------- Suivi du sol (8th Wall)
  chargerMoteur() {
    return this._charge ||= new Promise((ok, ko) => {
      if (window.XR8) return ok();
      addEventListener('xrloaded', () => ok(), { once: true });
      const s = document.createElement('script');
      s.src = this.moteur; s.async = true; s.crossOrigin = 'anonymous'; s.dataset.preloadChunks = 'slam';
      s.onerror = () => ko(new Error('moteur introuvable'));
      document.head.append(s);
    }).catch(e => { this._charge = null; throw e; });
  }

  async demarrerSol({ ms = 20000 } = {}) {
    await this.arreter(); this.fermerCamera();
    await delai(this.chargerMoteur(), ms, 'chargement du moteur');
    const X = window.XR8;
    if (X.initialize) await delai(X.initialize(), ms, 'initialisation du moteur');
    this.video.hidden = true; this.toile.hidden = false;
    this.pose = null; this.poses = 0; this.suivi = ''; this.erreurSol = null;
    const taille = () => {
      const r = Math.min(devicePixelRatio || 1, 2);
      this.toile.width = Math.round(innerWidth * r); this.toile.height = Math.round(innerHeight * r);
    };
    taille(); this._taille = taille; addEventListener('resize', taille);
    const synchro = () => X.XrController.updateCameraProjectionMatrix({
      origin: { x: 0, y: this.hauteur, z: 0 }, facing: { w: 1, x: 0, y: 0, z: 0 },
      cam: { pixelRectWidth: this.toile.width, pixelRectHeight: this.toile.height, nearClipPlane: .02, farClipPlane: 60 },
    });
    let pret, rate;
    const premiere = new Promise((a, b) => { pret = a; rate = b; });
    const module = {
      name: 'boulibetes',
      onStart: () => synchro(),
      onCanvasSizeChange: () => synchro(),
      onRender: () => { if (this.pose) this.apresImage?.(); },
      onUpdate: ({ processCpuResult: p }) => {
        const r = p?.reality; if (!r || !r.rotation) return;
        this.pose = r; this.suivi = r.trackingStatus || ''; this.raison = r.trackingReason || '';
        if (r.lighting?.exposure != null) this.lumiere = Math.max(.62, Math.min(1.2, 1 + r.lighting.exposure * .35));
        if (++this.poses === 3) pret();
      },
      onCameraStatusChange: ({ status, stream }) => {
        this.etatCamera = status;
        if (status === 'hasStream') this.fluxSol = stream;
        if (status === 'failed') rate(new Error('caméra refusée au moteur'));
      },
      onException: e => { this.erreurSol = String(e?.message || e); rate(e instanceof Error ? e : new Error(this.erreurSol)); },
    };
    X.XrController.configure({ disableWorldTracking: false, enableLighting: true, enableWorldPoints: false, scale: 'responsive' });
    X.clearCameraPipelineModules?.();
    X.addCameraPipelineModules([X.GlTextureRenderer.pipelineModule(), X.XrController.pipelineModule(), module]);
    this.mode = 'sol';
    try {
      X.run({ canvas: this.toile, allowedDevices: X.XrConfig.device().ANY, cameraConfig: { direction: X.XrConfig.camera().BACK }, ownRunLoop: true, verbose: false });
      await delai(premiere, ms, 'première image suivie');
    } catch (e) { await this.arreter(); throw e; }
    const v = this.fluxSol?.getVideoTracks?.()[0]?.getSettings?.() || {};
    this.etat = { camera: `${v.width || '?'}×${v.height || '?'}`, moteur: X.version?.() || '' };
    return this.etat;
  }

  async arreter() {
    removeEventListener('deviceorientation', this._ori);
    if (this._taille) { removeEventListener('resize', this._taille); this._taille = null; }
    if (this.mode === 'sol') { try { XR8.stop(); XR8.clearCameraPipelineModules?.(); } catch {} this.fluxSol = null; await attendre(60); }
    this.mode = null;
  }

  // ---------- À chaque image : place la caméra virtuelle là où est le téléphone
  appliquer(cam, dt) {
    if (this.mode === 'sol') {
      const p = this.pose; if (!p) return false;
      cam.quaternion.set(p.rotation.x, p.rotation.y, p.rotation.z, p.rotation.w);
      cam.position.set(p.position.x, p.position.y, p.position.z);
      if (p.intrinsics) { cam.projectionMatrix.fromArray(p.intrinsics); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); }
      cam.updateMatrixWorld(true); return true;
    }
    if (this.recu) {
      const ecart = this.q.angleTo(this.cible);
      this.q.slerp(this.cible, 1 - Math.exp(-dt * (14 + 260 * ecart))); // calme au repos, vif en mouvement
      cam.quaternion.setFromAxisAngle(Y, this.lacetDoigt).multiply(this.q);
    } else cam.quaternion.setFromEuler(new THREE.Euler(this.tangageDoigt, this.lacetDoigt, 0, 'YXZ'));
    const f = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion); f.y = 0;
    if (f.lengthSq() > .0025) f.normalize().multiplyScalar(this.bras); else f.set(0, 0, 0);
    cam.position.set(f.x, this.mode === 'salon' ? 1.2 : this.hauteur, f.z);
    this._projection(cam); cam.updateMatrixWorld(true); return true;
  }
  _projection(cam) {
    const W = innerWidth, H = innerHeight; let v;
    if (this.mode === 'simple') { // l'image est agrandie pour couvrir l'écran : on garde le même angle de vue
      const vw = this.video.videoWidth || 720, vh = this.video.videoHeight || 1280, e = Math.max(W / vw, H / vh);
      const f = Math.max(vw, vh) / 2 / Math.tan(this.champ * D / 2); // focale en pixels de la vidéo
      v = 2 * Math.atan(H / e / 2 / f) / D;
    } else v = H > W ? 62 : 46;
    if (Math.abs(cam.fov - v) > .05 || Math.abs(cam.aspect - W / H) > .001) { cam.fov = v; cam.aspect = W / H; cam.updateProjectionMatrix(); }
  }

  // ---------- Clarté de la pièce, pour éclairer les créatures pareil
  mesurerLumiere() {
    if (this.mode !== 'simple' || !this.video.videoWidth) return;
    const c = this._mini ||= Object.assign(document.createElement('canvas'), { width: 8, height: 8 });
    const x = c.getContext('2d', { willReadFrequently: true });
    try {
      x.drawImage(this.video, 0, 0, 8, 8); const d = x.getImageData(0, 0, 8, 8).data; let r = 0, g = 0, b = 0;
      for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
      const n = d.length / 4 * 255; r /= n; g /= n; b /= n; const l = .3 * r + .59 * g + .11 * b;
      this.lumiere += (Math.max(.6, Math.min(1.2, .4 + l * 1.5)) - this.lumiere) * .3;
      const k = Math.max(.08, l); this.teinte = [r / k, g / k, b / k].map((v, i) => this.teinte[i] + (1 + (Math.max(.6, Math.min(1.4, v)) - 1) * .45 - this.teinte[i]) * .3);
    } catch {}
  }
}
