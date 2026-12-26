// Les créatures en 3D : lecture des modèles, matière, visage expressif et animation.
import * as THREE from './three.min.js';
import { F } from './fiches.js';
import { animer, preparer, DUREE } from './anime.js';

const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), { sin, cos, abs, max, min, PI, exp } = Math;
const doux = x => { x = cl(x); return x * x * (3 - 2 * x); };
export const versAngle = (a, b, s) => { const d = Math.atan2(sin(b - a), cos(b - a)); return a + cl(d, -s, s); };

// ---------- Lecture d'un modèle (.bin fabriqué par l'atelier de sculpture)
// Les modèles sont rangés par paquets JSON (une lignée, ou cinq créatures) : { nom: maillage en base 64 }.
const cache = new Map(), paquets = new Map(), octets = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i); return a.buffer; };
let panne = -1e9; export const pretes = new Set(), enPanne = () => navigator.onLine === false || performance.now() - panne < 25000;
const prendre = async (u, f) => { for (let i = 0; ; i++) try { const r = await fetch(u, { signal: AbortSignal.timeout?.(90000) }); if (!r.ok) throw new Error(`${u} : ${r.status}`); return await r[f](); } catch (e) { if (/ : 404/.test(e.message)) throw e; panne = performance.now(); if (i > 1) throw e; await new Promise(o => setTimeout(o, 800 * (i + 1))); } };
function paquet(n) { if (!paquets.has(n)) paquets.set(n, prendre(`data/${n}.json`, 'json').catch(e => { paquets.delete(n); throw e; })); return paquets.get(n); }
const TY = { c: 'image/webp', n: 'image/jpeg', m: 'image/webp' };
export function modele(id, brut) {
  if (!cache.has(id)) cache.set(id, (brut ? prendre(`${brut}${id}.bin`, 'arrayBuffer').then(async b => { const m = lire(b); if (m.h.tx) for (const [k, x] of [['c', 'webp'], ['n', 'jpg'], ['m', 'webp']]) m.src[k] = await prendre(`${brut}${id}-${k}.${x}`, 'blob'); return m; })
    : paquet(F[id]?.paquet || 'u-' + id).then(p => { const m = lire(octets(p[id])); delete p[id]; if (m.h.tx) for (const k in TY) { m.src[k] = new Blob([octets(p[id + '-' + k])], { type: TY[k] }); delete p[id + '-' + k]; } return m; })).then(m => { pretes.add(id); return m; }).catch(e => { cache.delete(id); throw e; }));
  return cache.get(id);
}
// Les textures ne restent en mémoire vidéo que pour les créatures visibles et les dernières vues.
const chargees = new Set();
function textures(m) {
  m.vu = performance.now(); return m.tx ||= Promise.all(['c', 'n', 'm'].map(k => createImageBitmap(m.src[k]))).then(L => { chargees.add(m); const t = {}; ['c', 'n', 'm'].forEach((k, i) => { const x = t[k] = new THREE.Texture(L[i]); x.flipY = false; x.generateMipmaps = true; x.minFilter = THREE.LinearMipmapLinearFilter; x.anisotropy = 6; if (k === 'c') x.colorSpace = THREE.SRGBColorSpace; x.needsUpdate = true; }); return t; });
}
function menage() { const L = [...chargees].filter(m => !m.refs).sort((a, b) => a.vu - b.vu); while (chargees.size > 9 && L.length) { const m = L.shift(); chargees.delete(m); m.tx.then(t => { for (const k in t) { t[k].dispose(); t[k].image.close?.(); } }); m.tx = null; } }
function lire(b) {
  const t = new Uint32Array(b, 0, 2); if (t[0] !== 0x45544542) throw new Error('modèle illisible');
  const h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, t[1]))); let o = 8 + t[1];
  const prend = (T, n, pad = 0) => { const a = new T(b, o, n); o += n * T.BYTES_PER_ELEMENT + pad; return a; };
  const pos = (n, sc) => { const p = prend(Int16Array, n * 3, n % 2 ? 2 : 0), f = new Float32Array(n * 3), k = sc / 32767; for (let i = 0; i < f.length; i++) f[i] = p[i] * k; return f; };
  const g = new THREE.BufferGeometry(), n = h.nv;
  g.setAttribute('position', new THREE.BufferAttribute(pos(n, h.sc), 3));
  const N = new THREE.InterleavedBuffer(prend(Int8Array, n * 4), 4); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(N, 3, 0, true));
  if (h.tx) g.setAttribute('uv', new THREE.BufferAttribute(prend(Uint16Array, n * 2), 2, true));
  else { const C = new THREE.InterleavedBuffer(prend(Uint8Array, n * 4), 4); g.setAttribute('brillance', new THREE.InterleavedBufferAttribute(N, 1, 3, true)); g.setAttribute('color', new THREE.InterleavedBufferAttribute(C, 3, 0, true)); g.setAttribute('lueur', new THREE.InterleavedBufferAttribute(C, 1, 3, true)); }
  g.setAttribute('skinIndex', new THREE.BufferAttribute(prend(Uint8Array, n * 4), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(prend(Uint8Array, n * 4), 4, true));
  g.setIndex(new THREE.BufferAttribute(prend(Uint16Array, h.nf * 3, h.nf % 2 ? 2 : 0), 1));
  const dec = h.dec.map(d => {
    const q = new THREE.BufferGeometry(), p = pos(d.n, h.sc), B = h.os[d.o]; for (let i = 0; i < d.n; i++) for (let j = 0; j < 3; j++) p[i * 3 + j] -= B[2 + j];
    q.setAttribute('position', new THREE.BufferAttribute(p, 3)); q.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(prend(Int8Array, d.n * 4), 4), 3, 0, true));
    q.setAttribute('uv', new THREE.BufferAttribute(prend(Uint16Array, d.n * 2), 2, true)); q.setIndex(new THREE.BufferAttribute(prend(Uint16Array, d.f * 3, d.f % 2 ? 2 : 0), 1));
    return { ...d, geo: q };
  });
  return { h, g, dec, src: {}, refs: 0 };
}

