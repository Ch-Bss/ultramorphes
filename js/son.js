// Le son : bruitages, cris, musiques et voix enregistrées. Tout arrive en paquets JSON (mp3 en base 64), décodés à la demande.
let ac, sortie, bMus, bFx, bVoix, bJin; export const son = { fx: true, musique: true, voix: true };
const SRC = new Map(), tampons = new Map(), sacs = new Map(), t0 = () => ac.currentTime, { random, min, max } = Math;
export const infosSon = { erreurs: [] };
export function sac(n) { if (!sacs.has(n)) sacs.set(n, fetch(`data/${n}.json`).then(r => { if (!r.ok) throw new Error(n + ' ' + r.status); return r.json(); }).then(o => { for (const k in o) SRC.set(k, o[k]); return true; }).catch(e => { sacs.delete(n); infosSon.erreurs.push(String(e.message || e)); return false; })); return sacs.get(n); }
export const possede = k => SRC.has(k);
function tampon(k) {
  if (tampons.has(k)) { const p = tampons.get(k); if (tampons.size > 90) { tampons.delete(k); tampons.set(k, p); } return p; } const s = SRC.get(k); if (!s || !ac) return Promise.resolve(null);
  if (tampons.size > 130) for (const q of tampons.keys()) { if (tampons.size < 105) break; if (!q.startsWith('m_')) tampons.delete(q); } // les plus anciens sons sont oubliés, ils se redécodent en un instant
  const p = (async () => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i); return await new Promise((ok, non) => { const q = ac.decodeAudioData(a.buffer, ok, non); q?.catch?.(() => {}); }); })().catch(e => { infosSon.erreurs.push(k + ' ' + e); return null; }); tampons.set(k, p); return p;
}
export function ouvrirSon() {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
  if (!ac) {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); const c = ac.createDynamicsCompressor(); c.threshold.value = -9; c.ratio.value = 6; c.attack.value = .003; c.release.value = .18; sortie = ac.createGain(); sortie.connect(c).connect(ac.destination);
    const bus = v => { const g = ac.createGain(); g.gain.value = v; g.connect(sortie); return g; }; bFx = bus(.85); bMus = bus(MUS); bJin = bus(.55); bVoix = bus(1.25); for (const k of ['bouton', 'lancer', 'impact0a', 'impact0b', 'griffe0a', 'griffe0b']) tampon(k); if (theme) { const n = theme; theme = null; musique(n); }
  }
  if (ac.state !== 'running') ac.resume?.();
}
const MUS = .4;
// ---------- Bruitages. Un nom suivi de a, b, c… est tiré au sort, sans répéter le même deux fois de suite.
const dernier = {}, recents = {};
function tirer(k, suf) { const L = suf.map(x => k + x).filter(x => SRC.has(x)); if (!L.length) return SRC.has(k) ? k : null; let q = L[(random() * L.length) | 0]; if (L.length > 1 && q === dernier[k]) q = L[(L.indexOf(q) + 1) % L.length]; return dernier[k] = q; }
const ALIAS = { reussi: null };
export function jouer(n, { v = 1, r = 1, d = 0, pan = 0, var: va = .05 } = {}) {
  if (!ac || !son.fx || ac.state !== 'running') return; const k = SRC.has(n) ? n : tirer(n, ['a', 'b', 'c']); if (!k) return; const now = t0(); if (now - (recents[k] || -1) < .045) return; recents[k] = now;
  tampon(k).then(b => { if (!b) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = r * (1 + (random() * 2 - 1) * va); g.gain.value = v; s.connect(g); if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = max(-.8, min(.8, pan)); g.connect(p).connect(bFx); } else g.connect(bFx); s.start(max(t0(), now + d)); });
}
export function cri(f, v = 1, o = {}) { if (!f) return; const k = SRC.has('cri_' + f.id) ? 'cri_' + f.id : f.serie === 'classique' ? 'cri_c' + f.n % 12 : 'cri_' + f.lignee; jouer(k, { v: v * [.8, .95, 1][f.rang], var: .03, ...o }); }

