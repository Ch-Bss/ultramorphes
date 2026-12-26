// L'orbe de capture : trois pétales d'acier sombre qui s'ouvrent sur un cœur de lumière.
import * as THREE from './three.min.js';
import { lueur } from './effets.js';
const { PI, sin, cos } = Math;
export class Orbe extends THREE.Group {
  constructor(c = '#ffb31a', r = .062) {
    super(); this.r = r; this.c = new THREE.Color(c); this.pet = []; const G = new THREE.Group(); G.scale.setScalar(r); this.add(G); this.g = G;
    const acier = new THREE.MeshStandardMaterial({ color: '#3a3346', roughness: .3, metalness: .75, envMapIntensity: 1.1 }), os = new THREE.MeshStandardMaterial({ color: '#fff1d6', roughness: .35, metalness: .1 }), dedans = new THREE.MeshStandardMaterial({ color: '#171220', roughness: .6, side: THREE.BackSide }), encre = new THREE.MeshBasicMaterial({ color: '#120d18', side: THREE.BackSide }); this.neon = new THREE.MeshBasicMaterial({ color: this.c });
    const J = .085, A = 2 * PI / 3;
    for (let i = 0; i < 3; i++) {
      const piv = new THREE.Group(), a = i * A; piv.position.set(0, -.96, 0); const q = new THREE.Group(); q.position.y = .96; piv.add(q); piv.userData.axe = new THREE.Vector3(cos(a + A / 2), 0, sin(a + A / 2)); // charnière en bas
      const S = (R, t0, t1, m, s = 22) => { const o = new THREE.Mesh(new THREE.SphereGeometry(R, 18, s, -(a + A) + J, A - 2 * J, t0, t1 - t0), m); q.add(o); return o; };
      S(1, 0, PI, acier).castShadow = true; S(.93, 0, PI, dedans); S(1.075, 0, PI, encre); S(1.035, .28, .62, os, 6); S(1.035, PI - .62, PI - .28, os, 6); S(1.03, PI / 2 - .085, PI / 2 + .085, this.neon, 3);
      const p = new THREE.Mesh(new THREE.ConeGeometry(.2, .42, 3), this.neon); const d = piv.userData.axe; p.position.set(d.x * .98, 0, d.z * .98); p.scale.set(1, 1, .35); p.lookAt(d.x * 3, 0, d.z * 3); p.position.y = .02; q.add(p);
      G.add(piv); this.pet.push(piv);
    }
    this.coeur = new THREE.Mesh(new THREE.SphereGeometry(.9, 24, 16), new THREE.MeshBasicMaterial({ color: '#fff3c0' })); G.add(this.coeur);
    this.halo = new THREE.Sprite(lueur(new THREE.SpriteMaterial({ map: haloTex(), color: this.c }))); this.halo.scale.setScalar(r * 5); this.halo.renderOrder = 19; this.add(this.halo); this.ouvert = 0; this.eclat = .25; this.poser(0);
  }
  teinte(c) { this.c.set(c); this.neon.color.copy(this.c); this.halo.material.color.copy(this.c); }
  poser(o) { this.ouvert = o; const Q = new THREE.Quaternion(); this.pet.forEach(p => { const d = p.userData.axe; p.quaternion.copy(Q.setFromAxisAngle(new THREE.Vector3(d.z, 0, -d.x), o * 1.25)); }); this.coeur.scale.setScalar(1 - o * .35); this.halo.material.opacity = Math.min(1, this.eclat + o * .9); this.halo.scale.setScalar(this.r * (4.4 + o * 9)); }
  briller(e) { this.eclat = e; this.poser(this.ouvert); }
  detruire() { this.removeFromParent(); this.traverse(m => { if (m.isMesh) { m.geometry.dispose(); } }); }
}
let H; function haloTex() { if (H) return H; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); H = new THREE.CanvasTexture(c); return H; }