// ---------- Visage dessiné : 4 × 4 cases, une par expression
export const EXPR = { ouvert: 0, joie: 1, dodo: 2, vertige: 3, colere: 4, triste: 5, bouche: 8, rire: 9, cri: 10, moue: 11 };
const visages = new Map();
function visage(v) {
  const cle = JSON.stringify(v); if (visages.has(cle)) return visages.get(cle);
  const K = 128, c = document.createElement('canvas'); c.width = c.height = K * 4; const x = c.getContext('2d');
  const iris = v.iris || '#6b3fa0', noir = v.noir || '#1a0f1e', fond = v.fond || null, trait = v.trait || noir, larg = v.fin || 1;
  const cas = (n, f) => { x.save(); x.translate((n % 4 + .5) * K, (Math.floor(n / 4) + .5) * K); x.scale(K / 2.16, K / 2.16); x.beginPath(); x.rect(-1.07, -1.07, 2.14, 2.14); x.clip(); x.lineCap = x.lineJoin = 'round'; f(); x.restore(); };
  const rond = (a, b, r, s = r) => { x.beginPath(); x.ellipse(a, b, r, s, 0, 0, 7); x.fill(); };
  // regard vif : amande anguleuse, coin intérieur bas, coin extérieur relevé (séries Ultra)
  const amande = p => { x.beginPath(); x.moveTo(-.97, .36 + p * .3); x.quadraticCurveTo(-.15, -.62 + p, .99, -.72 + p * .5); x.quadraticCurveTo(.95, .42, .3, .74); x.quadraticCurveTo(-.5, .84, -.97, .36 + p * .3); x.closePath(); };
  const vif = p => {
    x.save(); amande(p); x.clip();
    if (v.style === 'fente') { const g = x.createRadialGradient(0, .05, .05, 0, .05, 1); g.addColorStop(0, '#fff'); g.addColorStop(.5, v.iris2 || iris); g.addColorStop(1, iris); x.fillStyle = g; x.fillRect(-1.1, -1.1, 2.2, 2.2); x.restore(); return; }
    const cl = '#' + new THREE.Color(v.iris2 || iris).lerp(new THREE.Color('#ffffff'), .34).getHexString(); x.fillStyle = fond || '#fff9ea'; x.fillRect(-1.1, -1.1, 2.2, 2.2); x.fillStyle = noir; rond(.12, .06, .66, .74); let g = x.createLinearGradient(0, -.6, 0, .74); g.addColorStop(0, noir); g.addColorStop(.26, iris); g.addColorStop(.72, v.iris2 || iris); g.addColorStop(1, cl); x.fillStyle = g; rond(.12, .06, .56, .64);
    g = x.createRadialGradient(.12, .34, .02, .12, .3, .46); g.addColorStop(0, cl); g.addColorStop(1, 'rgba(255,255,255,0)'); x.globalAlpha = .85; x.fillStyle = g; rond(.12, .3, .42, .32); x.globalAlpha = 1; x.fillStyle = noir; if (v.pupille === 'rond') rond(.12, .04, .26, .31); else rond(.12, .04, .115, .47);
    g = x.createLinearGradient(0, -.75, 0, .1); g.addColorStop(0, 'rgba(24,10,26,.62)'); g.addColorStop(1, 'rgba(24,10,26,0)'); x.fillStyle = g; x.fillRect(-1.1, -1.1, 2.2, 1.3); x.fillStyle = '#fff'; rond(-.13, -.17, .2, .21); x.globalAlpha = .85; rond(.37, .34, .1, .1); x.globalAlpha = 1; x.restore();
    x.strokeStyle = noir; x.lineWidth = .15; amande(p); x.stroke(); x.lineWidth = .32; x.beginPath(); x.moveTo(-.95, .34 + p * .3); x.quadraticCurveTo(-.15, -.62 + p, .97, -.7 + p * .5); x.stroke();
  };
  // regard humain : grand œil d'anime, paupière épaisse, iris en dégradé
  const humain = q => { const h = q === 'colere' ? -.52 : q === 'triste' ? -.5 : -.86, d = q === 'colere' ? .26 : q === 'triste' ? -.3 : .04; x.save(); x.beginPath(); x.moveTo(-.86, .5); x.quadraticCurveTo(-.92, h + .1 + d, -.3, h - .06 + d); x.quadraticCurveTo(.5, h - .12 - d, .92, h + .34 - d); x.quadraticCurveTo(.9, .55, .42, .84); x.quadraticCurveTo(-.3, 1.0, -.86, .5); x.closePath(); x.save(); x.clip(); x.fillStyle = '#fffdf8'; x.fillRect(-1.1, -1.1, 2.2, 2.2); x.fillStyle = '#1a1018'; rond(-.02, .04, .52, .74); const g = x.createLinearGradient(0, -.6, 0, .75); g.addColorStop(0, '#1a1018'); g.addColorStop(.3, iris); g.addColorStop(1, v.iris2 || iris); x.fillStyle = g; rond(-.02, .06, .43, .64); x.fillStyle = '#120a12'; rond(-.02, .04, .19, .3); x.fillStyle = '#fff'; rond(-.2, -.24, .17, .2); x.globalAlpha = .8; rond(.16, .38, .09, .1); x.globalAlpha = .28; x.fillStyle = '#2a1c3a'; x.fillRect(-1.1, -1.1, 2.2, .52); x.restore(); x.strokeStyle = '#1a1018'; x.lineWidth = .24; x.beginPath(); x.moveTo(-.9, .1 + d * .4); x.quadraticCurveTo(-.86, h + .06 + d, -.3, h - .06 + d); x.quadraticCurveTo(.5, h - .12 - d, .98, h + .4 - d); x.stroke(); x.lineWidth = .08; x.beginPath(); x.moveTo(-.4, .92); x.quadraticCurveTo(.1, 1.0, .5, .82); x.stroke(); x.restore(); };
  const oeil = (sourcil, haut = 0) => {
    if (v.style === 'humain') return humain(sourcil); if (v.style === 'vif' || v.style === 'fente') return vif(sourcil === 'colere' ? .34 : sourcil === 'triste' ? .12 : 0);
    x.save(); x.beginPath(); x.ellipse(0, 0, 1, 1, 0, 0, 7); x.clip();
    if (sourcil) { x.beginPath(); x.moveTo(-1.1, -1.1 + haut); x.moveTo(-1.1, sourcil[0]); x.quadraticCurveTo(0, (sourcil[0] + sourcil[1]) / 2 - .08, 1.1, sourcil[1]); x.lineTo(1.1, 1.1); x.lineTo(-1.1, 1.1); x.closePath(); x.clip(); }
    if (v.style === 'lueur') { const g = x.createRadialGradient(0, 0, .1, 0, 0, 1); g.addColorStop(0, '#fff'); g.addColorStop(.45, iris); g.addColorStop(1, iris); x.fillStyle = g; x.fillRect(-1.1, -1.1, 2.2, 2.2); }
    else {
      x.fillStyle = noir; x.fillRect(-1.1, -1.1, 2.2, 2.2);
      if (fond) { x.fillStyle = fond; rond(0, .02, .9, .9); x.fillStyle = noir; rond(v.dx || -.06, .08, .66, .74); }
      const e = fond ? .72 : 1, g = x.createLinearGradient(0, -.3 * e, 0, .95 * e); g.addColorStop(0, noir); g.addColorStop(.45, iris); g.addColorStop(1, v.iris2 || iris); x.fillStyle = g; rond((fond ? v.dx || -.06 : 0), fond ? .1 : .14, .8 * e * .84, .8 * e * .92);
      x.fillStyle = noir; if (v.pupille === 'fente') rond(fond ? v.dx || -.06 : 0, .06, .13 * e * 1.3, .5 * e); else rond(fond ? v.dx || -.06 : 0, .02, .4 * e, .46 * e);
      x.fillStyle = '#fff'; rond(-.3 * e, -.36 * e, .27 * e, .3 * e); x.globalAlpha = .9; rond(.32 * e, .36 * e, .13 * e, .13 * e); x.globalAlpha = 1;
    }
    x.restore();
    if (sourcil) { x.strokeStyle = trait; x.lineWidth = .2; x.beginPath(); x.moveTo(-.92, sourcil[0] * .92 + .02); x.quadraticCurveTo(0, (sourcil[0] + sourcil[1]) / 2 - .06, .92, sourcil[1] * .92 + .02); x.stroke(); }
  };
  const arc = f => { x.strokeStyle = /lueur|fente/.test(v.style) ? iris : trait; x.lineWidth = .26; x.beginPath(); f(); x.stroke(); };
  cas(0, () => oeil(v.paupiere || null));
  cas(1, () => arc(() => { x.moveTo(-.72, .28); x.quadraticCurveTo(0, -.82, .72, .28); }));
  cas(2, () => arc(() => { x.moveTo(-.72, -.02); x.quadraticCurveTo(0, .62, .72, -.02); }));
  cas(3, () => { x.lineWidth = .17; x.strokeStyle = /lueur|fente/.test(v.style) ? iris : trait; x.beginPath(); for (let i = 0; i <= 70; i++) { const a = i / 70 * 15, r = .1 + a / 15 * .74; x[i ? 'lineTo' : 'moveTo'](cos(a) * r, sin(a) * r); } x.stroke(); });
  const ub = /vif|fente|humain/.test(v.style); cas(4, () => oeil(ub ? 'colere' : [.0, -.66])); cas(5, () => oeil(ub ? 'triste' : [-.62, .02]));
  const dent = (a, b, s = 1) => { x.fillStyle = '#fffdf5'; x.beginPath(); x.moveTo(a - .13, b); x.lineTo(a + .13, b); x.lineTo(a, b + .3 * s); x.closePath(); x.fill(); };
  const gueule = (w, h, y, crocs) => {
    x.save(); x.beginPath(); x.moveTo(-w, y); x.quadraticCurveTo(0, y + (crocs ? -.1 : .12), w, y); x.bezierCurveTo(w * .95, y + h * 1.25, -w * .95, y + h * 1.25, -w, y); x.closePath(); x.fillStyle = v.gorge || '#7c1f35'; x.fill(); x.clip();
    x.fillStyle = v.langue || '#ff7d8c'; rond(0, y + h * 1.05, w * .62, h * .5); if (crocs && v.crocs !== 0) { dent(-w * .58, y - .02); dent(w * .58, y - .02); } x.restore();
    x.strokeStyle = trait; x.lineWidth = .1 * larg; x.beginPath(); x.moveTo(-w, y); x.quadraticCurveTo(0, y + (crocs ? -.1 : .12), w, y); x.bezierCurveTo(w * .95, y + h * 1.25, -w * .95, y + h * 1.25, -w, y); x.stroke();
  };
  const ligne = f => { x.strokeStyle = trait; x.lineWidth = .15 * larg; x.beginPath(); f(); x.stroke(); }, b = v.bouche || 'sourire';
  cas(8, () => {
    if (b === 'chat') ligne(() => { x.moveTo(-.62, -.12); x.quadraticCurveTo(-.34, .42, 0, -.06); x.quadraticCurveTo(.34, .42, .62, -.12); });
    else if (b === 'crocs') { ligne(() => { x.moveTo(-.78, -.16); x.quadraticCurveTo(0, .42, .78, -.16); }); dent(-.46, .02, 1.1); dent(.46, .02, 1.1); }
    else if (b === 'large') gueule(.9, .62, -.3, 0); else if (b === 'dents') { gueule(.95, .55, -.28, 0); x.fillStyle = '#fffdf5'; x.fillRect(-.7, -.22, 1.4, .2); x.strokeStyle = '#d9cfc0'; x.lineWidth = .03; for (let i = -2; i < 3; i++) { x.beginPath(); x.moveTo(i * .28, -.22); x.lineTo(i * .28, -.02); x.stroke(); } }
    else if (b === 'droite') ligne(() => { x.moveTo(-.55, .02); x.quadraticCurveTo(0, .1, .55, .02); });
    else if (b !== 'aucune') ligne(() => { x.moveTo(-.62, -.14); x.quadraticCurveTo(0, .5, .62, -.14); });
  });
  if (b !== 'aucune') {
    cas(9, () => gueule(.74, .72, -.36, 0)); cas(10, () => gueule(.86, 1.0, -.62, 1));
    cas(11, () => ligne(() => { x.moveTo(-.46, .18); x.quadraticCurveTo(0, -.24, .46, .18); }));
  }
  visages.set(cle, c); return c;
}

