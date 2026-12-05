/* Colour themes (built from the palettes you shared) and font themes (Google Fonts lookalikes of the fonts you shared).
   paper = page, card = cards/inputs, ink = main accent + borders, soft = secondary ink, pink/butter/sage = folder & banner colours,
   text = body text, onInk = text on ink, onAcc = text on pink/butter/sage. */
const THEMES = {
  lucky:     { name: 'Lucky Locket',      dark: 0, paper: '#f4efe4', card: '#fffdf5', ink: '#8f1f64', soft: '#b4638f', pink: '#f2b8cb', butter: '#f0e0a0', sage: '#cdd8b4', text: '#2f2623', onInk: '#f4efe4', onAcc: '#2f2623' },
  willow:    { name: 'Willow Fog',        dark: 0, paper: '#e3f4e1', card: '#f3faf1', ink: '#3c263b', soft: '#695368', pink: '#b1c6bd', butter: '#cddfca', sage: '#aebaa2', text: '#3c263b', onInk: '#e3f4e1', onAcc: '#3c263b' },
  dragonfly: { name: 'Dragonfly Wing',    dark: 0, paper: '#eef2f0', card: '#f9fbfa', ink: '#775b89', soft: '#7872a5', pink: '#c3c1ec', butter: '#aec891', sage: '#b5d4c8', text: '#2d2640', onInk: '#f3f0f7', onAcc: '#2d2640' },
  petal:     { name: 'Petal Reverie',     dark: 0, paper: '#f5f0e6', card: '#fbf7ef', ink: '#3e2723', soft: '#7a5750', pink: '#f4c9d6', butter: '#e9d5c3', sage: '#f4c9d6', text: '#3e2723', onInk: '#f5f0e6', onAcc: '#3e2723' },
  diary:     { name: 'Pink & Green Diary', dark: 0, paper: '#e6e1d6', card: '#f1ede3', ink: '#944253', soft: '#b86a79', pink: '#e0aab4', butter: '#e3e1a8', sage: '#bcbf8b', text: '#3a2c2f', onInk: '#f1ede3', onAcc: '#3a2c2f' },
  lilith:    { name: 'Dear Lilith',       dark: 0, paper: '#e9e0d6', card: '#f4ede4', ink: '#5c0a3b', soft: '#8a2b63', pink: '#c98bc0', butter: '#e4d5ca', sage: '#d6a6cf', text: '#1d1719', onInk: '#f4ede4', onAcc: '#1d1719' },
  pigment:   { name: 'Pigment Shop',      dark: 0, paper: '#f4f0e6', card: '#faf8f2', ink: '#7f315d', soft: '#802f2b', pink: '#cfcde3', butter: '#e3d3a8', sage: '#cfdcdc', text: '#3a0a0a', onInk: '#f4f0e6', onAcc: '#3a0a0a' },
  hazy:      { name: 'Hazy Lilac',        dark: 0, paper: '#ece8ee', card: '#f6f3f7', ink: '#5b3647', soft: '#857c8f', pink: '#c9b9cc', butter: '#d3dac0', sage: '#b9c2a3', text: '#2f2630', onInk: '#f6f3f7', onAcc: '#2f2630' },
  courtyard: { name: 'Courtyard Green',   dark: 0, paper: '#eceee0', card: '#f6f7ee', ink: '#27362f', soft: '#6e8455', pink: '#d9bcc4', butter: '#d3d9b4', sage: '#a1ab88', text: '#27362f', onInk: '#eceee0', onAcc: '#27362f' },
  bruised:   { name: 'Bruised Sage',      dark: 1, paper: '#18161a', card: '#24202a', ink: '#90a875', soft: '#7d8f68', pink: '#4a3a4d', butter: '#545651', sage: '#403542', text: '#e8e5ea', onInk: '#18161a', onAcc: '#e8e5ea' },
  plum:      { name: 'Plum Velvet',       dark: 1, paper: '#1c1b19', card: '#272628', ink: '#ae848e', soft: '#827183', pink: '#493246', butter: '#501d23', sage: '#2e172b', text: '#ede3d2', onInk: '#1c1b19', onAcc: '#ede3d2' },
  gothic:    { name: 'Gothic Romance',    dark: 1, paper: '#220c12', card: '#2f141b', ink: '#c1914f', soft: '#a07a43', pink: '#9f0a10', butter: '#7a5a2b', sage: '#430102', text: '#ebe0c2', onInk: '#220c12', onAcc: '#ebe0c2' },
  southern:  { name: 'Southern Goth',     dark: 1, paper: '#23241b', card: '#2e2f25', ink: '#bdb6db', soft: '#c4b4b4', pink: '#6b5a63', butter: '#4c4e40', sage: '#5d5249', text: '#d0d1cc', onInk: '#23241b', onAcc: '#e8e9e4' },
  stained:   { name: 'Stained Glass',     dark: 1, paper: '#1f2b36', card: '#2b3b4b', ink: '#b9c2a3', soft: '#a1ab88', pink: '#673447', butter: '#3c3846', sage: '#43646d', text: '#e6ebe8', onInk: '#1f2b36', onAcc: '#e6ebe8' },
  // ---- blues
  cornflower:{ name: 'Cornflower Day',    dark: 0, paper: '#e8eff8', card: '#f5f8fc', ink: '#2f4f8f', soft: '#5f7fb5', pink: '#c5d7f2', butter: '#f2e3b8', sage: '#a9c3e8', text: '#1c2a44', onInk: '#f5f8fc', onAcc: '#1c2a44' },
  denim:     { name: 'Denim & Cream',     dark: 0, paper: '#f1ece0', card: '#faf6ec', ink: '#2c4a7c', soft: '#6a86b3', pink: '#e8b9a0', butter: '#ecd9a0', sage: '#b8cae6', text: '#20283a', onInk: '#faf6ec', onAcc: '#20283a' },
  midnight:  { name: 'Midnight Blue',     dark: 1, paper: '#0f1b2d', card: '#17283f', ink: '#8fb8e8', soft: '#6f93bf', pink: '#24456f', butter: '#2f5a8c', sage: '#1b3350', text: '#e4edf7', onInk: '#0f1b2d', onAcc: '#e4edf7' },
  lagoon:    { name: 'Teal Lagoon',       dark: 1, paper: '#0f2a2e', card: '#17393e', ink: '#7fd1c7', soft: '#5aa59d', pink: '#27585e', butter: '#2d6a6a', sage: '#1b4a4f', text: '#e1f2ef', onInk: '#0f2a2e', onAcc: '#e1f2ef' },
  // ---- black & red, reds
  noir:      { name: 'Noir & Red',        dark: 1, paper: '#0d0d0e', card: '#181819', ink: '#e0262d', soft: '#b01e24', pink: '#4a1013', butter: '#2c2c2e', sage: '#211012', text: '#f0e9e4', onInk: '#0d0d0e', onAcc: '#f0e9e4' },
  lipstick:  { name: 'Lipstick & Cream',  dark: 0, paper: '#f3ebdd', card: '#fbf5ea', ink: '#a3141c', soft: '#c4545a', pink: '#f0b9b4', butter: '#ecd9a6', sage: '#d9c9b0', text: '#2a1414', onInk: '#fbf5ea', onAcc: '#2a1414' },
  navycherry:{ name: 'Navy & Cherry',     dark: 0, paper: '#f2ede4', card: '#fbf8f1', ink: '#1f3a6b', soft: '#b3202e', pink: '#f1b7b4', butter: '#e9dcb0', sage: '#b7c6e0', text: '#1b2438', onInk: '#fbf8f1', onAcc: '#1b2438' },
  // ---- browns
  mocha:     { name: 'Mocha',             dark: 0, paper: '#efe4d6', card: '#f8f0e5', ink: '#5a3a29', soft: '#8a6a55', pink: '#e3bfa8', butter: '#e8d3a2', sage: '#c9b394', text: '#2e1d14', onInk: '#f8f0e5', onAcc: '#2e1d14' },
  chocolate: { name: 'Dark Chocolate',    dark: 1, paper: '#1e130e', card: '#2b1c14', ink: '#d9a679', soft: '#b08060', pink: '#5a3322', butter: '#6b4a2a', sage: '#402619', text: '#f0e3d6', onInk: '#1e130e', onAcc: '#f0e3d6' },
  rust:      { name: 'Rust & Sage',       dark: 0, paper: '#efe6d8', card: '#f8f1e6', ink: '#8a3d1f', soft: '#a8643f', pink: '#e8bfa4', butter: '#e6d49a', sage: '#b4bd96', text: '#2d1d14', onInk: '#f8f1e6', onAcc: '#2d1d14' }
};

