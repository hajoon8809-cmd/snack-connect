'use strict';
// All game text lives here. 6 languages = Poki's first-priority set (EFIGS + Turkish).
// {n} is replaced with a number.
const LANGS = {
  en: {
    name: 'English', themes: ['Garden', 'Bakery', 'Diner', 'Candy Shop', 'Sushi Bar'], tagline: 'Link the snacks!', play: 'Play', stages: 'Stages', settings: 'Settings', language: 'Language',
    soundOn: 'Sound: On', soundOff: 'Sound: Off', stage: 'Stage {n}', chapter: 'Chapter {n}', back: 'Back',
    paused: 'Paused', resume: 'Resume', restart: 'Restart', clear: 'Stage Clear!', bonus: 'Time bonus +{n}', score: 'Score {n}',
    next: 'Next', timeup: "Time's up!", left: '{n} tiles left', retry: 'Retry', watch30: 'Watch ad: +30 seconds',
    noMoves: 'No moves — shuffling!', combo: 'Combo ×{n}', noAd: 'No ad available right now', ok: 'Got it!',
    howTitle: 'How to play', how: 'Tap two identical snacks to link them. The line may bend at most twice — it can even go around the board.',
    allDone: 'You cleared all 500 stages!', newTitle: 'New!', boss: 'Boss stage', rest: 'Snack break',
    f_shape: 'Shaped boards', f_shape_d: 'Boards now come in all kinds of shapes. Empty spots are free paths!',
    f_split: 'Split boards', f_split_d: 'The board is split into pieces. Lines can cross the gaps.',
    f_stone: 'Stones', f_stone_d: 'Stones never disappear and block the line. Go around them!',
    f_stack: 'Stacked tiles', f_stack_d: 'Some tiles are stacked. Clear the top tile to reveal the one below.',
    f_gravity: 'Gravity', f_gravity_d: 'After each match, tiles slide in the direction of the arrow.',
    f_stack3: 'Triple stacks', f_stack3_d: 'Stacks can now be three tiles high!',
  },
  fr: {
    name: 'Français', themes: ['Potager', 'Boulangerie', 'Snack-bar', 'Confiserie', 'Bar à sushis'], tagline: 'Reliez les snacks !', play: 'Jouer', stages: 'Niveaux', settings: 'Réglages', language: 'Langue',
    soundOn: 'Son : activé', soundOff: 'Son : coupé', stage: 'Niveau {n}', chapter: 'Chapitre {n}', back: 'Retour',
    paused: 'Pause', resume: 'Reprendre', restart: 'Recommencer', clear: 'Niveau réussi !', bonus: 'Bonus de temps +{n}', score: 'Score {n}',
    next: 'Suivant', timeup: 'Temps écoulé !', left: 'Encore {n} tuiles', retry: 'Réessayer', watch30: 'Voir une pub : +30 secondes',
    noMoves: 'Aucun coup — on mélange !', combo: 'Combo ×{n}', noAd: 'Aucune pub disponible pour le moment', ok: 'Compris !',
    howTitle: 'Comment jouer', how: 'Touche deux snacks identiques pour les relier. Le trait peut tourner deux fois au maximum, même en passant autour du plateau.',
    allDone: 'Tu as terminé les 500 niveaux !', newTitle: 'Nouveau !', boss: 'Niveau boss', rest: 'Pause goûter',
    f_shape: 'Plateaux en forme', f_shape_d: 'Les plateaux prennent maintenant toutes sortes de formes. Les cases vides laissent passer le trait !',
    f_split: 'Plateaux coupés', f_split_d: 'Le plateau est coupé en morceaux. Le trait peut traverser les espaces.',
    f_stone: 'Pierres', f_stone_d: 'Les pierres ne disparaissent jamais et bloquent le trait. Contourne-les !',
    f_stack: 'Tuiles empilées', f_stack_d: 'Certaines tuiles sont empilées. Retire celle du dessus pour voir celle du dessous.',
    f_gravity: 'Gravité', f_gravity_d: 'Après chaque paire, les tuiles glissent dans le sens de la flèche.',
    f_stack3: 'Piles triples', f_stack3_d: 'Les piles peuvent maintenant avoir trois tuiles !',
  },
  it: {
    name: 'Italiano', themes: ['Orto', 'Panetteria', 'Tavola calda', 'Dolciumi', 'Sushi bar'], tagline: 'Collega gli snack!', play: 'Gioca', stages: 'Livelli', settings: 'Impostazioni', language: 'Lingua',
    soundOn: 'Audio: attivo', soundOff: 'Audio: spento', stage: 'Livello {n}', chapter: 'Capitolo {n}', back: 'Indietro',
    paused: 'In pausa', resume: 'Riprendi', restart: 'Ricomincia', clear: 'Livello superato!', bonus: 'Bonus tempo +{n}', score: 'Punti {n}',
    next: 'Avanti', timeup: 'Tempo scaduto!', left: 'Restano {n} tessere', retry: 'Riprova', watch30: 'Guarda un annuncio: +30 secondi',
    noMoves: 'Nessuna mossa — mescolo!', combo: 'Combo ×{n}', noAd: 'Nessun annuncio disponibile ora', ok: 'Capito!',
    howTitle: 'Come si gioca', how: 'Tocca due snack uguali per collegarli. La linea può piegare al massimo due volte, anche girando fuori dal tabellone.',
    allDone: 'Hai completato tutti i 500 livelli!', newTitle: 'Novità!', boss: 'Livello boss', rest: 'Pausa merenda',
    f_shape: 'Tabelloni sagomati', f_shape_d: 'Ora i tabelloni hanno tante forme diverse. Gli spazi vuoti sono percorsi liberi!',
    f_split: 'Tabelloni divisi', f_split_d: 'Il tabellone è diviso in parti. La linea può attraversare gli spazi.',
    f_stone: 'Pietre', f_stone_d: 'Le pietre non spariscono mai e bloccano la linea. Girale intorno!',
    f_stack: 'Tessere impilate', f_stack_d: 'Alcune tessere sono impilate. Togli quella sopra per scoprire quella sotto.',
    f_gravity: 'Gravità', f_gravity_d: 'Dopo ogni coppia, le tessere scivolano nella direzione della freccia.',
    f_stack3: 'Pile triple', f_stack3_d: 'Ora le pile possono avere tre tessere!',
  },
  de: {
    name: 'Deutsch', themes: ['Garten', 'Bäckerei', 'Imbiss', 'Süßwarenladen', 'Sushi-Bar'], tagline: 'Verbinde die Snacks!', play: 'Spielen', stages: 'Level', settings: 'Einstellungen', language: 'Sprache',
    soundOn: 'Ton: an', soundOff: 'Ton: aus', stage: 'Level {n}', chapter: 'Kapitel {n}', back: 'Zurück',
    paused: 'Pause', resume: 'Weiter', restart: 'Neu starten', clear: 'Level geschafft!', bonus: 'Zeitbonus +{n}', score: 'Punkte {n}',
    next: 'Weiter', timeup: 'Zeit abgelaufen!', left: 'Noch {n} Steine', retry: 'Nochmal', watch30: 'Werbung ansehen: +30 Sekunden',
    noMoves: 'Keine Züge — wird gemischt!', combo: 'Combo ×{n}', noAd: 'Gerade ist keine Werbung verfügbar', ok: 'Alles klar!',
    howTitle: 'So wird gespielt', how: 'Tippe zwei gleiche Snacks an, um sie zu verbinden. Die Linie darf höchstens zweimal abknicken – auch außen um das Brett herum.',
    allDone: 'Du hast alle 500 Level geschafft!', newTitle: 'Neu!', boss: 'Boss-Level', rest: 'Snackpause',
    f_shape: 'Geformte Bretter', f_shape_d: 'Die Bretter haben jetzt viele Formen. Leere Felder sind freie Wege!',
    f_split: 'Geteilte Bretter', f_split_d: 'Das Brett ist in Teile geteilt. Die Linie darf über die Lücken gehen.',
    f_stone: 'Steine', f_stone_d: 'Steine verschwinden nie und blockieren die Linie. Geh außen herum!',
    f_stack: 'Gestapelte Steine', f_stack_d: 'Manche Steine liegen übereinander. Entferne den oberen, um den unteren zu sehen.',
    f_gravity: 'Schwerkraft', f_gravity_d: 'Nach jedem Paar rutschen die Steine in Pfeilrichtung.',
    f_stack3: 'Dreifach-Stapel', f_stack3_d: 'Stapel können jetzt drei Steine hoch sein!',
  },
  es: {
    name: 'Español', themes: ['Huerto', 'Panadería', 'Cafetería', 'Tienda de dulces', 'Bar de sushi'], tagline: '¡Conecta los snacks!', play: 'Jugar', stages: 'Niveles', settings: 'Ajustes', language: 'Idioma',
    soundOn: 'Sonido: sí', soundOff: 'Sonido: no', stage: 'Nivel {n}', chapter: 'Capítulo {n}', back: 'Volver',
    paused: 'Pausa', resume: 'Continuar', restart: 'Reiniciar', clear: '¡Nivel superado!', bonus: 'Bonus de tiempo +{n}', score: 'Puntos {n}',
    next: 'Siguiente', timeup: '¡Se acabó el tiempo!', left: 'Quedan {n} fichas', retry: 'Reintentar', watch30: 'Ver anuncio: +30 segundos',
    noMoves: 'Sin jugadas — ¡mezclando!', combo: 'Combo ×{n}', noAd: 'No hay anuncios disponibles ahora', ok: '¡Entendido!',
    howTitle: 'Cómo jugar', how: 'Toca dos snacks iguales para unirlos. La línea puede girar como máximo dos veces, incluso por fuera del tablero.',
    allDone: '¡Superaste los 500 niveles!', newTitle: '¡Nuevo!', boss: 'Nivel jefe', rest: 'Pausa para picar',
    f_shape: 'Tableros con forma', f_shape_d: 'Ahora los tableros tienen muchas formas. ¡Los huecos son caminos libres!',
    f_split: 'Tableros divididos', f_split_d: 'El tablero está dividido en partes. La línea puede cruzar los huecos.',
    f_stone: 'Piedras', f_stone_d: 'Las piedras nunca desaparecen y bloquean la línea. ¡Rodéalas!',
    f_stack: 'Fichas apiladas', f_stack_d: 'Algunas fichas están apiladas. Quita la de arriba para ver la de abajo.',
    f_gravity: 'Gravedad', f_gravity_d: 'Tras cada pareja, las fichas se deslizan en la dirección de la flecha.',
    f_stack3: 'Pilas triples', f_stack3_d: '¡Ahora las pilas pueden tener tres fichas!',
  },
  tr: {
    name: 'Türkçe', themes: ['Bahçe', 'Fırın', 'Lokanta', 'Şekerci', 'Suşi Bar'], tagline: 'Atıştırmalıkları birleştir!', play: 'Oyna', stages: 'Bölümler', settings: 'Ayarlar', language: 'Dil',
    soundOn: 'Ses: açık', soundOff: 'Ses: kapalı', stage: 'Bölüm {n}', chapter: 'Kısım {n}', back: 'Geri',
    paused: 'Duraklatıldı', resume: 'Devam et', restart: 'Yeniden başla', clear: 'Bölüm tamam!', bonus: 'Süre bonusu +{n}', score: 'Puan {n}',
    next: 'Sonraki', timeup: 'Süre doldu!', left: '{n} taş kaldı', retry: 'Tekrar dene', watch30: 'Reklam izle: +30 saniye',
    noMoves: 'Hamle yok — karıştırılıyor!', combo: 'Kombo ×{n}', noAd: 'Şu anda reklam yok', ok: 'Anladım!',
    howTitle: 'Nasıl oynanır', how: 'Aynı iki atıştırmalığa dokunup birleştir. Çizgi en fazla iki kez dönebilir, tahtanın dışından da dolaşabilir.',
    allDone: '500 bölümün hepsini bitirdin!', newTitle: 'Yeni!', boss: 'Boss bölümü', rest: 'Atıştırma molası',
    f_shape: 'Şekilli tahtalar', f_shape_d: 'Tahtalar artık her şekilde. Boş yerlerden çizgi geçebilir!',
    f_split: 'Bölünmüş tahtalar', f_split_d: 'Tahta parçalara bölünmüş. Çizgi boşluklardan geçebilir.',
    f_stone: 'Taşlar', f_stone_d: 'Kayalar hiç kaybolmaz ve çizgiyi engeller. Etrafından dolaş!',
    f_stack: 'Üst üste taşlar', f_stack_d: 'Bazı taşlar üst üste. Alttakini görmek için üsttekini kaldır.',
    f_gravity: 'Yerçekimi', f_gravity_d: 'Her eşleşmeden sonra taşlar ok yönünde kayar.',
    f_stack3: 'Üçlü yığınlar', f_stack3_d: 'Yığınlar artık üç taş yüksekliğinde olabilir!',
  },
};
// Saved manual choice > Poki's detected language > browser language > English.
function pickLang(saved, sdk) {
  if (LANGS[saved]) return saved;
  const cands = [];
  try { if (sdk && sdk.getLanguage) cands.push(sdk.getLanguage()); } catch (e) {}
  cands.push(...(navigator.languages || [navigator.language || 'en']));
  for (const l of cands) { const k = String(l || '').slice(0, 2).toLowerCase(); if (LANGS[k]) return k; }
  return 'en';
}
