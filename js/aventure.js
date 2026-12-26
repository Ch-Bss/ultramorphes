// L'aventure : douze chapitres, dix dresseurs, et de nouvelles familles qui apparaissent dans la maison après chaque victoire.
import { REPLIQUES } from './repliques.js';
export const texte = k => REPLIQUES[k] || '';
// besoin : familles différentes dans l'équipe ; equipe : [créature, stade de départ, stade maximal atteint pendant le combat : 1 bestial, 2 titan, 3 ultime]
export const CHAPITRES = [
  { id: 'milo', q: 'milo', nom: 'Milo', titre: 'L’ami de la forêt', badge: 'Feuille', type: 'plante', besoin: 2, niv: 2, equipe: [['gorlian', 0, 0]], c: ['#3f9a45', '#d8ff7a'] },
  { id: 'ines', q: 'ines', nom: 'Inès', titre: 'La reine de vitesse', badge: 'Éclair', type: 'foudre', besoin: 3, niv: 3, equipe: [['libellame', 0, 0], ['herizap', 0, 0]], c: ['#ffc21f', '#1f3a8a'] },
  { id: 'gaspard', q: 'gaspard', nom: 'Gaspard', titre: 'Le chasseur de fossiles', badge: 'Fossile', type: 'roche', besoin: 4, niv: 3, equipe: [['gravor', 0, 0], ['ossilis', 0, 1]], c: ['#b98a5a', '#f0cfa0'] },
  { id: 'kara', q: 'kara', nom: 'Kara', titre: 'La rivale', badge: 'Lune', type: 'ombre', besoin: 5, niv: 4, equipe: [['korbak', 0, 0], ['vampyx', 0, 1]], c: ['#c41f3f', '#ffb3a6'] },
  { id: 'volt', q: 'volt', nom: 'Docteur Volt', titre: 'Escouade Zéro', badge: 'Boulon', type: 'metal', besoin: 6, niv: 5, zero: 1, equipe: [['rexal', 0, 0], ['skorpix', 0, 1]], c: ['#7dff8a', '#3a3a4a'] },
  { id: 'krog', q: 'krog', nom: 'Capitaine Krog', titre: 'Le pirate', badge: 'Ancre', type: 'eau', besoin: 7, niv: 6, equipe: [['caimak', 0, 1], ['krakino', 0, 2]], c: ['#2f9cf0', '#d9a83e'] },
  { id: 'vipere', q: 'vipere', nom: 'Lord Vipère', titre: 'Escouade Zéro', badge: 'Venin', type: 'poison', besoin: 8, niv: 7, zero: 1, equipe: [['crapoison', 0, 1], ['viperix', 0, 2]], c: ['#8be03a', '#2c3a22'] },
  { id: 'givra', q: 'givra', nom: 'Reine Givra', titre: 'La souveraine des glaces', badge: 'Flocon', type: 'glace', besoin: 9, niv: 8, equipe: [['harfy', 0, 2], ['mamutik', 1, 2]], c: ['#6fd4ff', '#ffffff'] },
  { id: 'kara2', q: 'kara', nom: 'Kara', titre: 'La revanche', badge: 'Éclipse', type: 'ombre', besoin: 10, niv: 9, equipe: [['cerbik', 1, 2], ['korbak', 1, 3]], c: ['#c41f3f', '#ffb3a6'] },
  { id: 'tatsuo', q: 'tatsuo', nom: 'Maître Tatsuo', titre: 'Le gardien des dragons', badge: 'Dragon', type: 'dragon', besoin: 12, niv: 10, equipe: [['rubidrak', 1, 2], ['ryunor', 1, 3]], c: ['#c23bff', '#ffb03a'] },
  { id: 'neant', q: 'neant', nom: 'Commandant Néant', titre: 'Chef de l’Escouade Zéro', badge: 'Zéro', type: 'ombre', besoin: 13, niv: 11, zero: 1, equipe: [['rexal', 1, 2], ['cerbik', 1, 3], ['drakhar', 1, 3]], c: ['#7a1fd0', '#e0a8ff'] },
  { id: 'fin', q: null, nom: 'Zéronyx', titre: 'Le premier des Ultramorphes', badge: 'Légende', type: 'lumiere', besoin: 13, niv: 12, legende: 1, equipe: [], c: ['#c9b6ff', '#ffffff'] },
];
// Les cinq Alphas : les premiers de leur espèce. Ils ne s'éveillent qu'une fois tous les dresseurs battus, et Zéronyx attend qu'ils soient réunis.
export const DRESSEURS = 11, ESSAIS = 3;
export const ALPHAS = [
  { id: 'sylveterne', sceau: 'Sceau de l’Arbre', symbole: 'arbre', nom: 'Sylvéterne', titre: 'L’Alpha des forêts', force: 'L’Arbre de vie', type: 'plante', niv: 16, c: ['#4caf3f', '#ffc4dc'] },
  { id: 'cetalune', sceau: 'Sceau de la Lune', symbole: 'lune', nom: 'Cétalune', titre: 'L’Alpha des océans', force: 'La Lune', type: 'eau', niv: 17, c: ['#3f6fe0', '#dff2ff'] },
  { id: 'zenithor', sceau: 'Sceau du Soleil', symbole: 'soleil', nom: 'Zénithor', titre: 'L’Alpha des dragons', force: 'Le Soleil', type: 'feu', niv: 18, c: ['#ff6a1f', '#ffe27a'] },
  { id: 'quetzalor', sceau: 'Sceau de l’Éclair', symbole: 'eclair', nom: 'Quetzalor', titre: 'L’Alpha des serpents', force: 'L’Éclair', type: 'foudre', niv: 19, c: ['#12b59a', '#ffd23a'] },
  { id: 'chronarque', sceau: 'Sceau du Temps', symbole: 'horloge', nom: 'Chronarque', titre: 'L’Alpha des machines', force: 'Le Temps', type: 'metal', niv: 20, c: ['#e8ae32', '#7ff4ea'] },
];
// familles visibles dès le départ, puis deux de plus par badge
const DEPART = ['zapterix', 'cendrek', 'squalix', 'drakhar', 'gorlian', 'vampyx', 'krakino', 'ossilis', 'tizonel', 'crapoison', 'rexal', 'solionceau', 'harfy', 'cerbik'], ENSUITE = [['herizap', 'salamor'], ['libellame', 'mamutik'], ['gravor', 'fulgalop'], ['korbak', 'lunicerf'], ['skorpix', 'blindorn'], ['viperix', 'caimak'], ['arakine', 'pterik'], ['givrok', 'heliox'], ['mantair', 'bovrok'], ['ryunor', 'rubidrak'], ['epinox', 'jadok']];
export const familles = n => [...DEPART, ...ENSUITE.slice(0, n).flat()], nouvelles = n => ENSUITE[n - 1] || [];
export const HUMAINS = { milo: ['#2f8a3a', '#9be86a', 1.22], ines: ['#7a3a12', '#e8a85a', 1.24], gaspard: ['#3a6ab0', '#a0d0ff', 1.25], kara: ['#a01038', '#ff7a98', 1.42], volt: ['#7dff8a', '#d0ffd8', 1.68], krog: ['#2a1a14', '#8a5a3a', 1.75], vipere: ['#c8a800', '#fff27a', 1.68], givra: ['#3a8ad0', '#d0f0ff', 1.72], tatsuo: ['#4a2a1a', '#a8784a', 1.6], neant: ['#b45bff', '#ffffff', 1.86], agent: ['#b45bff', '#ffffff', 1.7], rival: ['#2a6ad0', '#9fd0ff', 1.26] };
export const ficheHumain = q => { const [a, b, t] = HUMAINS[q]; return { id: q, nom: q, taille: t, loco: 'bip', rang: 0, cadence: 8, humain: 1, trait: .0045, visage: { style: q === 'vipere' ? 'vif' : 'humain', iris: a, iris2: b, fond: q === 'vipere' ? '#fff27a' : null, bouche: /milo|ines|gaspard|rival/.test(q) ? 'sourire' : 'droite' } }; };
// réglages de difficulté : dégâts reçus, énergie adverse, rythme, garde, capture, jauge, esquive, niveaux des trois évolutions
export const DIFF = {
  petit: { nom: 'Petit dresseur', age: '4 à 6 ans', deg: .7, pv: 1.2, rythme: 1.3, garde: 0, capt: .2, jauge: 1.9, esq: 0, pal: [3, 6, 11], xp: 0, fuite: 0, combo: 1 },
  dresseur: { nom: 'Dresseur', age: '7 ans et plus', deg: 1.6, pv: 1.4, rythme: .82, garde: .55, capt: 0, jauge: 1, esq: .1, pal: [3, 7, 14], xp: 1, fuite: .5, combo: 2 },
  champion: { nom: 'Champion', age: 'pour les pros', deg: 2.1, pv: 1.75, rythme: .62, garde: .85, capt: -.12, jauge: .85, esq: .2, pal: [4, 8, 16], xp: 2, fuite: .8, combo: 3 },
};