// ---------- Musique : des boucles qui s'enchaînent en fondu, et des jingles par-dessus
const BOUCLE = { combat: 24, ultracombat: 22.857, explore: 34.286, accueil: 27.826, dresseur: 25.263, legende: 29.0909 }; let theme = null, piste = null, creux = 1;
export async function musique(n, fondu = .5) {
  if (theme === n) return; theme = n; if (!ac) return; const vieille = piste; piste = null; const fin = p => { if (!p) return; const t = t0(); p.g.gain.cancelScheduledValues(t); p.g.gain.setTargetAtTime(0, t, fondu / 3); try { p.s.stop(t + fondu * 2); } catch {} };
  if (!n || !son.musique) return fin(vieille); if (!SRC.has('m_' + n)) await sac('son-musique'); const b = await tampon('m_' + n); fin(vieille); if (!b || theme !== n || piste) return;
  for (const q in BOUCLE) if (q !== n && q !== 'explore' && q !== 'combat') tampons.delete('m_' + q); // une boucle décodée pèse 10 Mo
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.loop = true; s.loopStart = .12; s.loopEnd = .12 + BOUCLE[n]; g.gain.value = 0; s.connect(g).connect(bMus); s.start(t0() + .02, .12); g.gain.setTargetAtTime(1, t0() + .02, vieille ? fondu / 3 : .05); piste = { s, g, n };
}
export function reglerMusique() { const n = theme; theme = null; if (son.musique) musique(n); else { const q = n; musique(null); theme = q; } }
function doser() { if (bMus) bMus.gain.setTargetAtTime(MUS * creux * (parle ? .5 : 1), t0(), .09); }
export function volumeMusique(v) { creux = v; if (ac) doser(); } // 1 = normal
let finJ = null; export function jingle(n, { fond = 0, d = null } = {}) { // la boucle s'efface le temps du jingle
  if (!ac || !son.musique) return; tampon('m_' + n).then(b => { if (!b) return; if (finJ) { try { finJ.s.stop(); } catch {} clearTimeout(finJ.t); } const s = ac.createBufferSource(); s.buffer = b; s.connect(bJin); s.start(); volumeMusique(fond); finJ = { s, t: setTimeout(() => { volumeMusique(1); finJ = null; }, (d ?? b.duration - .4) * 1000) }; });
}

// ---------- Les voix : une seule parle à la fois ; « urgent » coupe la parole, le reste attend ou se tait
let parle = null, file = []; const voixDe = k => SRC.has(k) ? k : tirer(k, ['_0', '_1', '_2', '_3', '_4', '_5', '_6']);
export const muet = () => !son.voix;
// Le héros ne parle qu'à l'entrée en combat et pendant l'Ultramorphose ; les dresseurs disent tout leur texte
const HEROS = /^(go_|combat|lancepart|ultra|formebest$|formetitan$|formeult$)/, DRESSEUR = /^(milo|ines|gaspard|kara2?|volt|krog|vipere|givra|tatsuo|neant|rival|agent)_/;
export function dire(L, { urgent = false, attend = false } = {}) {
  const D = [].concat(L).filter(Boolean); if (!ac || !son.voix || !D.some(k => HEROS.test(k) || DRESSEUR.test(k))) return Promise.resolve(false); const K = D.map(voixDe).filter(Boolean); if (!K.length) return Promise.resolve(false);
  if (urgent) taire(); else if (parle && !attend) return Promise.resolve(false);
  return new Promise(ok => { file.push({ K, ok }); if (!parle) suite(); });
}
export function taire() { for (const f of file) f.ok(false); file = []; if (parle) { const p = parle; parle = null; try { p.g?.gain.setTargetAtTime(0, t0(), .015); p.s?.stop(t0() + .06); } catch {} p.ok(false); } }
async function suite() {
  const q = file.shift(); if (!q) { parle = null; doser(); return; } const p = parle = { ok: q.ok }; doser();
  for (const k of q.K) { const b = await tampon(k); if (parle !== p) return; if (!b) continue; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.connect(g).connect(bVoix); p.s = s; p.g = g; s.start(); await new Promise(o => { s.onended = o; setTimeout(o, b.duration * 1000 + 350); }); if (parle !== p) return; }
  parle = null; q.ok(true); if (file.length) suite(); else doser();
}
export const enParole = () => !!parle;
// ordre de chargement : l'utile d'abord
export const VOIX = ['voix-heros', 'voix-noms', 'voix-dresseurs'];
export async function chargerSons() { await sac('son-fx'); for (const v of VOIX) await sac(v); await sac('son-musique'); await sac('son-cris'); }
document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend?.(); else ac.resume?.(); });
for (const e of ['pointerdown', 'touchend', 'click']) addEventListener(e, () => { if (ac && ac.state !== 'running') ac.resume?.(); }, { passive: true, capture: true });
