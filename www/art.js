// Watercolor-style art, drawn in SVG. Everything is original artwork.
(function () {
  const HOUSES = {
    g: { key: 'g', name: 'Gryffindor', c1: '#8e1f1a', c2: '#d9a441', ink: '#f6e3b0', wall: ['#7a1f1a', '#a83228', '#c4492f'], floor: '#5a3522', trait: 'brave' },
    s: { key: 's', name: 'Slytherin', c1: '#1f5a45', c2: '#b9c4c9', ink: '#d9efe6', wall: ['#16352c', '#22493d', '#2f6455'], floor: '#2a2f2c', trait: 'ambitious' },
    r: { key: 'r', name: 'Ravenclaw', c1: '#1f3a7a', c2: '#b07a43', ink: '#e2e8f7', wall: ['#1a2750', '#24397a', '#355097'], floor: '#3e3328', trait: 'wise' },
    h: { key: 'h', name: 'Hufflepuff', c1: '#d9a022', c2: '#2a2420', ink: '#fff2cf', wall: ['#8a5a1f', '#b07a2c', '#cf9a3c'], floor: '#5b3b1d', trait: 'loyal' },
  };

  // deterministic random
  function rng(seed) {
    let a = seed >>> 0;
    return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  // organic watercolor blob path
  function blob(cx, cy, rx, ry, seed, n = 11) {
    const r = rng(seed), pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, k = 0.82 + r() * 0.3;
      pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
    }
    let d = '';
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      d += (i === 0 ? `M${((pts[n - 1][0] + p[0]) / 2).toFixed(1)} ${((pts[n - 1][1] + p[1]) / 2).toFixed(1)}` : '') + ` Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`;
    }
    return d + 'Z';
  }
  const wash = (cx, cy, rx, ry, color, op, seed) => `<path d="${blob(cx, cy, rx, ry, seed)}" fill="${color}" opacity="${op}"/>`;
  function washes(x, y, w, h, colors, seed, count = 7, op = 0.35) {
    const r = rng(seed); let s = '';
    for (let i = 0; i < count; i++) s += wash(x + r() * w, y + r() * h, w * (0.25 + r() * 0.35), h * (0.25 + r() * 0.35), colors[i % colors.length], op * (0.6 + r() * 0.6), seed + i * 13);
    return s;
  }

  // ---------- avatar ----------
  const SKIN = ['#fbe0cc', '#f1c7a5', '#e0a979', '#c68a5c', '#9b6440', '#6e4428'];
  const HAIR_C = ['#2b1c14', '#4a2c1a', '#7a4a26', '#a8692f', '#d9a54f', '#ecd28c', '#b8452a', '#8a8f99'];
  const EYES = ['#7a4a22', '#2f78b8', '#4f8f3a', '#8a7a4a', '#5a5a72', '#6a4aa0'];

  const HAIRS = ['long', 'bob', 'braids', 'bun', 'ponytail', 'curly', 'short', 'messy', 'sidepart', 'spiky', 'curlyshort', 'buzz'];
  const HAIR_L = { long: 'Long', bob: 'Bob', braids: 'Braids', bun: 'Bun', ponytail: 'Ponytail', curly: 'Big curls', short: 'Pixie', messy: 'Messy', sidepart: 'Side part', spiky: 'Spiky', curlyshort: 'Short curls', buzz: 'Buzz cut' };
  const ACCS = [['none', 'None'], ['headband', 'Headband'], ['bow', 'Bow'], ['star', 'Star clip'], ['flowers', 'Flower crown'], ['hat', 'Pointed hat']];
  const ACCESSORIES = { headband: { name: 'House headband', price: 40 }, bow: { name: 'House hair bow', price: 40 }, star: { name: 'Shooting-star clip', price: 50 }, flowers: { name: 'Flower crown', price: 60 }, hat: { name: 'Pointed wizard hat', price: 90 }, wand: { name: 'Glowing wand', price: 80 } };
  function tint(hex, f) { const n = parseInt(hex.slice(1), 16); const c = v => Math.max(0, Math.min(255, Math.round(f > 1 ? v + (255 - v) * (f - 1) : v * f))); return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`; }
  let AVN = 0;
  function hairParts(st, id) {
    const H = `url(#${id}h)`, ln = `stroke="${'#000'}" stroke-opacity=".18" stroke-width="1.2" fill="none" stroke-linecap="round"`;
    const back = {
      long: `<path d="M61 88 C55 130 54 178 64 214 C80 226 120 226 136 214 C146 178 145 130 139 88 C135 56 118 41 100 41 C82 41 65 56 61 88Z" fill="${H}"/><path d="M70 150 C72 180 74 200 78 214 M130 150 C128 180 126 200 122 214 M86 190 C88 204 88 214 90 222" ${ln}/>`,
      bob: `<path d="M59 90 C55 118 57 138 66 150 C80 156 120 156 134 150 C143 138 145 118 141 90 C137 57 119 41 100 41 C81 41 63 57 59 90Z" fill="${H}"/>`,
      braidsMid: [-1, 1].map(sd => { let b = ''; for (let i = 0; i < 6; i++) { const x = 100 + sd * (39 - i * 1.5), y = 122 + i * 15; b += `<ellipse cx="${x}" cy="${y}" rx="9.5" ry="9" fill="${H}" stroke="#000" stroke-opacity=".15"/><path d="M${x - 6} ${y - 3} Q${x} ${y + 4} ${x + 6} ${y - 3}" ${ln}/>`; } const ex = 100 + sd * 31.5; return b + `<path d="M${ex - 5} 205 L${ex + 5} 205 L${ex + 3} 216 L${ex - 3} 216Z" fill="${H}"/><path d="M${ex} 204 l-7 -4 0 8Z M${ex} 204 l7 -4 0 8Z" fill="#c23a2c"/>`; }).join(''),
      ponytail: `<path d="M124 52 C160 54 166 96 158 132 C152 158 140 176 132 186 C140 158 144 132 138 106 C134 86 130 70 120 62Z" fill="${H}"/><path d="M146 80 C150 110 146 140 138 166" ${ln}/>`,
      curly: [[58, 82, 17], [52, 106, 17], [55, 130, 16], [62, 152, 15], [74, 168, 13], [142, 82, 17], [148, 106, 17], [145, 130, 16], [138, 152, 15], [126, 168, 13], [72, 54, 17], [100, 44, 19], [128, 54, 17]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${H}"/><path d="M${x - r * .5} ${y} a${r * .45} ${r * .45} 0 1 1 ${r * .7} ${r * .25}" ${ln}/>`).join(''),
      bun: '', short: '',
    };
    const mid = st === 'braids' ? back.braidsMid : '';
    const backS = st === 'braids' ? '' : (back[st] || '');
    const front = {
      long: `<path d="M62 98 C58 60 78 41 101 41 C126 41 142 60 139 94 C133 76 124 66 113 61 C104 74 86 83 67 86 C64 89 63 93 62 98Z" fill="${H}"/><path d="M113 61 C110 70 100 77 90 81 M120 64 C128 72 133 82 136 92" ${ln}/>`,
      bob: `<path d="M60 100 C57 60 78 41 100 41 C122 41 143 60 140 100 C136 84 134 78 128 74 C116 78 104 74 98 66 C92 76 80 80 70 78 C65 84 62 92 60 100Z" fill="${H}"/><path d="M98 66 C96 72 92 76 86 79 M98 66 C104 72 114 75 124 76" ${ln}/>`,
      braids: `<path d="M62 98 C59 58 79 41 100 41 C121 41 141 58 138 98 C134 80 124 66 104 62 L100 52 L96 62 C76 66 66 80 62 98Z" fill="${H}"/><path d="M100 50 L100 62" stroke="#000" stroke-opacity=".25" stroke-width="1.4"/>`,
      bun: `<circle cx="100" cy="36" r="17" fill="${H}"/><path d="M88 32 C94 24 108 24 113 33 M89 40 C96 46 106 46 112 40" ${ln}/><path d="M62 96 C59 58 79 42 100 42 C121 42 141 58 138 96 C134 78 122 64 100 62 C78 64 66 78 62 96Z" fill="${H}"/><path d="M72 76 C82 64 92 60 100 60 M128 76 C118 64 108 60 100 60" ${ln}/>`,
      ponytail: `<path d="M62 96 C59 58 79 42 100 42 C121 42 141 58 138 96 C134 78 122 64 100 62 C78 64 66 78 62 96Z" fill="${H}"/><circle cx="126" cy="56" r="5" fill="${'#c23a2c'}"/><path d="M74 72 C84 63 94 60 104 60" ${ln}/>`,
      curly: [[70, 66, 12], [84, 56, 12], [100, 52, 13], [116, 56, 12], [130, 66, 12], [64, 80, 10], [136, 80, 10]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${H}"/><path d="M${x - r * .5} ${y + 1} a${r * .45} ${r * .45} 0 1 1 ${r * .7} ${r * .2}" ${ln}/>`).join(''),
      messy: `<path d="M60 96 C56 66 66 46 82 40 L80 30 L92 38 L96 26 L106 36 L114 26 L118 38 L130 32 L128 46 C138 54 142 70 140 96 L134 80 L128 88 L122 74 L112 84 L104 70 L94 82 L86 72 L78 84 L70 76 L64 90Z" fill="${H}"/><path d="M84 46 L90 58 M102 40 L104 54 M118 44 L116 56" ${ln}/>`,
      sidepart: `<path d="M60 96 C56 60 78 40 104 40 C128 40 144 58 140 94 C136 80 132 74 126 70 C112 64 92 66 78 62 C72 70 66 80 62 96Z" fill="${H}"/><path d="M78 62 C84 52 92 46 102 44 M98 64 C110 58 124 60 134 70" ${ln}/>`,
      spiky: `<path d="M61 96 C58 70 64 56 72 50 L66 30 L82 44 L86 22 L98 40 L106 20 L114 40 L124 24 L126 46 L140 36 L136 56 C142 68 142 82 139 96 L132 82 L124 90 L118 76 L106 86 L98 72 L88 84 L80 74 L70 86Z" fill="${H}"/>`,
      curlyshort: [[64, 84, 9], [68, 70, 11], [80, 57, 12], [96, 49, 13], [112, 51, 12], [126, 59, 12], [134, 73, 10], [136, 86, 8], [88, 63, 9], [106, 61, 9], [120, 67, 8], [74, 64, 9]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${H}"/><path d="M${x - r * .5} ${y + 1} a${r * .45} ${r * .45} 0 1 1 ${r * .7} ${r * .2}" ${ln}/>`).join(''),
      buzz: `<path d="M63 86 C62 56 80 43 100 43 C120 43 138 56 137 86 C132 68 118 60 100 60 C82 60 68 68 63 86Z" fill="${H}" opacity=".92"/><g fill="#000" opacity=".12">${[[78, 52], [90, 48], [102, 47], [114, 49], [126, 55], [84, 58], [96, 55], [110, 55], [72, 62], [130, 64]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1"/>`).join('')}</g>`,
      short: `<path d="M61 94 C58 56 80 41 101 41 C123 41 142 56 139 92 L133 78 L127 86 L121 72 L111 82 L103 68 L94 80 L86 70 L79 82 L71 74 L66 88Z" fill="${H}"/><path d="M84 52 C90 48 98 47 106 48 M110 50 C118 52 126 58 130 66" ${ln}/>`,
    }[st] || '';
    const shine = ['curly', 'curlyshort', 'buzz', 'spiky', 'messy'].includes(st) ? '' : `<path d="M78 56 C88 48 104 46 118 50" stroke="#fff" stroke-opacity=".28" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    return { back: backS, mid, front: front + shine };
  }
  function star(x, y, r, c) { return `<path d="M${x} ${y - r} L${x + r * .3} ${y - r * .3} L${x + r} ${y} L${x + r * .3} ${y + r * .3} L${x} ${y + r} L${x - r * .3} ${y + r * .3} L${x - r} ${y} L${x - r * .3} ${y - r * .3}Z" fill="${c}"/>`; }
  function outfitBody(outfit, H, id, skin) {
    const L = H.c1, T = H.c2;
    const shirt = `<path d="M84 152 L100 200 L116 152 Q100 147 84 152Z" fill="#f7f3ea"/><path d="M84 152 L95 170 L100 158Z M116 152 L105 170 L100 158Z" fill="#fff" stroke="#d8d2c4" stroke-width="1"/>
      <path d="M96 159 L104 159 L103 167 L97 167Z" fill="${L}"/><path d="M97 167 L103 167 L107 210 L100 219 L93 210Z" fill="${L}"/><g clip-path="url(#${id}t)"><path d="M90 176 L110 168 M90 188 L110 180 M90 200 L110 192 M90 212 L110 204" stroke="${T}" stroke-width="3.5"/></g>`;
    if (outfit === 'jumper') return `<path d="M36 250 C38 200 50 168 74 157 C84 153 92 152 100 152 C108 152 116 153 126 157 C150 168 162 200 164 250Z" fill="url(#${id}j)" stroke="${tint(L, .7)}" stroke-width="1.2"/>
      <path d="M84 153 L100 176 L116 153" fill="none" stroke="${T}" stroke-width="7" stroke-linejoin="round"/><path d="M84 153 L100 176 L116 153" fill="none" stroke="${L}" stroke-width="2.5" stroke-linejoin="round"/>
      ${[70, 84, 116, 130].map(x => `<path d="M${x} 186 q-4 8 0 16 q4 8 0 16 q-4 8 0 16" stroke="#000" stroke-opacity=".14" stroke-width="2" fill="none"/>`).join('')}
      <rect x="40" y="230" width="120" height="7" fill="${T}" opacity=".9"/><path d="M114 192 L130 192 L130 206 Q122 214 114 206Z" fill="${T}"/>${star(122, 200, 5, L)}`;
    const robeC = outfit === 'dress' ? '#2b2652' : outfit === 'prof' ? '#3b2550' : outfit === 'cloak' ? '#3d302b' : '#1f1c24';
    let s = `<path d="M64 160 Q100 138 136 160 Q122 168 100 166 Q78 168 64 160Z" fill="${tint(robeC, .7)}"/>`;
    s += `<path d="M36 250 C38 202 48 170 70 159 L86 152 L100 200 L114 152 L130 159 C152 170 162 202 164 250Z" fill="url(#${id}r)" stroke="${tint(robeC, .6)}" stroke-width="1.2"/>`;
    s += shirt;
    s += `<path d="M86 152 C88 180 92 214 96 250 L86 250 C82 214 78 182 76 156Z M114 152 C112 180 108 214 104 250 L114 250 C118 214 122 182 124 156Z" fill="${outfit === 'dress' ? '#c9d2de' : outfit === 'cloak' ? '#7a5a42' : L}"/>`;
    s += `<path d="M58 196 C60 214 58 232 56 250 M142 196 C140 214 142 232 144 250 M72 210 C74 226 72 240 72 250 M128 210 C126 226 128 240 128 250" stroke="#000" stroke-opacity=".3" stroke-width="1.4" fill="none"/>`;
    s += `<path d="M48 186 C54 180 62 178 68 180 M152 186 C146 180 138 178 132 180" stroke="#fff" stroke-opacity=".08" stroke-width="3" fill="none"/>`;
    if (outfit !== 'cloak') s += `<circle cx="81" cy="176" r="3.2" fill="#e3ad3e" stroke="#9a7020" stroke-width="1"/><circle cx="119" cy="176" r="3.2" fill="#e3ad3e" stroke="#9a7020" stroke-width="1"/><path d="M84 176 Q100 184 116 176" stroke="#e3ad3e" stroke-width="1.2" fill="none"/>`;
    if (outfit === 'cloak') s += `<path d="M58 164 Q100 140 142 164 Q140 178 128 180 Q100 172 72 180 Q60 178 58 164Z" fill="#f1e8d6" stroke="#cfc3aa" stroke-width="1"/>${[66, 78, 90, 102, 114, 126, 136].map((x, i) => `<path d="M${x} ${170 + (i % 2) * 2} q3 -4 6 0" stroke="#d9ccb0" stroke-width="1.2" fill="none"/>`).join('')}<circle cx="100" cy="182" r="5" fill="#e3ad3e" stroke="#9a7020"/>`;
    if (outfit === 'dress') s += `${[[60, 206, 3.5], [140, 214, 3.5], [70, 234, 3], [132, 238, 3], [52, 228, 2.5], [148, 230, 2.5]].map(([x, y, r]) => star(x, y, r, '#e3e8f2')).join('')}<path d="M44 248 C50 240 60 240 66 246 M134 246 C140 240 150 240 156 248" stroke="#c9d2de" stroke-width="1.6" fill="none"/>`;
    if (outfit === 'prof') s += `${[[58, 200, 4.5], [142, 196, 4.5], [70, 230, 4], [130, 232, 4], [50, 232, 3], [150, 226, 3]].map(([x, y, r]) => star(x, y, r, '#e3ad3e')).join('')}`;
    return s;
  }
  function avatar(cfg = {}, house = 'g', o = {}) {
    const H = HOUSES[house] || HOUSES.g, id = 'av' + (++AVN);
    const skin = SKIN[cfg.skin ?? 1], hc = HAIR_C[cfg.hairColor ?? 1], ec = EYES[cfg.eyes ?? 0], st = cfg.hair || 'long';
    const outfit = cfg.outfit || (o.parent ? 'prof' : 'robe'), acc = cfg.acc || (o.parent && outfit === 'prof' ? 'hat' : 'none');
    const robeC = outfit === 'dress' ? '#2b2652' : outfit === 'prof' ? '#3b2550' : outfit === 'cloak' ? '#3d302b' : '#1f1c24';
    const hp = hairParts(st, id);
    let s = `<svg viewBox="0 ${o.bust ? '18 200 182' : '0 200 250'}" class="${o.cls || 'av'}" aria-hidden="true"><defs>
      <radialGradient id="${id}s" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="${tint(skin, 1.06)}"/><stop offset="1" stop-color="${tint(skin, .9)}"/></radialGradient>
      <linearGradient id="${id}h" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="${tint(hc, 1.18)}"/><stop offset=".5" stop-color="${hc}"/><stop offset="1" stop-color="${tint(hc, .75)}"/></linearGradient>
      <linearGradient id="${id}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${tint(robeC, 1.25)}"/><stop offset=".55" stop-color="${robeC}"/><stop offset="1" stop-color="${tint(robeC, .7)}"/></linearGradient>
      <linearGradient id="${id}j" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${tint(H.c1, 1.15)}"/><stop offset="1" stop-color="${tint(H.c1, .8)}"/></linearGradient>
      <linearGradient id="${id}i" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${tint(ec, .45)}"/><stop offset=".55" stop-color="${ec}"/><stop offset="1" stop-color="${tint(ec, 1.6)}"/></linearGradient>
      <clipPath id="${id}t"><path d="M97 167 L103 167 L107 210 L100 219 L93 210Z"/></clipPath></defs>`;
    if (!o.bust) s += `<ellipse cx="100" cy="246" rx="64" ry="5" fill="#000" opacity=".22"/>`;
    if (acc === 'hat') s += '';
    s += `<g transform="translate(0 8) translate(100 150) scale(1.2) translate(-100 -150)">${hp.back}</g>` + outfitBody(outfit, H, id, skin);
    
    // neck with chin shadow
    s += `<path d="M89 122 L111 122 L112 152 Q100 158 88 152Z" fill="url(#${id}s)"/><path d="M89 128 Q100 138 111 128 L111 134 Q100 142 89 134Z" fill="#000" opacity=".1"/>`;
    // scarf
    if (cfg.scarf !== false && !['jumper', 'cloak'].includes(outfit)) {
      s += `<path d="M66 148 Q100 166 134 148 L137 162 Q100 182 63 162Z" fill="${H.c1}" stroke="${tint(H.c1, .7)}" stroke-width="1"/>`;
      s += `<g clip-path="url(#${id}sc)"></g>${[72, 86, 100, 114, 128].map((x, i) => `<path d="M${x} ${153 + Math.abs(i - 2) * -1.5} L${x + 2} ${168 - Math.abs(i - 2) * 1.5}" stroke="${H.c2}" stroke-width="5"/>`).join('')}`;
      s += `<path d="M66 151 Q100 168 134 151" stroke="#fff" stroke-opacity=".15" stroke-width="2" fill="none"/>`;
      s += `<path d="M110 164 L122 208 L108 211 L101 168Z" fill="${H.c1}" stroke="${tint(H.c1, .7)}" stroke-width="1"/><path d="M106 180 L119 177 M108 192 L121 189 M109 202 L122 199" stroke="${H.c2}" stroke-width="5"/>`;
      s += [0, 1, 2, 3, 4].map(i => `<path d="M${109 + i * 3} 210 l${-0.5 + i * .2} 7" stroke="${i % 2 ? H.c2 : H.c1}" stroke-width="1.8" stroke-linecap="round"/>`).join('');
    }
    s += `<g transform="translate(0 8) translate(100 150) scale(1.2) translate(-100 -150)">`;
    s += hp.mid;
    // ears + face
    s += `<ellipse cx="64" cy="96" rx="7" ry="9" fill="url(#${id}s)"/><ellipse cx="136" cy="96" rx="7" ry="9" fill="url(#${id}s)"/><path d="M62 92 q3 4 0 8 M138 92 q-3 4 0 8" stroke="${tint(skin, .75)}" stroke-width="1.2" fill="none"/>`;
    s += `<path d="M63 88 C63 58 80 46 100 46 C120 46 137 58 137 88 C137 116 122 133 100 134 C78 133 63 116 63 88Z" fill="url(#${id}s)" stroke="${tint(skin, .8)}" stroke-width="1"/>`;
    s += `<ellipse cx="74" cy="115" rx="9" ry="5.5" fill="#f07a72" opacity=".3"/><ellipse cx="126" cy="115" rx="9" ry="5.5" fill="#f07a72" opacity=".3"/>`;
    // eyes (big and glossy)
    for (const [x, d] of [[82, -1], [118, 1]]) {
      s += `<ellipse cx="${x}" cy="100" rx="10.5" ry="11.5" fill="#fff"/><ellipse cx="${x}" cy="101" rx="8.6" ry="9.8" fill="url(#${id}i)"/><ellipse cx="${x}" cy="102" rx="4.3" ry="5" fill="#1a1410"/>`;
      s += `<ellipse cx="${x + 3.2}" cy="96.5" rx="3.2" ry="3.6" fill="#fff"/><circle cx="${x - 3.4}" cy="105.5" r="1.6" fill="#fff" opacity=".9"/><path d="M${x - 5} 108 Q${x} 111 ${x + 5} 108" stroke="#fff" stroke-opacity=".35" stroke-width="1.4" fill="none"/>`;
      s += cfg.lashes === false ? `<path d="M${x - 11} 98.5 Q${x - 1} 87 ${x + 11} 97.5" stroke="#2a1d16" stroke-width="2.4" fill="none" stroke-linecap="round"/>` : `<path d="M${x - 11.5} 99 Q${x - 2} 85.5 ${x + 11} 97" stroke="#2a1d16" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M${x + d * 11} ${d > 0 ? 97 : 99} l${d * 3.5} -3.5 M${x + d * 9.5} ${d > 0 ? 93.5 : 95} l${d * 2.5} -3.5" stroke="#2a1d16" stroke-width="1.6" stroke-linecap="round"/>`;
      s += `<path d="M${x - 7} 112.5 Q${x} 114.5 ${x + 7} 112.5" stroke="${tint(skin, .7)}" stroke-width="1" fill="none" opacity=".7"/>`;
      s += `<path d="M${x - 9} ${cfg.lashes === false ? 83 : 82} Q${x} ${cfg.lashes === false ? 79 : 77} ${x + 9} ${cfg.lashes === false ? 82 : 81}" stroke="${tint(hc, .75)}" stroke-width="${cfg.lashes === false ? 3.4 : 2.2}" fill="none" stroke-linecap="round"/>`;
    }
    s += `<path d="M99 114 Q100 116 102 115" stroke="${tint(skin, .65)}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M94 121 Q100 127 106 121 Q100 123 94 121Z" fill="#d0706a"/><path d="M93.5 121 Q100 127.5 106.5 121" stroke="#8a3a30" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
    if (cfg.freckles) s += `<g fill="${tint(skin, .62)}" opacity=".7">${[[70, 112], [75, 115], [69, 117], [79, 117], [130, 112], [125, 115], [131, 117], [121, 117]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1"/>`).join('')}</g>`;
    s += hp.front;
    // glasses
    if (cfg.glasses === 1) s += `<g fill="#fff" fill-opacity=".08" stroke="#b8862f" stroke-width="2"><circle cx="82" cy="100" r="14"/><circle cx="118" cy="100" r="14"/></g><path d="M96 99 Q100 95 104 99 M68 98 L62 94 M132 98 L138 94" stroke="#b8862f" stroke-width="2" fill="none"/>`;
    if (cfg.glasses === 2) s += `<g fill="#fff" fill-opacity=".08" stroke="#5a3a24" stroke-width="2.6"><rect x="68" y="89" width="28" height="22" rx="6"/><rect x="104" y="89" width="28" height="22" rx="6"/></g><path d="M96 98 L104 98 M68 96 L62 93 M132 96 L138 93" stroke="#5a3a24" stroke-width="2.4"/>`;
    if (cfg.glasses === 3) s += `<g fill="#fff" fill-opacity=".08" stroke="#9aa0aa" stroke-width="1.8"><path d="M69 101 L95 101 Q95 113 82 113 Q69 113 69 101Z"/><path d="M105 101 L131 101 Q131 113 118 113 Q105 113 105 101Z"/></g><path d="M95 102 Q100 99 105 102 M69 101 L62 96 M131 101 L138 96" stroke="#9aa0aa" stroke-width="1.6" fill="none"/>`;
    // accessories
    if (acc === 'headband') s += `<path d="M63 80 Q100 48 137 80" stroke="${H.c1}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M64 78 Q100 47 136 78" stroke="${H.c2}" stroke-width="1.6" fill="none"/>`;
    if (acc === 'bow') s += `<g transform="translate(128 62) rotate(18)"><path d="M0 0 C-14 -12 -18 6 -4 4Z M0 0 C14 -12 18 6 4 4Z" fill="${H.c1}" stroke="${tint(H.c1, .7)}" stroke-width="1"/><path d="M-3 3 L-8 14 M3 3 L8 14" stroke="${H.c1}" stroke-width="3" stroke-linecap="round"/><circle r="3.5" fill="${H.c2}"/></g>`;
    if (acc === 'star') s += `<g transform="translate(127 68)">${star(0, 0, 8, '#f2c94a')}<circle r="2" fill="#fff6c8"/></g>`;
    if (acc === 'flowers') s += [[68, 72, '#f4a7b9'], [80, 60, '#fff'], [94, 54, '#c9a7f4'], [108, 54, '#f4a7b9'], [122, 60, '#fff'], [133, 72, '#c9a7f4']].map(([x, y, c]) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<ellipse rx="3" ry="5" transform="rotate(${a}) translate(0 -4)" fill="${c}"/>`).join('')}<circle r="2.2" fill="#f2c94a"/></g>`).join('') + `<path d="M66 76 Q100 46 135 76" stroke="#5a8a3a" stroke-width="1.6" fill="none"/>`;
    if (acc === 'hat') { const hcol = outfit === 'prof' ? '#3b2550' : '#2a2430'; s += `<g transform="translate(100 66) scale(.62) translate(-100 -60)"><path d="M60 62 Q100 50 140 62 L108 -2 Q104 -8 98 -2 Z" fill="${hcol}" stroke="${tint(hcol, .7)}" stroke-width="1"/><path d="M108 -2 Q120 6 122 16" stroke="${hcol}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M48 64 Q100 46 152 64 Q100 80 48 64Z" fill="${tint(hcol, .8)}"/><path d="M64 58 Q100 48 136 58 L134 50 Q100 40 66 50Z" fill="${H.c1}"/>${star(100, 30, 4.5, '#e3ad3e')}</g>`; }
    s += `</g>`;
    if (cfg.wand) s += `<path d="M150 236 L178 184" stroke="#5a3a22" stroke-width="4" stroke-linecap="round"/><path d="M150 236 L156 225" stroke="#3a2416" stroke-width="5" stroke-linecap="round"/><path d="M136 214 C138 226 146 232 156 230 L158 222 C150 222 144 216 142 208Z" fill="${tint(robeC, 1.15)}"/><circle cx="152" cy="232" r="6.5" fill="url(#${id}s)" stroke="${tint(skin, .75)}"/>${star(180, 180, 6, '#fff3b0')}<circle cx="180" cy="180" r="9" fill="#ffe27a" opacity=".3"/>`;
    return s + `</svg>`;
  }
  // ---------- pets ----------
  const PETS = {
    owl: { name: 'Brown owl', price: 150 },
    snowy: { name: 'Snowy owl', price: 300 },
    cat: { name: 'Tabby cat', price: 150 },
    kneazle: { name: 'Fluffy lion-tailed cat', price: 300 },
    toad: { name: 'Toad', price: 100 },
  };
  function eyesFor(mood, x1, x2, y, r, col = '#1d1a16') {
    if (mood === 'happy') return `<path d="M${x1 - r} ${y} Q${x1} ${y - r * 1.4} ${x1 + r} ${y} M${x2 - r} ${y} Q${x2} ${y - r * 1.4} ${x2 + r} ${y}" stroke="${col}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
    if (mood === 'sad') return `<circle cx="${x1}" cy="${y}" r="${r}" fill="${col}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${col}"/><path d="M${x1 - r - 1} ${y - 1} L${x1 + r + 1} ${y - 1} M${x2 - r - 1} ${y - 1} L${x2 + r + 1} ${y - 1}" stroke="#000" stroke-width="3" opacity=".5"/>`;
    return `<circle cx="${x1}" cy="${y}" r="${r}" fill="${col}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${col}"/><circle cx="${x1 + r / 3}" cy="${y - r / 3}" r="${r / 3}" fill="#fff"/><circle cx="${x2 + r / 3}" cy="${y - r / 3}" r="${r / 3}" fill="#fff"/>`;
  }
  function pet(kind, mood = 'ok', cls = 'pet') {
    let s = `<svg viewBox="0 0 100 100" class="${cls}" aria-hidden="true"><g filter="url(#wcs)"><ellipse cx="50" cy="94" rx="30" ry="4" fill="#000" opacity=".25"/>`;
    if (kind === 'owl' || kind === 'snowy') {
      const b = kind === 'owl' ? '#8a5a34' : '#f4f1ea', bl = kind === 'owl' ? '#d8b98c' : '#ffffff';
      s += `<path d="M28 34 L22 14 L40 28Z M72 34 L78 14 L60 28Z" fill="${b}"/><ellipse cx="50" cy="58" rx="27" ry="34" fill="${b}"/><ellipse cx="50" cy="66" rx="17" ry="22" fill="${bl}"/>`;
      if (kind === 'snowy') s += `<g fill="#3a3a3a" opacity=".55">${[[36, 60], [42, 74], [60, 70], [64, 56], [54, 82]].map(([x, y]) => `<path d="M${x - 2} ${y} l2 -2 2 2"/>`).join('')}</g>`;
      else s += `<g stroke="#8a5a34" stroke-width="1.5" fill="none">${[60, 68, 76].map(y => `<path d="M42 ${y} q3 3 6 0 q3 3 6 0"/>`).join('')}</g>`;
      s += `<circle cx="39" cy="42" r="11" fill="#fff6e0"/><circle cx="61" cy="42" r="11" fill="#fff6e0"/>` + eyesFor(mood, 39, 61, 43, 5.5, kind === 'snowy' ? '#c98a1a' : '#1d1a16');
      s += `<path d="M46 50 L50 58 L54 50Z" fill="#e0a33a"/><path d="M40 92 l-3 4 M44 92 l0 5 M56 92 l0 5 M60 92 l3 4" stroke="#e0a33a" stroke-width="2.4"/>`;
    } else if (kind === 'cat' || kind === 'kneazle') {
      const c = kind === 'cat' ? '#c98a4a' : '#d9c7a6', st = kind === 'cat' ? '#8a5226' : '#8a7454';
      s += kind === 'kneazle' ? `<path d="M74 86 Q96 74 88 50" stroke="${c}" stroke-width="7" fill="none"/><circle cx="88" cy="46" r="9" fill="${st}"/>` : `<path d="M74 86 Q98 80 90 56" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
      s += `<ellipse cx="50" cy="72" rx="26" ry="22" fill="${c}"/><circle cx="50" cy="42" r="21" fill="${c}"/><path d="M31 34 L30 14 L45 25Z M69 34 L70 14 L55 25Z" fill="${c}"/><path d="M33 30 L33 19 L41 26Z M67 30 L67 19 L59 26Z" fill="#e8a0a0"/>`;
      if (kind === 'kneazle') s += `<g fill="${c}">${[[28, 46], [72, 46], [32, 58], [68, 58]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7"/>`).join('')}</g><g fill="${st}" opacity=".55"><circle cx="40" cy="74" r="4"/><circle cx="58" cy="80" r="4"/><circle cx="52" cy="66" r="3"/></g>`;
      else s += `<path d="M44 24 L46 32 M50 22 L50 31 M56 24 L54 32 M30 70 Q36 72 38 66 M70 70 Q64 72 62 66" stroke="${st}" stroke-width="2.6" fill="none"/>`;
      s += eyesFor(mood, 42, 58, 42, 3.6, '#3b5a2a') + `<path d="M48 49 L52 49 L50 52Z" fill="#c25a5a"/><path d="M50 52 Q46 56 43 54 M50 52 Q54 56 57 54" stroke="#5a3a2a" stroke-width="1.4" fill="none"/><path d="M30 50 L18 48 M30 53 L18 55 M70 50 L82 48 M70 53 L82 55" stroke="#5a3a2a" stroke-width="1"/>`;
    } else {
      s += `<ellipse cx="50" cy="70" rx="34" ry="22" fill="#6f8f3c"/><ellipse cx="50" cy="76" rx="24" ry="12" fill="#c5c98a"/><circle cx="34" cy="50" r="11" fill="#6f8f3c"/><circle cx="66" cy="50" r="11" fill="#6f8f3c"/><circle cx="34" cy="50" r="7" fill="#f2e7b0"/><circle cx="66" cy="50" r="7" fill="#f2e7b0"/>` + eyesFor(mood, 34, 66, 50, 4);
      s += `<path d="M32 66 Q50 74 68 66" stroke="#2c3a1a" stroke-width="2.4" fill="none"/><g fill="#4f6a28">${[[30, 78], [70, 80], [60, 60], [40, 62]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3"/>`).join('')}</g>`;
    }
    if (mood === 'happy') s += `<path class="heart" d="M82 20 c-3-5-10-2-8 3 l8 8 8-8 c2-5-5-8-8-3Z" fill="#e2586a"/>`;
    if (mood === 'sad') s += `<text x="80" y="26" font-size="14" fill="#cfe0ff" font-family="Verdana,serif">z</text><text x="88" y="16" font-size="10" fill="#cfe0ff" font-family="Verdana,serif">z</text>`;
    return s + `</g></svg>`;
  }

  // ---------- decor ----------
  const DECOR = {
    banner: { name: 'House banner', price: 60 },
    candles: { name: 'Extra floating candles', price: 50 },
    plant: { name: 'Singing potted plant', price: 40 },
    rug: { name: 'Round woven rug', price: 80 },
    armchair: { name: 'Squashy armchair', price: 100 },
    lantern: { name: 'Star lantern', price: 70 },
    bookshelf: { name: 'Overflowing bookshelf', price: 120 },
    portrait: { name: 'Waving portrait', price: 90 },
  };
  const OUTFITS_ = 0;
  const OUTFITS = {
    robe: { name: 'School robes', price: 0 },
    jumper: { name: 'Game-day jumper', price: 100 },
    cloak: { name: 'Winter cloak', price: 120 },
    dress: { name: 'Starry dress robes', price: 200 },
  };
  function decorPiece(id, H) {
    switch (id) {
      case 'banner': return `<g data-fx="sway" class="fxable"><line x1="288" y1="48" x2="342" y2="48" stroke="#5a3a22" stroke-width="4"/><path d="M292 50 L338 50 L338 168 L315 152 L292 168Z" fill="${H.c1}"/><path d="M292 50 L338 50 L338 62 L292 62Z" fill="${H.c2}"/>${crestMark(H.key, 315, 105, 14, H.c2)}</g>`;
      case 'candles': return `<g class="candles2">${[[70, 40], [140, 22], [250, 30], [300, 18], [360, 38]].map(([x, y], i) => candle(x, y, i + 4)).join('')}</g>`;
      case 'plant': return `<g data-fx="wiggle" class="fxable"><path d="M352 560 L388 560 L382 520 L358 520Z" fill="#b5653a"/><g fill="#4f8a3a">${[[370, 500, -20], [362, 490, -45], [378, 488, 30], [370, 480, 0], [384, 504, 55]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="18" transform="rotate(${r} ${x} ${y})"/>`).join('')}</g><circle cx="370" cy="476" r="6" fill="#e2586a"/></g>`;
      case 'rug': return `<ellipse cx="205" cy="536" rx="130" ry="34" fill="${H.c1}" opacity=".85"/><ellipse cx="205" cy="536" rx="100" ry="24" fill="none" stroke="${H.c2}" stroke-width="5" opacity=".85"/><ellipse cx="205" cy="536" rx="60" ry="13" fill="${H.c2}" opacity=".35"/>`;
      case 'armchair': return `<g><path d="M18 540 L22 470 Q62 448 102 470 L106 540Z" fill="${H.c1}"/><path d="M8 500 Q10 480 26 484 L30 548 L12 548Z M116 500 Q114 480 98 484 L94 548 L112 548Z" fill="${shade(H.c1)}"/><path d="M30 512 Q62 500 94 512 L94 536 L30 536Z" fill="${H.c2}" opacity=".5"/></g>`;
      case 'lantern': return `<g data-fx="swing" class="fxable"><line x1="120" y1="0" x2="120" y2="64" stroke="#3a2c22" stroke-width="2"/><path d="M106 64 L134 64 L130 96 L110 96Z" fill="#e3ad3e" opacity=".9"/><path d="M120 70 l3 7 7 1 -7 2 -3 7 -3-7 -7-2 7-1Z" fill="#fff4c2"/><circle cx="120" cy="80" r="20" fill="#ffd56a" opacity=".18"/></g>`;
      case 'bookshelf': return `<g><rect x="296" y="330" width="96" height="112" fill="#4a2e1c"/><rect x="302" y="336" width="84" height="100" fill="#2e1c12"/>${[0, 1, 2].map(r => [0, 1, 2, 3, 4, 5, 6].map(i => `<rect x="${304 + i * 11.5}" y="${340 + r * 33}" width="9" height="${22 + ((i * 7 + r * 3) % 7)}" fill="${['#8e1f1a', '#1f5a45', '#1f3a7a', '#d9a022', '#6a4a8a', '#b5653a', '#e9dfc4'][(i + r * 2) % 7]}"/>`).join('')).join('')}<rect x="300" y="370" width="88" height="3" fill="#4a2e1c"/><rect x="300" y="403" width="88" height="3" fill="#4a2e1c"/></g>`;
      case 'portrait': return `<g data-fx="wave" class="fxable"><rect x="36" y="76" width="78" height="96" rx="4" fill="#b8862f"/><rect x="44" y="84" width="62" height="80" fill="#3c4a3a"/><circle cx="75" cy="112" r="13" fill="#e9c9a8"/><path d="M58 164 Q60 132 75 128 Q90 132 92 164Z" fill="#5a2a5a"/><path d="M62 104 Q75 86 88 104 L84 96 Q75 80 66 96Z" fill="#cfcfcf"/><path d="M75 124 L70 140 L80 140Z" fill="#e8e8e8"/><g class="arm" style="transform-origin:90px 140px"><path d="M88 142 L104 118" stroke="#5a2a5a" stroke-width="7" stroke-linecap="round"/><circle cx="104" cy="116" r="4" fill="#e9c9a8"/></g></g>`;
    }
    return '';
  }
  function shade(hex) { const n = parseInt(hex.slice(1), 16); const f = v => Math.max(0, Math.round(v * 0.72)); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; }
  function candle(x, y, i) { return `<g class="candle" style="animation-delay:${(i % 5) * 0.6}s"><rect x="${x - 3}" y="${y}" width="6" height="20" rx="2" fill="#f4ecd6"/><path d="M${x} ${y - 10} Q${x - 4} ${y - 3} ${x} ${y} Q${x + 4} ${y - 3} ${x} ${y - 10}Z" fill="#ffc24a"/><circle cx="${x}" cy="${y - 5}" r="9" fill="#ffd56a" opacity=".2"/></g>`; }
  function crestMark(k, x, y, r, c) {
    if (k === 'g') return `<path d="M${x} ${y - r} Q${x + r * 0.9} ${y - r * 0.1} ${x + r * 0.4} ${y + r} Q${x} ${y + r * 0.4} ${x - r * 0.4} ${y + r} Q${x - r * 0.9} ${y - r * 0.1} ${x} ${y - r}Z M${x} ${y - r * 0.2} Q${x + r * 0.35} ${y + r * 0.3} ${x} ${y + r * 0.75} Q${x - r * 0.35} ${y + r * 0.3} ${x} ${y - r * 0.2}Z" fill="${c}" fill-rule="evenodd"/>`;
    if (k === 's') return `<path d="M${x - r} ${y + r * 0.6} Q${x - r * 0.5} ${y - r * 0.2} ${x} ${y + r * 0.2} T${x + r} ${y - r * 0.4} M${x - r * 0.8} ${y - r * 0.4} A${r * 0.9} ${r * 0.9} 0 1 0 ${x + r * 0.5} ${y - r * 0.9}" stroke="${c}" stroke-width="${r * 0.28}" fill="none" stroke-linecap="round"/>`;
    if (k === 'r') return `<path d="M${x} ${y - r} L${x + r * 0.28} ${y - r * 0.28} L${x + r} ${y} L${x + r * 0.28} ${y + r * 0.28} L${x} ${y + r} L${x - r * 0.28} ${y + r * 0.28} L${x - r} ${y} L${x - r * 0.28} ${y - r * 0.28}Z" fill="${c}"/>`;
    return `<path d="M${x} ${y + r} Q${x - r * 1.1} ${y} ${x} ${y - r} Q${x + r * 1.1} ${y} ${x} ${y + r}Z" fill="${c}"/><path d="M${x} ${y + r} L${x} ${y - r * 0.7}" stroke="${shade(HOUSES.h.c1)}" stroke-width="2"/>`;
  }
  function crest(k, cls = 'crest') {
    const H = HOUSES[k] || HOUSES.g;
    return `<svg viewBox="0 0 100 120" class="${cls}" aria-hidden="true"><g filter="url(#wcs)"><path d="M10 10 L90 10 L90 60 Q90 100 50 114 Q10 100 10 60Z" fill="${H.c1}"/><path d="M10 10 L90 10 L90 24 L10 24Z" fill="${H.c2}" opacity=".9"/>${crestMark(k, 50, 64, 22, H.c2)}<path d="M10 10 L90 10 L90 60 Q90 100 50 114 Q10 100 10 60Z" fill="none" stroke="${H.c2}" stroke-width="4"/></g></svg>`;
  }

  // ---------- common rooms ----------
  function stars(x, y, w, h, n, seed, cls = 'twinkle') {
    const r = rng(seed); let s = '';
    for (let i = 0; i < n; i++) { const sx = x + r() * w, sy = y + r() * h, sz = 0.8 + r() * 1.8; s += `<circle class="${cls}" style="animation-delay:${(r() * 4).toFixed(1)}s" cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="${sz.toFixed(1)}" fill="#fff6d8"/>`; }
    return s;
  }
  function fireplace(H, green) {
    const f1 = green ? '#3fae7a' : '#e2582a', f2 = green ? '#8fe0b0' : '#f2a33a', f3 = green ? '#d8ffe8' : '#fbdc6a';
    return `<g data-fx="fire" class="fxable"><path d="M24 442 L24 300 Q24 284 40 284 L176 284 Q192 284 192 300 L192 442Z" fill="#8f857c"/><g opacity=".35" fill="#6b625a">${[[40, 300], [96, 306], [150, 298], [34, 360], [170, 352], [36, 410], [168, 414]].map(([x, y]) => `<rect x="${x}" y="${y}" width="22" height="12" rx="3"/>`).join('')}</g><path d="M14 296 L202 296 L206 280 L10 280Z" fill="#6b5e52"/><path d="M52 442 L52 346 Q52 322 108 322 Q164 322 164 346 L164 442Z" fill="#1c120e"/><g class="flames"><path d="M66 442 C58 410 80 396 82 372 C96 392 100 364 110 344 C120 370 140 382 138 356 C158 388 160 420 150 442Z" fill="${f1}" opacity=".9"/><path d="M84 442 C80 420 96 408 100 388 C110 404 116 384 122 372 C130 396 144 412 136 442Z" fill="${f2}"/><path d="M100 442 C98 428 106 418 110 408 C116 420 124 430 120 442Z" fill="${f3}"/></g><g class="sparks">${[0, 1, 2, 3, 4].map(i => `<circle cx="${92 + i * 8}" cy="380" r="2" fill="${f3}"/>`).join('')}</g><rect x="56" y="436" width="104" height="8" rx="3" fill="#3a2418"/></g>`;
  }
  function scene(house, o = {}) {
    const H = HOUSES[house] || HOUSES.g, k = H.key, dec = o.decor || [];
    let s = `<svg viewBox="0 0 400 600" class="scene"><g filter="url(#wc)">`;
    s += `<rect width="400" height="440" fill="${H.wall[0]}"/>` + washes(0, 0, 400, 440, H.wall, k.charCodeAt(0) * 7, 9, 0.5);
    s += `<rect y="430" width="400" height="170" fill="${H.floor}"/>` + washes(0, 430, 400, 170, [H.floor, '#000', shade(H.floor)], 99, 5, 0.3);
    s += `<g opacity=".25" stroke="#000" stroke-width="1.5">${[470, 510, 555].map(y => `<path d="M0 ${y} Q200 ${y - 6} 400 ${y}"/>`).join('')}</g>`;
    s += `</g>`;
    // house features
    if (k === 'g') {
      s += `<g data-fx="stars" class="fxable"><path d="M160 236 L160 110 Q160 54 210 54 Q260 54 260 110 L260 236Z" fill="#c9a46a"/><path d="M170 228 L170 112 Q170 66 210 66 Q250 66 250 112 L250 228Z" fill="#1c2852"/>${stars(172, 70, 76, 150, 18, 4)}<circle cx="232" cy="96" r="11" fill="#f6e7b8"/><path d="M210 66 L210 228 M170 150 L250 150" stroke="#c9a46a" stroke-width="3"/></g>`;
      s += `<path d="M146 44 Q154 140 150 250 L168 250 Q164 140 170 50Z M274 44 Q266 140 270 250 L252 250 Q256 140 250 50Z" fill="#a8231c"/><path d="M140 42 L280 42" stroke="#d9a441" stroke-width="5"/>`;
      s += fireplace(H);
    } else if (k === 's') {
      s += `<g data-fx="fish" class="fxable"><circle cx="210" cy="140" r="78" fill="#4d5a55"/><circle cx="210" cy="140" r="68" fill="#1b4d4a"/>${washes(150, 80, 120, 120, ['#2f7d74', '#5fb3a0', '#123a36'], 21, 6, 0.5)}<g class="fish"><path d="M170 130 q12 -8 24 0 q-12 8 -24 0Z M194 130 l8 -6 0 12Z" fill="#cfe9df"/></g><g class="fish f2"><path d="M220 168 q9 -6 18 0 q-9 6 -18 0Z M238 168 l6 -5 0 10Z" fill="#b9c4c9"/></g><path d="M162 200 Q170 170 166 150 M246 206 Q240 176 250 156" stroke="#2c6a40" stroke-width="4" fill="none"/><path d="M210 72 L210 208 M142 140 L278 140" stroke="#4d5a55" stroke-width="5"/></g>`;
      s += `<g data-fx="swing" class="fxable"><line x1="300" y1="0" x2="300" y2="40" stroke="#9aa5a8" stroke-width="2"/><path d="M288 40 L312 40 L316 70 L284 70Z" fill="#9aa5a8"/><rect x="290" y="44" width="20" height="22" fill="#8fe0b0" opacity=".7"/></g>`;
      s += fireplace(H, true);
    } else if (k === 'r') {
      s += `<g data-fx="stars" class="fxable"><path d="M0 0 L400 0 L400 40 Q200 -10 0 40Z" fill="#14204a"/><path d="M0 40 Q200 -10 400 40 L400 60 Q200 10 0 60Z" fill="#b07a43" opacity=".7"/>${stars(10, 2, 380, 34, 30, 9)}</g>`;
      s += `<g data-fx="stars" class="fxable"><path d="M150 260 L150 120 Q150 70 210 70 Q270 70 270 120 L270 260Z" fill="#b07a43"/><path d="M160 252 L160 122 Q160 80 210 80 Q260 80 260 122 L260 252Z" fill="#101a3c"/>${stars(162, 84, 96, 100, 16, 17)}<path d="M160 252 L190 196 L214 220 L236 186 L260 214 L260 252Z" fill="#7f8fb8"/><path d="M186 204 L190 196 L196 206Z M232 192 L236 186 L241 194Z" fill="#fff"/><path d="M210 80 L210 252" stroke="#b07a43" stroke-width="3"/></g>`;
      s += fireplace(H);
    } else {
      s += `<g data-fx="wiggle" class="fxable"><circle cx="210" cy="120" r="62" fill="#7a4a1f"/><circle cx="210" cy="120" r="52" fill="#a8d6ef"/><path d="M158 140 Q210 110 262 140 L262 172 L158 172Z" fill="#6fae4a"/><g fill="#f2d24a">${[[180, 140], [200, 134], [226, 138], [244, 146]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4"/>`).join('')}</g><path d="M210 68 L210 172 M158 120 L262 120" stroke="#7a4a1f" stroke-width="5"/></g>`;
      s += [[90, 'a'], [320, 'b']].map(([x, c]) => `<g data-fx="wiggle" class="fxable plant-${c}"><line x1="${x}" y1="0" x2="${x}" y2="40" stroke="#5a3a22" stroke-width="2"/><path d="M${x - 16} 40 L${x + 16} 40 L${x + 12} 62 L${x - 12} 62Z" fill="#c77a3a"/>${[-30, -10, 10, 30].map((d, i) => `<path d="M${x + d / 3} 58 Q${x + d} ${80 + i * 8} ${x + d * 0.8} ${110 + i * 10}" stroke="#4f8a3a" stroke-width="4" fill="none"/>`).join('')}</g>`).join('');
      s += fireplace(H);
    }
    // built-in floating candles
    s += `<g class="candles">${[[40, 70], [190, 34], [360, 80]].map(([x, y], i) => candle(x, y, i)).join('')}</g>`;
    // decor (back to front)
    for (const d of ['portrait', 'banner', 'lantern', 'bookshelf', 'candles', 'rug', 'armchair', 'plant']) if (dec.includes(d)) s += decorPiece(d, H);
    // notice board
    s += `<g data-act="quests" class="tapme"><rect x="272" y="232" width="100" height="84" rx="4" fill="#6b4a2b"/><rect x="278" y="238" width="88" height="72" fill="#c99a62"/><rect x="284" y="244" width="34" height="28" fill="#f3e6c8" transform="rotate(-4 301 258)"/><rect x="324" y="246" width="34" height="24" fill="#f3e6c8" transform="rotate(5 341 258)"/><rect x="292" y="278" width="40" height="26" fill="#f3e6c8" transform="rotate(3 312 291)"/><circle cx="301" cy="246" r="2.5" fill="#c23a2c"/><circle cx="341" cy="248" r="2.5" fill="#1f3a7a"/><circle cx="312" cy="280" r="2.5" fill="#d9a022"/>${o.dueCount ? `<circle cx="368" cy="236" r="13" fill="#c23a2c"/><text x="368" y="241" text-anchor="middle" font-size="14" font-family="Verdana,serif" fill="#fff">${o.dueCount}</text>` : ''}</g>`;
    // pet
    if (o.pet) s += `<g data-fx="hop" class="fxable petg" transform="translate(112 432)"><ellipse cx="40" cy="70" rx="40" ry="10" fill="${H.c1}"/><svg width="80" height="80" viewBox="0 0 100 100">${pet(o.pet.kind, o.petMood).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</svg></g>`;
    else if (!o.parent) s += `<g data-act="alley" class="tapme" transform="translate(110 470)"><ellipse cx="40" cy="30" rx="38" ry="14" fill="#8a5a2a"/><ellipse cx="40" cy="26" rx="30" ry="9" fill="#5a3a1a"/><rect x="18" y="-30" width="46" height="24" rx="3" fill="#f3e6c8"/><text x="41" y="-14" text-anchor="middle" font-size="11" font-family="Verdana,serif" fill="#5a3a1a">Pet here</text><line x1="41" y1="-6" x2="41" y2="18" stroke="#6b4a2b" stroke-width="2"/></g>`;
    // avatar
    if (o.avatar) s += `<g data-fx="spin" class="fxable me" transform="translate(196 340)"><svg width="160" height="200" viewBox="0 0 200 250">${o.avatar.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</svg></g>`;
    s += `<g class="sparkle-layer"></g></svg>`;
    return s;
  }

  // ---------- small art ----------
  const SYMBOLS = {
    owl: '<ellipse cx="24" cy="28" rx="13" ry="15" fill="#8a5a34"/><circle cx="19" cy="24" r="5" fill="#fff6e0"/><circle cx="29" cy="24" r="5" fill="#fff6e0"/><circle cx="19" cy="24" r="2.4"/><circle cx="29" cy="24" r="2.4"/><path d="M22 29 L24 33 L26 29Z" fill="#e0a33a"/><path d="M13 16 L11 8 L19 14Z M35 16 L37 8 L29 14Z" fill="#8a5a34"/>',
    wand: '<path d="M10 40 L36 12" stroke="#6b4a2b" stroke-width="5" stroke-linecap="round"/><path d="M36 6 l2 5 5 1 -5 2 -2 5 -2-5 -5-2 5-1Z" fill="#f2c94a"/>',
    star: '<path d="M24 6 L29 19 L43 19 L32 28 L36 42 L24 33 L12 42 L16 28 L5 19 L19 19Z" fill="#f2c94a"/>',
    broom: '<path d="M8 8 L30 30" stroke="#8a5a34" stroke-width="4" stroke-linecap="round"/><path d="M28 26 L44 34 L36 44 L26 30Z" fill="#d9a54f"/><path d="M30 30 L40 40 M33 28 L42 36" stroke="#a8692f" stroke-width="1.5"/>',
    moon: '<path d="M30 6 A18 18 0 1 0 42 34 A14 14 0 1 1 30 6Z" fill="#e9dfa8"/>',
    key: '<circle cx="15" cy="16" r="8" fill="none" stroke="#d9a441" stroke-width="4"/><path d="M21 22 L40 41 M33 34 L38 29 M37 38 L41 34" stroke="#d9a441" stroke-width="4" stroke-linecap="round"/>',
    cauldron: '<path d="M8 20 L40 20 Q42 40 24 42 Q6 40 8 20Z" fill="#2c2c34"/><ellipse cx="24" cy="20" rx="17" ry="5" fill="#4fbf6a"/><circle cx="18" cy="12" r="3" fill="#4fbf6a"/><circle cx="28" cy="8" r="2.4" fill="#4fbf6a"/>',
    feather: '<path d="M40 6 Q14 10 10 40 Q30 34 40 6Z" fill="#e9eef5"/><path d="M40 6 L8 42" stroke="#8a8f99" stroke-width="2"/>',
    book: '<path d="M6 12 L24 16 L42 12 L42 38 L24 42 L6 38Z" fill="#8e1f1a"/><path d="M24 16 L24 42" stroke="#d9a441" stroke-width="2"/><path d="M10 16 L22 19 M10 22 L22 25 M26 19 L38 16 M26 25 L38 22" stroke="#f3e6c8" stroke-width="1.5"/>',
  };
  const sym = (k, cls = 'sym') => `<svg viewBox="0 0 48 48" class="${cls}" aria-hidden="true">${SYMBOLS[k] || ''}</svg>`;
  const coin = (cls = 'coin') => `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#e3ad3e"/><circle cx="12" cy="12" r="7.5" fill="none" stroke="#b8862f" stroke-width="1.6"/><text x="12" y="16" text-anchor="middle" font-size="10" font-family="Verdana,serif" font-weight="700" fill="#8a5a1a">G</text></svg>`;
  const ptsIcon = (cls = 'coin') => `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true"><path d="M12 2 L14.6 9 L22 9.4 L16.2 14 L18.2 21.4 L12 17.2 L5.8 21.4 L7.8 14 L2 9.4 L9.4 9Z" fill="#9fd3ff"/></svg>`;

  function castle() {
    let s = `<svg viewBox="0 0 400 300" class="castle" preserveAspectRatio="xMidYMid slice"><g filter="url(#wc)"><rect width="400" height="300" fill="#1a1838"/>${washes(0, 0, 400, 200, ['#2a2758', '#3b2f6a', '#6a3f6a', '#1a1838'], 3, 8, 0.6)}</g>${stars(0, 0, 400, 140, 50, 77)}<circle cx="320" cy="56" r="20" fill="#f6e7b8" opacity=".9"/><g filter="url(#wcs)" fill="#14122a">`;
    s += `<path d="M60 220 L60 150 L70 130 L80 150 L80 180 L110 180 L110 120 L122 90 L134 120 L134 170 L160 170 L160 100 L176 60 L192 100 L192 160 L214 160 L214 120 L226 96 L238 120 L238 170 L262 170 L262 140 L272 122 L282 140 L282 190 L320 190 L330 172 L340 190 L340 230 Z"/>`;
    s += `<path d="M0 230 Q80 200 160 214 Q240 226 300 210 Q360 200 400 214 L400 300 L0 300Z"/></g><g fill="#ffd56a">`;
    for (const [x, y] of [[66, 160], [116, 132], [126, 150], [168, 110], [182, 130], [176, 150], [222, 130], [230, 150], [270, 150], [290, 200], [330, 200], [96, 190], [140, 190], [200, 180], [248, 186]]) s += `<rect x="${x}" y="${y}" width="3.4" height="6" rx="1.4" class="twinkle" style="animation-delay:${(x % 7) * 0.4}s"/>`;
    s += `</g><g filter="url(#wc)">${washes(0, 236, 400, 64, ['#1c2a52', '#2a3f6a', '#0f1630'], 41, 6, 0.7)}</g><g fill="#ffd56a">${[[90, 262], [150, 272], [230, 266]].map(([x, y]) => `<path d="M${x - 12} ${y} L${x + 12} ${y} L${x + 8} ${y + 6} L${x - 8} ${y + 6}Z" fill="#3a2a1f"/><circle cx="${x}" cy="${y - 6}" r="3"/><circle cx="${x}" cy="${y - 6}" r="9" opacity=".25"/>`).join('')}</g></svg>`;
    return s;
  }
  function hat() {
    return `<svg viewBox="0 0 200 180" class="hat" aria-hidden="true"><g filter="url(#wc)"><path d="M20 150 Q100 120 180 150 Q100 176 20 150Z" fill="#5a4636"/><path d="M50 148 Q60 80 96 40 Q104 10 128 14 Q112 30 118 60 Q140 110 150 146 Q100 132 50 148Z" fill="#6e5643"/><path d="M60 120 Q100 104 142 120" stroke="#4a3828" stroke-width="5" fill="none"/><path d="M80 108 Q96 112 112 104" stroke="#2a2018" stroke-width="4" fill="none" class="hatmouth"/><path d="M78 88 Q88 84 94 90 M106 88 Q114 82 122 88" stroke="#2a2018" stroke-width="3" fill="none"/><path d="M70 136 l10 -6 M130 134 l-8 -8" stroke="#8a7058" stroke-width="2"/></g></svg>`;
  }
  function header(kind) {
    if (kind === 'alley') {
      let s = `<svg viewBox="0 0 400 160" class="hdr" preserveAspectRatio="xMidYMid slice"><g filter="url(#wc)"><rect width="400" height="160" fill="#3a3050"/>${washes(0, 0, 400, 80, ['#6a5a8a', '#3a3050', '#8a6a7a'], 5, 6, 0.6)}`;
      const cols = ['#8e1f1a', '#1f5a45', '#6a4a8a', '#b5653a', '#1f3a7a', '#7a5a2a'];
      cols.forEach((c, i) => { const x = i * 68 - 6, h = 90 + (i % 3) * 18; s += `<path d="M${x} 160 L${x} ${160 - h} L${x + 34} ${150 - h} L${x + 70} ${160 - h} L${x + 70} 160Z" fill="${c}"/><rect x="${x + 16}" y="${170 - h + 20}" width="36" height="28" fill="#ffd56a" opacity=".75"/><rect x="${x + 22}" y="${170 - h + 56}" width="24" height="${h - 66}" fill="#2a1a12"/>`; });
      s += `</g>${stars(0, 0, 400, 40, 20, 8)}<g fill="#fff" opacity=".7">${[[40, 30], [120, 60], [200, 20], [280, 50], [360, 34], [80, 90], [320, 100]].map(([x, y]) => `<circle class="snow" cx="${x}" cy="${y}" r="2"/>`).join('')}</g></svg>`;
      return s;
    }
    if (kind === 'bank') {
      let s = `<svg viewBox="0 0 400 160" class="hdr" preserveAspectRatio="xMidYMid slice"><g filter="url(#wc)"><rect width="400" height="160" fill="#e9e1cf"/>${washes(0, 0, 400, 160, ['#d8ccb0', '#f4eee0', '#c9b98f'], 11, 7, 0.5)}`;
      for (let i = 0; i < 6; i++) s += `<rect x="${20 + i * 70}" y="20" width="18" height="120" fill="#f6f1e4"/><rect x="${16 + i * 70}" y="14" width="26" height="8" fill="#c9b98f"/>`;
      s += `<rect x="0" y="120" width="400" height="40" fill="#6b4a2b"/><rect x="0" y="116" width="400" height="6" fill="#d9a441"/></g><g>${[[180, 100], [200, 96], [220, 102], [190, 108], [210, 110]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#e3ad3e" stroke="#b8862f" stroke-width="2"/>`).join('')}</g><g>${[[120, 40], [280, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="16" fill="#ffd56a" opacity=".3"/><circle cx="${x}" cy="${y}" r="6" fill="#fff4c2"/>`).join('')}</g></svg>`;
      return s;
    }
    if (kind === 'office') {
      return `<svg viewBox="0 0 400 140" class="hdr" preserveAspectRatio="xMidYMid slice"><g filter="url(#wc)"><rect width="400" height="140" fill="#2a1e2e"/>${washes(0, 0, 400, 140, ['#4a2e4a', '#2a1e2e', '#6a4a3a'], 13, 7, 0.6)}<rect x="0" y="100" width="400" height="40" fill="#4a2e1c"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `<rect x="${10 + i * 14}" y="${40 + (i % 3) * 4}" width="10" height="${56 - (i % 3) * 4}" fill="${['#8e1f1a', '#1f5a45', '#1f3a7a', '#d9a022', '#6a4a8a'][i % 5]}"/>`).join('')}<rect x="250" y="20" width="80" height="80" rx="40" fill="#101a3c"/></g>${stars(258, 28, 64, 60, 10, 33)}<path d="M200 96 L200 70 Q200 64 206 64 L226 64" stroke="#b8862f" stroke-width="4" fill="none"/><circle cx="350" cy="80" r="10" fill="#ffd56a" opacity=".4"/></svg>`;
    }
    return '';
  }


  // ---------- painted common rooms ----------
  // All positions are % of the painting. hot = where the chores open.
  const ROOMS = {
    g: { img: 'img/room-g.webp', ar: '1000/1429', hot: [1, 34, 20, 25], hotLabel: 'Notice board', hint: 'notice board', fire: [81, 42, 19, 17], av: [36, 60, 28], pet: [64, 82, 15], rugTop: 84 },
    h: { img: 'img/room-h.webp', ar: '1000/1094', hot: [70, 46, 13, 14], hotLabel: 'Notice board', hint: 'notice board', fire: [87, 51, 12, 19], av: [60, 65, 22], pet: [46, 83, 12], rugTop: 84 },
    r: { img: 'img/room-r.webp', ar: '1000/1094', hot: [35, 27, 15, 43], hotLabel: 'Ask the statue', hint: 'statue', fire: [86, 52, 13, 20], av: [54, 52, 23], pet: [72, 80, 12], rugTop: 80 },
    s: { img: 'img/room-s.webp', ar: '1000/1094', hot: [36, 65, 19, 11], hotLabel: 'Your notices', hint: 'stack of papers on the table', fire: [79, 52, 17, 22], av: [60, 57, 23], pet: [47, 84, 12], rugTop: 85 },
  };
  const DSLOT = { candles: [6, 1, 88], lantern: [4, 0, 7], banner: [89, 6, 9], portrait: [22, 10, 11], bookshelf: [1, 52, 15], armchair: [1, 75, 21], plant: [86, 79, 12] };
  const inner = svg => svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  function roomScene(house, o = {}) {
    const R = ROOMS[house] || ROOMS.g, H = HOUSES[house] || HOUSES.g, dec = o.decor || [];
    const box = (b) => `left:${b[0]}%;top:${b[1]}%;width:${b[2]}%;${b[3] != null ? `height:${b[3]}%;` : ''}`;
    let s = `<div class="room" data-fx="spark" style="aspect-ratio:${R.ar}"><img src="${R.img}" alt="${H.name} common room" class="roomimg">`;
    s += `<div class="fireglow" style="${box(R.fire)}"></div><button class="firehot" data-fx="fire" style="${box(R.fire)}" aria-label="Fireplace"></button>`;
    for (const d of ['candles', 'lantern', 'banner', 'portrait', 'bookshelf', 'armchair', 'plant']) if (dec.includes(d)) {
      const vb = { banner: '280 40 70 140', candles: '50 0 330 70', plant: '340 460 60 110', armchair: '0 440 125 115', lantern: '95 0 50 110', bookshelf: '290 325 108 122', portrait: '30 70 90 110' }[d];
      s += `<div class="deco ${d}" data-fx="${d === 'portrait' ? 'wave' : d === 'plant' ? 'wiggle' : d === 'lantern' ? 'swing' : 'spark'}" style="${box(DSLOT[d])}"><svg viewBox="${vb}" filter="url(#wcs)">${decorPiece(d, H)}</svg></div>`;
    }
    if (dec.includes('rug')) s += `<div class="deco rug" style="left:${R.av[0] - 8}%;top:${R.rugTop}%;width:${R.av[2] + 16}%"><svg viewBox="70 496 270 80">${decorPiece('rug', H)}</svg></div>`;
    s += `<button class="hot" data-act="quests" style="${box(R.hot)}" aria-label="${o.parent ? 'Open the Professor\'s Office' : 'Open your chores'}"><span class="hotring"></span><span class="hottag">${o.parent ? 'Office' : R.hotLabel}</span>${o.dueCount ? `<span class="hotbadge">${o.dueCount}</span>` : ''}</button>`;
    if (o.pet) s += `<div class="petspot" data-fx="hop" style="${box(R.pet)}">${pet(o.pet.kind, o.petMood)}</div>`;
    else if (!o.parent) s += `<button class="petsign" data-act="alley" style="left:${R.pet[0]}%;top:${R.pet[1] + 4}%">Your pet will live here. Visit Diagon Alley!</button>`;
    if (o.avatar) s += `<div class="mespot" data-fx="spin" style="${box(R.av)}">${o.avatar}</div>`;
    return s + `</div>`;
  }
  const SEASON = m => (m === 11 || m < 2) ? 'winter' : m < 5 ? 'spring' : m < 8 ? 'summer' : 'autumn';

  window.Art = { HOUSES, SKIN, HAIR_C, EYES, HAIRS, HAIR_L, ACCS, ACCESSORIES, PETS, DECOR, OUTFITS, SYMBOLS, avatar, pet, scene, roomScene, ROOMS, SEASON, crest, sym, coin, ptsIcon, castle, hat, header, decorPiece };
})();