// embuscades de l'Escouade Zéro, et duels contre l'équipe d'un autre joueur du téléphone
const TROUPE = ['skorpix', 'blindorn', 'viperix', 'arakine', 'korbak', 'vampyx', 'drakhar', 'krakino', 'herizap'];
export function agentZero(av, niv) { const L = TROUPE.sort(() => Math.random() - .5), fort = av >= 8 ? 1 : 0; return { id: 'agent', q: 'agent', nom: 'Agent Zéro', titre: 'Un soldat de l’Escouade Zéro', type: 'ombre', niv, zero: 1, extra: 1, equipe: av >= 6 ? [[L[0], 0, 0], [L[1], fort, av >= 10 ? 3 : fort ? 2 : 1]] : [[L[0], 0, 1]], c: ['#7a1fd0', '#e0a8ff'] }; }
export function duelJoueur(j, partie, F) { const L = Object.entries(partie.equipe || {}).filter(([id]) => F[id] && (!partie.poche || partie.poche.includes(id))).sort((a, b) => (b[0] === partie.partenaire) - (a[0] === partie.partenaire) || b[1].niv - a[1].niv).slice(0, 3).reverse(); return { id: 'rival', q: 'rival', nom: `Joueur ${j}`, titre: 'Duel entre joueurs', type: F[partie.partenaire]?.type || 'feu', niv: 1, extra: 1, equipe: L.map(([id, e]) => [id, 0, F[id].serie !== 'ultra' ? (F[id].evo ? 1 : 0) : DIFF[partie.diff || 'dresseur'].pal.filter(n => e.niv >= n).length, e.niv]), c: ['#ff6a1f', '#35e0ff'] }; }
