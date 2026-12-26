// Troisième bête de chaque lignée : la forme titan, entre la forme bestiale et l'androïde. [id, nom, taille, déplacement, regard, cri, phrase, plus?]
const vif = (iris, iris2, x = {}) => ({ style: 'vif', iris, iris2, bouche: 'aucune', ...x });
const T = {
  zapterix: ['orageon', 'Orageon', 1.18, 'bip', vif('#18b8d8', '#e8ffff', { fond: '#fff2b8' }), [230, 2], 'Vouivre d’orage. Quand il ouvre les ailes, le ciel gronde.', { cadence: 7 }],
  cendrek: ['lycanfeu', 'Lycanfeu', 1.16, 'bip', vif('#ff4a10', '#ffe05a', { fond: '#ffe9a8' }), [190, 3], 'Loup-garou de braise. Il court debout et laisse des empreintes en feu.', { cadence: 8 }],
  squalix: ['leviathor', 'Léviathor', 1.16, 'glisse', vif('#18d8c0', '#e0fff8', { fond: '#eafffb' }), [120, 3], 'Serpent des abysses. Il a déjà avalé une île par erreur.', { cadence: 7 }],
  drakhar: ['drakonox', 'Drakonox', 1.22, 'bip', vif('#ff4fd8', '#ffe3ff', { fond: '#ffe9fb' }), [110, 4], 'Un colosse à quatre ailes. Ses cristaux boivent la lumière de la lune.', { cadence: 7 }],
  givrok: ['blizzarion', 'Blizzarion', 1.16, 'quad', vif('#1fa8ff', '#dff6ff', { fond: '#f0fbff' }), [170, 3], 'Fauve ailé à trois queues. Chaque battement d’ailes fait tomber la neige.', { cadence: 8 }],
  epinox: ['scarabor', 'Scarabor', 1.02, 'crabe', vif('#ffb01f', '#fff0b0', { fond: '#fff6d0' }), [150, 4], 'Scarabée géant. Un cerisier entier pousse au bout de sa corne.', { cadence: 8 }],
  gravor: ['brakiolithe', 'Brakiolithe', 1.24, 'quad', vif('#ffb01f', '#fff0b0', { fond: '#fff6d0' }), [80, 4], 'Il porte un temple sur son dos depuis mille ans.', { cadence: 6 }],
  korbak: ['corvagor', 'Corvagor', 1.2, 'bip', vif('#ff2f5a', '#ffd0da', { fond: '#ffe6ec' }), [200, 4], 'Mi-corbeau, mi-dragon. Son troisième œil voit dans le noir.', { cadence: 8 }],
  heliox: ['sphinxor', 'Sphinxor', 1.14, 'quad', vif('#18b8a8', '#d8fff8', { fond: '#f2fff8' }), [150, 1], 'Le sphinx d’or. Il pose une énigme avant chaque combat.', { cadence: 7 }],
  skorpix: ['scorpitaure', 'Scorpitaure', 1.1, 'crabe', vif('#ff7a1f', '#ffe08a', { fond: '#fff0cc' }), [160, 4], 'Un torse de guerrier sur un corps de scorpion. Et deux dards.', { cadence: 9 }],
  mantair: ['mantagor', 'Mantagor', 1.18, 'bip', vif('#ff8a1f', '#ffe6b0', { fond: '#fff3dc' }), [260, 1], 'Il replie ses ailes comme une cape, puis plonge du haut du ciel.', { cadence: 8 }],
  viperix: ['ophidrax', 'Ophidrax', 1.18, 'glisse', vif('#a8e02a', '#f2ffc0', { fond: '#fbffe0' }), [140, 3], 'Le roi cobra ailé. Son regard donne envie de rester immobile.', { cadence: 7 }],
  salamor: ['eruptosaure', 'Éruptosaure', 1.24, 'bip', vif('#ff5a14', '#ffe05a', { fond: '#ffe9a8' }), [90, 4], 'Un volcan qui marche. Quand il éternue, tout le monde se cache.', { cadence: 6 }],
  krakino: ['galionox', 'Galionox', 1.2, 'flot', vif('#ffc21f', '#fff0b0', { fond: '#fff8dc' }), [130, 2], 'Il s’est installé dans une épave de bateau, et il navigue avec.', { cadence: 7 }],
  herizap: ['heriblitz', 'Hériblitz', 1.14, 'bip', vif('#b8ff2f', '#f6ffd0', { fond: '#fbffe6' }), [290, 2], 'Ses piquants jouent de la foudre comme des cordes de guitare.', { cadence: 8 }],
  ryunor: ['celestryu', 'Célestryu', 1.26, 'nage', vif('#e03a3a', '#ffe0b0', { fond: '#fff3d8' }), [160, 2], 'Dragon du ciel. Il nage dans les nuages et garde la perle du vent.', { cadence: 7 }],
  mamutik: ['yetimouth', 'Yétimouth', 1.26, 'bip', vif('#2fb8ff', '#e0f8ff', { fond: '#f0fcff' }), [80, 3], 'Moitié yéti, moitié mammouth. Il adore les batailles de boules de neige.', { cadence: 6 }],
  gorlian: ['baobakong', 'Baobakong', 1.22, 'bip', vif('#ffb01f', '#fff0b0', { fond: '#fff6d0' }), [95, 3], 'Quatre bras, et un baobab sur le dos. Les oiseaux y font leur nid.', { cadence: 6 }],
  ossilis: ['ossadrak', 'Ossadrak', 1.22, 'bip', vif('#18d8b0', '#d8fff4', { fond: '#effffa' }), [120, 4], 'Dragon fossile réveillé par un orage. Il compte ses os chaque soir.', { cadence: 7 }],
  vampyx: ['gargoyx', 'Gargoyx', 1.12, 'quad', vif('#ffb01f', '#fff0b0', { fond: '#fff3d0' }), [150, 4], 'Gargouille géante. Le jour, elle fait semblant d’être une statue.', { cadence: 8 }],
  lunicerf: ['astrokirin', 'Astrokirin', 1.26, 'quad', vif('#6a8aff', '#ffffff', { fond: '#f4f6ff' }), [240, 1], 'Cerf-dragon des étoiles. Sa crinière est un morceau de la nuit.', { cadence: 9 }],
  blindorn: ['tankorn', 'Tankorn', 1.06, 'glisse', vif('#ffb01f', '#fff0b0', { fond: '#fff6d0' }), [75, 4], 'Une forteresse à chenilles. Il ne fait jamais le tour des obstacles.', { cadence: 6 }],
  libellame: ['dragolule', 'Dragolule', 1.14, 'vol', vif('#c03aff', '#f6d8ff', { fond: '#fbeeff' }), [420, 3], 'Libellule-dragon. Ses six ailes coupent le vent en tranches.', { cadence: 14 }],
  arakine: ['mygalor', 'Mygalor', 1.12, 'crabe', vif('#ff3ad0', '#ffd8f6', { fond: '#fff0fb' }), [180, 4], 'Reine des toiles. Elle tricote des filets plus solides que l’acier.', { cadence: 10 }],
  tizonel: ['phenipaon', 'Phénipaon', 1.24, 'bip', vif('#ff6a14', '#fff0b0', { fond: '#fff6d8' }), [330, 1], 'Quand il fait la roue, tous ses yeux de feu te regardent.', { cadence: 8 }],
  caimak: ['spinocroc', 'Spinocroc', 1.2, 'bip', vif('#ffc21f', '#fff0b0', { fond: '#fff8dc' }), [85, 3], 'Crocodile dressé. Sa voile dorsale fait aussi parasol.', { cadence: 7 }],
  bovrok: ['bucentor', 'Bucentor', 1.2, 'quad', vif('#ffb01f', '#fff0b0', { fond: '#fff6d0' }), [90, 3], 'Centaure-taureau. Il a deux paires de cornes et un caractère de cochon.', { cadence: 8 }],
  rexal: ['turborex', 'Turborex', 1.22, 'bip', vif('#ff3a2a', '#ffe0a0', { fond: '#fff0cc' }), [110, 4], 'Dinosaure à réaction. Il freine rarement à temps.', { cadence: 7 }],
  jadok: ['jadragon', 'Jadragon', 1.2, 'quad', vif('#e0a020', '#fff0b0', { fond: '#fff8dc' }), [85, 1], 'Tortue-dragon. Un village entier vit sur sa carapace.', { cadence: 6 }],
  harfy: ['harfours', 'Harfours', 1.2, 'bip', vif('#2fa8ff', '#e0f6ff', { fond: '#f2fbff' }), [130, 1], 'Mi-hibou, mi-ours polaire. Il hulule très, très fort.', { cadence: 7 }],
  fulgalop: ['octogalop', 'Octogalop', 1.26, 'quad', vif('#4fd8ff', '#f0ffff', { fond: '#f2fdff' }), [210, 3], 'Huit sabots, huit coups de tonnerre à chaque galop.', { cadence: 11 }],
  pterik: ['cyclodactyl', 'Cyclodactyl', 1.18, 'quad', vif('#ff9a1f', '#fff0c0', { fond: '#fff6dc' }), [240, 4], 'Géant du vent. Il marche sur ses ailes et décolle comme une fusée.', { cadence: 7 }],
  crapoison: ['sumotox', 'Sumotox', 1.14, 'bip', vif('#8be03a', '#f4ffd0', { fond: '#fbffe6' }), [100, 3], 'Crapaud sumo. Sa potion bout sur son dos, ne goûte surtout pas.', { cadence: 6 }],
  rubidrak: ['drakarat', 'Drakarat', 1.22, 'bip', vif('#ff2f4a', '#ffe0c0', { fond: '#fff0dc' }), [130, 4], 'Dragon-bijou. Ses écailles sont de vrais rubis.', { cadence: 7 }],
  solionceau: ['manticorion', 'Manticorion', 1.16, 'quad', vif('#ff9a1f', '#fff6c0', { fond: '#fffbe0' }), [120, 1], 'Lion ailé à queue de scorpion. Il dort toujours en plein soleil.', { cadence: 8 }],
  cerbik: ['trigarou', 'Trigarou', 1.2, 'bip', vif('#1fd890', '#d8fff0', { fond: '#eafff4' }), [110, 4], 'Trois têtes, trois appétits. Il ne se dispute jamais pour le dessert.', { cadence: 7 }],
};
// une forme n'entre dans le jeu que lorsque son modèle existe
export const PRETS = ['orageon','lycanfeu','leviathor','drakonox','blizzarion','scarabor','brakiolithe','corvagor','sphinxor','scorpitaure','mantagor','ophidrax','eruptosaure','galionox','heriblitz','celestryu','yetimouth','baobakong','ossadrak','gargoyx','astrokirin','tankorn','dragolule','mygalor','phenipaon','spinocroc','bucentor','turborex','jadragon','harfours','octogalop','cyclodactyl','sumotox','drakarat','manticorion','trigarou'];
export const TITANS = Object.fromEntries(Object.entries(T).filter(([, f]) => !PRETS.length || PRETS.includes(f[0])));
export const TOUS_TITANS = T;