/* Font themes. ds/ss = size tweaks for display/script faces, dw = display weight, bsz = body size */
const FONT_SETS = {
  poster:     { name: 'Poster',          display: "'Instrument Serif'",   script: "'Caveat'",              mono: "'DM Mono'",        body: "'DM Sans'",           ds: 1,    ss: 1,   dw: 400, bsz: '16px' },
  whimsy:     { name: 'Whimsical',       display: "'Almendra'",           script: "'Crafty Girls'",        mono: "'DM Mono'",        body: "'DM Sans'",           ds: .95,  ss: .95, dw: 700, bsz: '16px' },
  witchy:     { name: 'Witchy',          display: "'Cinzel Decorative'",  script: "'Mrs Saint Delafield'", mono: "'Cormorant SC'",   body: "'Cormorant Garamond'", ds: .8,  ss: 1.5, dw: 700, bsz: '18px' },
  blackletter:{ name: 'Blackletter',     display: "'UnifrakturCook'",     script: "'IM Fell English'",     mono: "'Josefin Sans'",   body: "'Josefin Sans'",      ds: 1.05, ss: .95, dw: 700, bsz: '16px' },
  nouveau:    { name: 'Art Nouveau',     display: "'Macondo Swash Caps'", script: "'Fondamento'",          mono: "'IBM Plex Mono'",  body: "'DM Sans'",           ds: .85,  ss: .95, dw: 400, bsz: '16px' },
  calligraphy:{ name: 'Calligraphy',     display: "'Monsieur La Doulaise'", script: "'Italianno'",         mono: "'Cormorant SC'",   body: "'Cormorant Garamond'", ds: 1.5, ss: 1.3, dw: 400, bsz: '18px' },
  modern:     { name: 'Soft Modern',     display: "'Poppins'",            script: "'Caveat'",              mono: "'DM Mono'",        body: "'Poppins'",           ds: .72,  ss: 1,   dw: 600, bsz: '15px' },
  elegant:    { name: 'Classic Elegant', display: "'Cormorant Garamond'", script: "'Playfair Display'",    mono: "'Montserrat'",     body: "'Montserrat'",        ds: 1.15, ss: .8,  dw: 500, bsz: '15px' },
  typewriter: { name: 'Typewriter',      display: "'Special Elite'",      script: "'Special Elite'",       mono: "'DM Mono'",        body: "'DM Sans'",           ds: .75,  ss: .8,  dw: 400, bsz: '16px' }
};

