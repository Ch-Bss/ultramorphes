// Version du site : la partie est gardée dans le navigateur. Ce fichier permet de l'emporter ailleurs,
// par un lien « #partie=… » ou par un code copié dans Réglages. Rien ne passe par un serveur.
(() => {
  const cle = j => 'ultramorphes' + (j > 1 ? j : ''), lire = j => { try { return JSON.parse(localStorage.getItem(cle(j)) || 'null'); } catch { return null; } };
  const joueur = () => { try { return Math.min(3, Math.max(1, +localStorage.getItem('ultramorphes-joueur') || 1)); } catch { return 1; } };
  const vide = o => !o || !o.partenaire, $ = i => document.getElementById(i);
  const coder = o => { const { reg, ...p } = o, t = new TextEncoder().encode(JSON.stringify({ ...p, reg: { serie: reg?.serie, taille: reg?.taille } })); let s = ''; for (const b of t) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const decoder = t => {
    const m = String(t || '').match(/(?:partie=)?([A-Za-z0-9_-]{60,})\s*$/); if (!m) return null;
    try { const s = atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), o = JSON.parse(new TextDecoder().decode(Uint8Array.from(s, c => c.charCodeAt(0)))); return o && o.v === 1 && o.partenaire && typeof o.equipe === 'object' && o.equipe[o.partenaire] ? o : null; } catch { return null; }
  };
  // range la partie reçue sans jamais écraser une partie commencée. Rend le numéro du joueur, 0 si elle est déjà là, -1 si les trois places sont prises
  const recevoir = o => {
    const L = [1, 2, 3].map(lire); if (L.some(p => p && p.partenaire === o.partenaire && p.victoires >= o.victoires && p.captures >= o.captures && p.av >= o.av && Object.keys(o.equipe).every(k => p.equipe?.[k]))) return 0;
    const j = [joueur(), 1, 2, 3].find(k => vide(L[k - 1])); if (!j) return -1;
    localStorage.setItem(cle(j), JSON.stringify({ ...o, nom: String(o.nom || '').slice(0, 10), maj: Date.now() })); localStorage.setItem('ultramorphes-joueur', j); return j;
  };
  // lien reçu : la partie est rangée avant le démarrage du jeu
  if (location.hash.startsWith('#partie=')) { const o = decoder(location.hash); let j = -2; if (o) try { j = recevoir(o); } catch {} try { history.replaceState(null, '', location.pathname + location.search); } catch {} try { sessionStorage.setItem('partie-recue', j); } catch {} }
  addEventListener('DOMContentLoaded', () => {
    try { navigator.storage?.persist?.(); } catch {}
    const appli = navigator.standalone || matchMedia('(display-mode: standalone)').matches, ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    let r = null; try { r = sessionStorage.getItem('partie-recue'); sessionStorage.removeItem('partie-recue'); } catch {}
    const n = $('astuce'); if (n) {
      if (r > 0) n.textContent = `Partie reçue : elle est chez Joueur ${r}.`; else if (r === '-1') n.textContent = 'Les trois joueurs ont déjà une partie. Efface-en une dans Réglages, puis rouvre le lien.'; else if (r === '-2') n.textContent = 'Ce lien de partie est incomplet. Copie-le en entier, puis réessaie.';
      else if (ios && !appli) n.textContent = 'Pour garder ta partie et jouer en plein écran : touche Partager, puis « Sur l’écran d’accueil ».'; n.hidden = !n.textContent;
      const toile = document.createElement('canvas'); if (!toile.getContext('webgl2') && !toile.getContext('webgl')) { n.textContent = 'Ce navigateur ne sait pas afficher la 3D. Ouvre le lien dans Safari.'; n.hidden = false; }
    }
    const dire = t => { $('partieMot').textContent = t; };
    $('copierPartie').onclick = async () => { const o = lire(joueur()); if (vide(o)) return dire('Ce joueur n’a pas encore de partie.'); const t = `${location.origin}${location.pathname}#partie=${coder(o)}`; try { await navigator.clipboard.writeText(t); dire('Copiée. Ouvre le lien sur l’autre appareil, ou touche « Coller une partie » là-bas.'); } catch { prompt('Copie ce lien :', t); } };
    const coller = async dire => { let t = ''; try { t = await navigator.clipboard.readText(); } catch { t = prompt('Colle ici le lien de la partie :') || ''; } const o = decoder(t); if (!o) return dire('Je ne trouve pas de partie dans ce que tu as copié. Copie le lien en entier, puis réessaie.'); const j = recevoir(o); if (j === 0) return dire('Cette partie est déjà là.'); if (j < 0) return dire('Les trois joueurs ont déjà une partie. Efface-en une d’abord.'); dire(`Partie reçue chez Joueur ${j}.`); setTimeout(() => location.reload(), 900); };
    $('collerPartie').onclick = () => coller(dire);
    // accueil sans aucune partie : on peut reprendre celle d'un autre appareil avant de commencer
    const rep = $('reprendre'); rep.hidden = [1, 2, 3].some(j => !vide(lire(j))); rep.onclick = () => coller(m => { n.textContent = m; n.hidden = false; });
  });
  window.partieCode = { coder, decoder, recevoir };
})();