// ---------- Matière commune : couleurs peintes, reflets, lueur, liseré de lumière, voile lumineux de capture
export const eclairage = { rim: { value: new THREE.Color('#fff1d8') }, rimF: { value: .26 }, clarte: { value: 1 }, teinte: { value: new THREE.Color(1, 1, 1) }, pouls: { value: 0 } };
const FINAL = `vec3 nl=normalize(mix(nonPerturbedNormal,normal,.3));float fr=pow(1.-saturate(dot(nl,normalize(vViewPosition))),2.6);float hau=smoothstep(0.,.62,vHt);outgoingLight*=mix(vec3(.6,.56,.68),vec3(1.12),hau);float lu=dot(outgoingLight,vec3(.2126,.7152,.0722));outgoingLight=max(mix(vec3(lu),outgoingLight,1.2),0.);outgoingLight=mix(outgoingLight,outgoingLight*outgoingLight*(3.-2.*min(outgoingLight,1.)),.16*step(lu,1.));outgoingLight*=uClarte*uTeinte;outgoingLight=mix(outgoingLight,TEINTE*LUM,vE*.9);outgoingLight+=(uRim*uTeinte*.6+TEINTE*1.)*fr*uRimF*uClarte*(.45+1.5*saturate(nl.y*.6+.5)*hau);outgoingLight+=uVoile*fr*uCharge*2.2;outgoingLight=mix(outgoingLight,uVoile*(1.1+fr),uV);HOLO\n#include <opaque_fragment>`;
function matiereTx(u, t) { // créatures à textures : couleur peinte, relief, et carte lueur / rugosité / métal
  const m = new THREE.MeshStandardMaterial({ map: t.c, normalMap: t.n, roughnessMap: t.m, metalnessMap: t.m, roughness: 1, metalness: 1, envMapIntensity: .62 }); m.normalScale.set(1.15, 1.15);
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u, { uRim: eclairage.rim, uRimF: eclairage.rimF, uClarte: eclairage.clarte, uTeinte: eclairage.teinte, uPouls: eclairage.pouls });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uHaut;varying float vHt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHt=position.y/uHaut;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vHt;uniform vec3 uRim,uVoile,uTeinte;uniform float uRimF,uV,uClarte,uCharge,uPouls,uHolo;')
      .replace('#include <roughnessmap_fragment>', 'vec4 orm=texture2D(roughnessMap,vRoughnessMapUv);float roughnessFactor=clamp(orm.g,.06,1.);float vE=smoothstep(.12,.9,orm.r);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=orm.b;')
      .replace('#include <opaque_fragment>', FINAL.replaceAll('TEINTE', 'diffuseColor.rgb').replace('LUM', '(1.22+uPouls*.16+uCharge*.9)').replace('HOLO', 'if(uHolo>0.){float li=.5+.5*sin(gl_FragCoord.y*.9-uPouls*3.);outgoingLight=mix(outgoingLight,outgoingLight*(.9+.24*li)+vec3(.03,.3,.42)*(fr*1.7+.05+.05*li),uHolo);}'));
  };
  m.customProgramCacheKey = () => 'ultra'; return m;
}
function matiere(u) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62, metalness: 0, envMapIntensity: .32 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u, { uRim: eclairage.rim, uRimF: eclairage.rimF, uClarte: eclairage.clarte, uTeinte: eclairage.teinte });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float brillance;attribute float lueur;varying float vB;varying float vE;')
      .replace('#include <color_vertex>', 'vColor=pow(color,vec3(2.2));vB=max(brillance,0.);vE=lueur;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vB;varying float vE;uniform vec3 uRim,uVoile,uTeinte;uniform float uRimF,uV,uClarte,uCharge;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.66,.13,vB);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=smoothstep(.72,1.,vB)*.8;')
      .replace('#include <opaque_fragment>', `float fr=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.6);outgoingLight*=uClarte*uTeinte;outgoingLight=mix(outgoingLight,vColor*1.12,vE*.88);outgoingLight+=(uRim*uTeinte*.6+vColor*.8)*fr*uRimF*uClarte;outgoingLight+=uVoile*fr*uCharge*2.2;outgoingLight=mix(outgoingLight,uVoile*(1.1+fr),uV);\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'boulibete'; return m;
}

// Trait de contour, façon dessin animé : la même peau, retournée et légèrement gonflée
const encre = {}, TR = new WeakMap(); function contour(e, c, t = null) { // t : trait teinté par la couleur de la peau, comme un dessin mis en couleurs
  const cle = e.toFixed(4) + c, R = t ? TR.get(t) || (TR.set(t, {}), TR.get(t)) : encre; if (R[cle]) return R[cle];
  const m = new THREE.MeshBasicMaterial(t ? { color: '#43353f', map: t.c, side: THREE.BackSide } : { color: c, side: THREE.BackSide }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 normal2;').replace('#include <skinning_vertex>', `#include <skinning_vertex>\ntransformed+=normalize((bindMatrixInverse*(boneMatX*skinWeight.x+boneMatY*skinWeight.y+boneMatZ*skinWeight.z+boneMatW*skinWeight.w)*bindMatrix*vec4(normal2,0.)).xyz)*${e.toFixed(5)};`); };
  m.customProgramCacheKey = () => 'encre' + e.toFixed(4); return R[cle] = m;
}
export const reglages = { trait: 1 };