/* Individual fonts for the display name (k = size tweak, w = weight) */
const NAME_FONTS = {
  auto:        { label: 'match my font theme' },
  instrument:  { label: 'Instrument',   f: "'Instrument Serif'", k: 1 },
  caveat:      { label: 'Caveat',       f: "'Caveat'", k: 1.1, w: 700 },
  almendra:    { label: 'Almendra',     f: "'Almendra'", k: .95, w: 700 },
  crafty:      { label: 'Crafty Girls', f: "'Crafty Girls'", k: 1 },
  yuji:        { label: 'Yuji Mai',     f: "'Yuji Mai'", k: .95 },
  bwp:         { label: 'Black & White Picture', f: "'Black And White Picture'", k: .9 },
  cinzeld:     { label: 'Cinzel Deco',  f: "'Cinzel Decorative'", k: .75, w: 700 },
  cinzel:      { label: 'Cinzel',       f: "'Cinzel'", k: .8, w: 700 },
  cormorant:   { label: 'Cormorant',    f: "'Cormorant Garamond'", k: 1.15, w: 600 },
  playfair:    { label: 'Playfair',     f: "'Playfair Display'", k: .8, w: 500 },
  saint:       { label: 'Saint Delafield', f: "'Mrs Saint Delafield'", k: 1.6 },
  monsieur:    { label: 'Monsieur',     f: "'Monsieur La Doulaise'", k: 1.5 },
  pinyon:      { label: 'Pinyon',       f: "'Pinyon Script'", k: 1.2 },
  italianno:   { label: 'Italianno',    f: "'Italianno'", k: 1.35 },
  unifraktur:  { label: 'Unifraktur',   f: "'UnifrakturCook'", k: 1, w: 700 },
  pirata:      { label: 'Pirata',       f: "'Pirata One'", k: 1.05 },
  grenze:      { label: 'Grenze Gotisch', f: "'Grenze Gotisch'", k: .9, w: 600 },
  macondo:     { label: 'Macondo',      f: "'Macondo Swash Caps'", k: .8 },
  fondamento:  { label: 'Fondamento',   f: "'Fondamento'", k: .95 },
  special:     { label: 'Typewriter',   f: "'Special Elite'", k: .75 },
  poppins:     { label: 'Poppins',      f: "'Poppins'", k: .72, w: 600 }
};