// ---------- Une créature vivante. L'origine est au sol, sous elle ; elle regarde vers +z.
const E = new THREE.Euler(), Q = new THREE.Quaternion(), W1 = new THREE.Vector3();
export class Creature extends THREE.Group {
  constructor(m, spec, t = null) {
    super(); m.refs++; m.vu = performance.now(); const h = m.h; this.m = m; this.spec = spec; this.type = 'Creature';
    this.u = { uV: { value: 0 }, uVoile: { value: new THREE.Color('#fff3c4') }, uCharge: { value: 0 }, uHolo: { value: 0 }, uHaut: { value: h.hi[1] || 1 } };
    this.corps3d = new THREE.Group(); this.add(this.corps3d); // reçoit taille, rebonds, inclinaisons
    this.os = {}; const L = h.os.map(([n, p, x, y, z]) => { const b = new THREE.Bone(); b.name = n; b.position.set(x, y, z); if (p >= 0) { const q = h.os[p]; b.position.sub(W1.set(q[2], q[3], q[4])); } b.userData.r = b.position.clone(); this.os[n] = b; return b; });
    h.os.forEach(([, p], i) => { if (p >= 0) L[p].add(L[i]); });
    const inv = h.os.map(([, , x, y, z]) => new THREE.Matrix4().makeTranslation(-x, -y, -z));
    this.peau = new THREE.SkinnedMesh(m.g, t ? matiereTx(this.u, t) : matiere(this.u)); this.peau.castShadow = true; this.peau.frustumCulled = false; this.peau.add(L[0]); this.peau.bind(new THREE.Skeleton(L, inv), new THREE.Matrix4()); this.corps3d.add(this.peau);
    if (spec.trait !== 0 && reglages.trait) { if (!m.g.attributes.normal2) m.g.setAttribute('normal2', m.g.attributes.normal); this.trait = new THREE.SkinnedMesh(m.g, contour((spec.trait || .0062) * h.hi[1], spec.encre || '#1c1420', spec.encre ? null : t)); this.trait.frustumCulled = false; this.trait.bind(this.peau.skeleton, new THREE.Matrix4()); this.corps3d.add(this.trait); }
    const c = visage(spec.visage || {}), T = () => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(.25, .25); t.anisotropy = 4; return t; };
    const mat = (t, r) => { const q = new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: r, envMapIntensity: .8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }); q.onBeforeCompile = s => { Object.assign(s.uniforms, this.u, { uClarte: eclairage.clarte }); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uV,uClarte;uniform vec3 uVoile;').replace('#include <opaque_fragment>', 'outgoingLight*=mix(1.,uClarte,.7);outgoingLight=mix(outgoingLight,uVoile*1.2,uV);\n#include <opaque_fragment>'); }; q.customProgramCacheKey = () => 'visage'; return q; };
    this.tO = T(); this.tB = T(); const mO = mat(this.tO, .12), mB = mat(this.tB, .6); if (/lueur|fente/.test(spec.visage?.style)) { mO.emissive.set('#fff'); mO.emissiveMap = this.tO; mO.emissiveIntensity = .8; }
    if (t && !/humain/.test(spec.visage?.style)) for (const d of m.dec) if (d.t === 'oeil' && !d.grand) { d.grand = 1; const P = d.geo.attributes.position, N = d.geo.attributes.normal, c0 = new THREE.Vector3(), n0 = new THREE.Vector3(), q = new THREE.Vector3(); for (let i = 0; i < P.count; i++) { c0.add(q.fromBufferAttribute(P, i)); n0.add(q.fromBufferAttribute(N, i)); } c0.divideScalar(P.count); n0.normalize(); let R0 = 0; for (let i = 0; i < P.count; i++) R0 = max(R0, q.fromBufferAttribute(P, i).distanceTo(c0)); const k = 1.08 + .24 * min(1, max(0, (.075 - R0 / h.hi[1]) / .035)); for (let i = 0; i < P.count; i++) { q.fromBufferAttribute(P, i); const e = q.distanceTo(c0) / R0; q.sub(c0).multiplyScalar(k).add(c0).addScaledVector(n0, R0 * .09 * e * e + .0012); P.setXYZ(i, q.x, q.y, q.z); } P.needsUpdate = true; }
    if (/vif/.test(spec.visage?.style)) { mO.emissive.set('#fff'); mO.emissiveMap = this.tO; mO.emissiveIntensity = .34; }
    for (const d of m.dec) { const o = new THREE.Mesh(d.geo, d.t === 'oeil' ? mO : mB); o.renderOrder = d.t === 'oeil' ? 2 : 1; L[d.o].add(o); }
    this.h = h.hi[1]; this.rayon = max(h.hi[0] - h.lo[0], h.hi[2] - h.lo[2]) / 2; this.echelle = spec.taille / this.h;
    this.loco = spec.loco || 'bip'; this.vol = spec.vol ?? h.vol ?? 0; this.t = Math.random() * 9; this.ph = 0; this.allure = 0; this.vise = 0; this.action = null; this.ta = 0; this.duree = 1;
    this.regard = null; this.rx = this.ry = 0; this.cligne = 1 + Math.random() * 3; this.expr = 'ouvert'; this.humeur = null; this.zoom = 1; this.garde = 0; this.sommeil = 0; this.saut = 0; this.tremble = 0;
    this.qs = Object.keys(this.os).filter(n => /^queue\d/.test(n)).sort(); this.co = Object.keys(this.os).filter(n => /^anneau\d/.test(n)).sort(); this.te = Object.keys(this.os).filter(n => /^tent/.test(n)); this.ex = Object.keys(this.os).filter(n => /^mou/.test(n));
    this.rang = spec.rang || 0; this.combat = 0; this.coup = 0; this.chute = 0; preparer(this); this.dire('ouvert'); this.animer(0);
  }
  get haut() { return this.spec.taille * this.zoom + this.vol * this.echelle * this.zoom; }
  dire(o, b) { // expression des yeux et de la bouche
    b ||= { ouvert: 'bouche', joie: 'rire', dodo: 'bouche', vertige: 'moue', colere: 'cri', triste: 'moue' }[o]; const p = (t, n) => t.offset.set((n % 4) / 4, .75 - Math.floor(n / 4) / 4);
    if (this._o !== o) { p(this.tO, EXPR[o]); this._o = o; } if (this._b !== b) { p(this.tB, EXPR[b]); this._b = b; }
  }
  jouer(a, d) { if (a === 'attaque') { const n = performance.now(); this.coup = n - (this.tCoup || 0) < 1900 ? (this.coup || 0) + 1 : 0; this.tCoup = n; } this.action = a; this.ta = 0; this.duree = d || DUREE[a] || 1; }
  r(n, x = 0, y = 0, z = 0) { const b = this.os[n]; if (b) { E.set(x, y, z); b.quaternion.multiply(Q.setFromEuler(E)); } }
  animer(dt, but) { animer(this, dt, but); }
  detruire() { if (this.fini) return; this.fini = 1; this.m.refs--; this.m.vu = performance.now(); menage(); this.removeFromParent(); this.peau.material.dispose(); this.peau.skeleton.dispose(); this.tO.dispose(); this.tB.dispose(); this.traverse(o => o.isMesh && !o.isSkinnedMesh && o.material.dispose()); }
  set traits(v) { if (this.trait) this.trait.visible = v; }
}
export async function creer(spec) { const m = await modele(spec.id); m.refs++; try { return new Creature(m, spec, m.h.tx ? await textures(m) : null); } finally { m.refs--; } }

// ---------- Petit studio de reflets (yeux, métal, balle)
export function reflets(r) {
  const s = new THREE.Scene(), b = (c, i, x, y, z, w, h, d = .1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i) })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.add(new THREE.Mesh(new THREE.SphereGeometry(12, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){float h=normalize(p).y;vec3 c=mix(vec3(.34,.25,.2),vec3(.95,.93,.9),smoothstep(-.5,.7,h));gl_FragColor=vec4(c,1.);}' })));
  b('#fff6e6', 9, -4, 6, 4, 3, 3); b('#ffffff', 5, 5, 4, 3, 1.4, 4); b('#ffd9b0', 3, 0, 2, -8, 6, 2);
  const p = new THREE.PMREMGenerator(r), t = p.fromScene(s, .03).texture; p.dispose(); return t;
}
