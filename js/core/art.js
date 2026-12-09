/**
 * Splice™ v20.1 — Warm Front Porch SVG Iconography, 7-Deck Line Art & Botanical Ornaments
 * Tier 1 Core Module (zero external imports, zero innerHTML, zero inline styles).
 * All linework inherits currentColor so Warm Daylight, Warm Evening, and High Contrast adapt automatically.
 */

const SVG_NS = 'http://www.w3.org/2000/svg';

function svgEl(tag, attrs = {}, children = []) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    node.setAttribute(k, String(v));
  }
  for (const child of children) {
    if (child) node.appendChild(child);
  }
  return node;
}

const UI_ICON_PATHS = {
  home: [
    ['path', { d: 'M3 10.5L12 3l9 7.5' }],
    ['path', { d: 'M5.5 9.5V20h13V9.5' }],
    ['path', { d: 'M9.5 20v-6h5v6' }]
  ],
  hands: [
    ['path', { d: 'M11 12.5l-2.5 2.5a2.1 2.1 0 0 1-3-3l3.2-3.2a3 3 0 0 1 4.2 0l.6.6' }],
    ['path', { d: 'M13 11.5l2.5-2.5a2.1 2.1 0 0 1 3 3l-4.2 4.2a3 3 0 0 1-4.2 0' }],
    ['path', { d: 'M4 15l3 3' }],
    ['path', { d: 'M20 9l-3-3' }]
  ],
  table: [
    ['path', { d: 'M3 10h18' }],
    ['path', { d: 'M5 10v8' }],
    ['path', { d: 'M19 10v8' }],
    ['path', { d: 'M8 10V7a4 4 0 0 1 8 0v3' }]
  ],
  heart: [
    ['path', { d: 'M12 20.2s-7.5-4.7-9-9.1C1.8 7.5 4.3 4.5 7.5 4.5c1.9 0 3.5 1 4.5 2.5 1-1.5 2.6-2.5 4.5-2.5 3.2 0 5.7 3 4.5 6.6-1.5 4.4-9 9.1-9 9.1z' }]
  ],
  prayer: [
    ['path', { d: 'M12 4v14' }],
    ['path', { d: 'M12 6c-2.2 2.2-4 5.2-4 8.5V19h8v-4.5c0-3.3-1.8-6.3-4-8.5z' }],
    ['path', { d: 'M6 19h12' }]
  ],
  pastor: [
    ['path', { d: 'M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7A2.5 2.5 0 0 1 17.5 16H11l-4.5 4v-4H6.5A2.5 2.5 0 0 1 4 13.5v-7z' }],
    ['path', { d: 'M12 7.5v5' }],
    ['path', { d: 'M9.5 10h5' }]
  ],
  crisis: [
    ['path', { d: 'M12 3l8 4v5c0 4.6-3.4 8.1-8 9-4.6-.9-8-4.4-8-9V7l8-4z' }],
    ['path', { d: 'M12 8.5v4.5' }],
    ['circle', { cx: 12, cy: 15.8, r: 0.7 }]
  ],
  search: [
    ['circle', { cx: 10.5, cy: 10.5, r: 6.5 }],
    ['path', { d: 'M15.5 15.5L20 20' }]
  ],
  calendar: [
    ['rect', { x: 3.5, y: 5, width: 17, height: 15.5, rx: 2.5 }],
    ['path', { d: 'M3.5 10h17' }],
    ['path', { d: 'M8 3.2v3.6' }],
    ['path', { d: 'M16 3.2v3.6' }]
  ],
  shield: [
    ['path', { d: 'M12 3l7.5 3.2v5.3c0 4.5-3.2 8-7.5 9.5-4.3-1.5-7.5-5-7.5-9.5V6.2L12 3z' }],
    ['path', { d: 'M9 12.2l2 2 4.2-4.4' }]
  ],
  check: [
    ['path', { d: 'M5 12.5l4.5 4.5L19 7.5' }]
  ],
  share: [
    ['path', { d: 'M12 15V4' }],
    ['path', { d: 'M8 8l4-4 4 4' }],
    ['path', { d: 'M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5' }]
  ],
  sun: [
    ['circle', { cx: 12, cy: 12, r: 4 }],
    ['path', { d: 'M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6' }]
  ],
  moon: [
    ['path', { d: 'M19.5 14.2A7.8 7.8 0 0 1 9.8 4.5a7.8 7.8 0 1 0 9.7 9.7z' }]
  ],
  contrast: [
    ['circle', { cx: 12, cy: 12, r: 8.5 }],
    ['path', { d: 'M12 3.5v17a8.5 8.5 0 0 0 0-17z', fill: 'currentColor' }]
  ],
  print: [
    ['path', { d: 'M6.5 9V4.5h11V9' }],
    ['rect', { x: 4, y: 9, width: 16, height: 7.5, rx: 2 }],
    ['rect', { x: 7, y: 13.5, width: 10, height: 6, rx: 1 }]
  ],
  lock: [
    ['rect', { x: 5, y: 10.5, width: 14, height: 9.5, rx: 2 }],
    ['path', { d: 'M8 10.5V7.8a4 4 0 0 1 8 0v2.7' }]
  ],
  map: [
    ['path', { d: 'M3.5 6.2l5.5-2 6 2.2 5.5-2v13.4l-5.5 2-6-2.2-5.5 2V6.2z' }],
    ['path', { d: 'M9 4.2v13.4' }],
    ['path', { d: 'M15 6.4v13.4' }]
  ],
  settings: [
    ['circle', { cx: 12, cy: 12, r: 3.2 }],
    ['path', { d: 'M12 3v2.4M12 18.6V21M3 12h2.4M18.6 12H21M5.6 5.6l1.7 1.7M16.7 16.7l1.7 1.7M18.4 5.6l-1.7 1.7M7.3 16.7l-1.7 1.7' }]
  ],
  book: [
    ['path', { d: 'M4 5.5A2.5 2.5 0 0 1 6.5 3H12v16H6.5A2.5 2.5 0 0 0 4 21V5.5z' }],
    ['path', { d: 'M20 5.5A2.5 2.5 0 0 0 17.5 3H12v16h5.5A2.5 2.5 0 0 1 20 21V5.5z' }]
  ],
  bell: [
    ['path', { d: 'M6 15.5V11a6 6 0 1 1 12 0v4.5l1.5 2H4.5l1.5-2z' }],
    ['path', { d: 'M9.8 19.5a2.4 2.4 0 0 0 4.4 0' }]
  ],
  undo: [
    ['path', { d: 'M6.5 9.5H15a4.5 4.5 0 1 1 0 9h-2.5' }],
    ['path', { d: 'M9.5 6.5l-3 3 3 3' }]
  ],
  // 7-Deck Custom Line-Art Icons & Warm Everyday Controls
  rhythm: [
    ['circle', { cx: 12, cy: 12.5, r: 7.5 }],
    ['path', { d: 'M12 8.5v4.2l2.8 1.8' }],
    ['path', { d: 'M9 3h6' }]
  ],
  wrench: [
    ['path', { d: 'M14.7 6.3a4.5 4.5 0 0 0-5.8 5.8L4.3 16.7a1.8 1.8 0 0 0 2.6 2.6l4.6-4.6a4.5 4.5 0 0 0 5.8-5.8l-2.4 2.4-2-2 1.8-3z' }]
  ],
  shed: [
    ['rect', { x: 3.5, y: 8.5, width: 17, height: 11, rx: 2 }],
    ['path', { d: 'M8.5 8.5V6a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v2.5' }],
    ['path', { d: 'M3.5 13h17' }]
  ],
  lantern: [
    ['path', { d: 'M9 5h6l1.5 3h-9L9 5z' }],
    ['rect', { x: 7.5, y: 8, width: 9, height: 10, rx: 2 }],
    ['path', { d: 'M12 3v2M7 18h10M12 11.2c1.2 1.4 1.2 3 0 4.3-1.2-1.3-1.2-2.9 0-4.3z' }]
  ],
  globe: [
    ['circle', { cx: 12, cy: 12, r: 8.5 }],
    ['path', { d: 'M3.6 12h16.8' }],
    ['path', { d: 'M12 3.5c2.4 2.3 3.7 5.3 3.7 8.5s-1.3 6.2-3.7 8.5c-2.4-2.3-3.7-5.3-3.7-8.5s1.3-6.2 3.7-8.5z' }]
  ],
  compass: [
    ['circle', { cx: 12, cy: 12, r: 8.5 }],
    ['path', { d: 'M15.8 8.2l-2.3 5.3-5.3 2.3 2.3-5.3 5.3-2.3z' }]
  ],
  mic: [
    ['rect', { x: 9, y: 3.5, width: 6, height: 10.5, rx: 3 }],
    ['path', { d: 'M5.5 11.5a6.5 6.5 0 0 0 13 0' }],
    ['path', { d: 'M12 18v3M8.5 21h7' }]
  ],
  plus: [
    ['path', { d: 'M12 5v14M5 12h14' }]
  ],
  spark: [
    ['path', { d: 'M12 3.5l2.1 5.4 5.4 2.1-5.4 2.1-2.1 5.4-2.1-5.4-5.4-2.1 5.4-2.1L12 3.5z' }]
  ]
};

const DECK_ICON_MAP = {
  rhythm: 'rhythm',
  skills: 'wrench',
  shed: 'shed',
  business: 'lantern',
  languages: 'globe',
  heart: 'table',
  roads: 'compass'
};

export function uiIcon(name, { size = 20, className = '', label = '' } = {}) {
  const shapes = UI_ICON_PATHS[name] || UI_ICON_PATHS.heart;
  const attrs = {
    viewBox: '0 0 24 24',
    width: size,
    height: size,
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': '1.75',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    class: ['ui-icon', className].filter(Boolean).join(' ')
  };
  if (label) {
    attrs.role = 'img';
    attrs['aria-label'] = label;
  } else {
    attrs['aria-hidden'] = 'true';
  }
  return svgEl('svg', attrs, shapes.map(([tag, pAttrs]) => svgEl(tag, pAttrs)));
}

export function deckIcon(deckId, opts = {}) {
  const mapped = DECK_ICON_MAP[deckId] || 'heart';
  return uiIcon(mapped, opts);
}

const SPOT_ART_DEFS = {
  'mug-book': {
    wash: [['ellipse', { cx: 48, cy: 42, rx: 28, ry: 18, class: 'art-wash' }]],
    ink: [
      ['path', { d: 'M14 54c8-3 18-3 26 0 8-3 18-3 26 0' }],
      ['path', { d: 'M14 54V36c8-3 18-3 26 0v18' }],
      ['path', { d: 'M66 54V36c-8-3-18-3-26 0' }],
      ['rect', { x: 31, y: 20, width: 18, height: 15, rx: 3 }],
      ['path', { d: 'M49 23h3.5a3 3 0 0 1 0 6H49' }],
      ['path', { d: 'M37 15c0-2 2-2.5 2-4.5' }],
      ['path', { d: 'M43 16c0-2 2-2.5 2-4.5' }]
    ]
  },
  'shared-table': {
    wash: [
      ['circle', { cx: 34, cy: 36, r: 19, class: 'art-wash' }],
      ['ellipse', { cx: 53, cy: 45, rx: 14, ry: 10, class: 'art-wash-alt' }]
    ],
    ink: [
      ['path', { d: 'M18 38h44' }],
      ['path', { d: 'M24 38v18M56 38v18' }],
      ['path', { d: 'M14 30v26M14 44h6' }],
      ['path', { d: 'M66 30v26M60 44h6' }],
      ['path', { d: 'M32 38a8 8 0 0 1 16 0' }],
      ['path', { d: 'M40 24v4M35 26l2 2M45 26l-2 2' }]
    ]
  },
  'porch-lantern': {
    wash: [['circle', { cx: 40, cy: 38, r: 21, class: 'art-wash-alt' }]],
    ink: [
      ['path', { d: 'M40 12v6' }],
      ['path', { d: 'M30 22h20l-2-4H32l-2 4z' }],
      ['rect', { x: 30, y: 22, width: 20, height: 24, rx: 3 }],
      ['path', { d: 'M28 46h24' }],
      ['path', { d: 'M40 29c2.2 2.4 2.2 5.4 0 7.6-2.2-2.2-2.2-5.2 0-7.6z' }],
      ['path', { d: 'M18 34h5M57 34h5M22 22l3 2M58 22l-3 2' }]
    ]
  },
  toolbox: {
    wash: [['rect', { x: 18, y: 28, width: 44, height: 26, rx: 8, class: 'art-wash' }]],
    ink: [
      ['rect', { x: 16, y: 26, width: 48, height: 28, rx: 4 }],
      ['path', { d: 'M30 26v-5a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v5' }],
      ['path', { d: 'M16 37h48' }],
      ['rect', { x: 36, y: 34, width: 8, height: 6, rx: 1.5 }]
    ]
  },
  'folded-letter': {
    wash: [['ellipse', { cx: 40, cy: 40, rx: 24, ry: 17, class: 'art-wash' }]],
    ink: [
      ['rect', { x: 16, y: 24, width: 48, height: 32, rx: 4 }],
      ['path', { d: 'M17 26l23 16 23-16' }],
      ['path', { d: 'M17 54l16-12M63 54L47 42' }]
    ]
  },
  'welcome-porch': {
    wash: [
      ['circle', { cx: 36, cy: 36, r: 22, class: 'art-wash' }],
      ['circle', { cx: 54, cy: 44, r: 14, class: 'art-wash-alt' }]
    ],
    ink: [
      ['path', { d: 'M14 34L40 16l26 18' }],
      ['path', { d: 'M21 30v26h38V30' }],
      ['path', { d: 'M34 56V40a6 6 0 0 1 12 0v16' }],
      ['path', { d: 'M12 56h56' }]
    ]
  },
  'respite-stars': {
    wash: [
      ['circle', { cx: 40, cy: 38, r: 22, class: 'art-wash' }],
      ['circle', { cx: 55, cy: 26, r: 10, class: 'art-wash-alt' }]
    ],
    ink: [
      ['path', { d: 'M46 47A13 13 0 0 1 30 26a13 13 0 1 0 16 21z' }],
      ['path', { d: 'M53 20v6M50 23h6' }],
      ['path', { d: 'M22 24v4M20 26h4' }]
    ]
  },
  'care-complete': {
    wash: [
      ['circle', { cx: 40, cy: 36, r: 22, class: 'art-wash' }],
      ['ellipse', { cx: 52, cy: 46, rx: 14, ry: 9, class: 'art-wash-alt' }]
    ],
    ink: [
      ['circle', { cx: 40, cy: 36, r: 18 }],
      ['path', { d: 'M31 36.5l6 6 12-13' }]
    ]
  },
  'good-news': {
    wash: [
      ['circle', { cx: 40, cy: 36, r: 22, class: 'art-wash-alt' }],
      ['ellipse', { cx: 40, cy: 48, rx: 24, ry: 8, class: 'art-wash' }]
    ],
    ink: [
      ['path', { d: 'M14 48h52' }],
      ['path', { d: 'M24 48a16 16 0 0 1 32 0' }],
      ['path', { d: 'M40 16v7M22 24l5 5M58 24l-5 5' }],
      ['path', { d: 'M28 56c8-3 16-3 24 0' }]
    ]
  },
  'peace-binder': {
    wash: [['rect', { x: 20, y: 16, width: 40, height: 44, rx: 6, class: 'art-wash' }]],
    ink: [
      ['rect', { x: 22, y: 14, width: 36, height: 46, rx: 4 }],
      ['path', { d: 'M29 14v46' }],
      ['path', { d: 'M35 28h16M35 36h16M35 44h11' }]
    ]
  }
};

export function spotArt(name, { variant = 'mono', className = '', label = '' } = {}) {
  const def = SPOT_ART_DEFS[name] || SPOT_ART_DEFS['porch-lantern'];
  const children = [];
  if (variant === 'two-tone' && Array.isArray(def.wash)) {
    for (const [tag, attrs] of def.wash) children.push(svgEl(tag, attrs));
  }
  const inkGroup = svgEl(
    'g',
    {
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '1.6',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      class: 'art-ink'
    },
    def.ink.map(([tag, attrs]) => svgEl(tag, attrs))
  );
  children.push(inkGroup);

  const attrs = {
    viewBox: '0 0 80 72',
    width: 80,
    height: 72,
    class: ['spot-art', `spot-art-${variant}`, className].filter(Boolean).join(' ')
  };
  if (label) {
    attrs.role = 'img';
    attrs['aria-label'] = label;
  } else {
    attrs['aria-hidden'] = 'true';
  }
  return svgEl('svg', attrs, children);
}

export function botanicalDivider({ className = '' } = {}) {
  const wrap = document.createElement('div');
  wrap.className = ['botanical-divider', className].filter(Boolean).join(' ');
  wrap.setAttribute('aria-hidden', 'true');

  const sprig = svgEl(
    'svg',
    {
      viewBox: '0 0 96 20',
      width: 96,
      height: 20,
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '1.35',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      class: 'botanical-sprig'
    },
    [
      svgEl('path', { d: 'M8 10c24 0 56 0 80 0' }),
      svgEl('path', { d: 'M48 10c-4-5-10-6-14-3 4 3 10 3 14 3z' }),
      svgEl('path', { d: 'M48 10c4-5 10-6 14-3-4 3-10 3-14 3z' }),
      svgEl('path', { d: 'M36 10c-3 4-8 5-12 3 3-2 8-3 12-3z' }),
      svgEl('path', { d: 'M60 10c3 4 8 5 12 3-3-2-8-3-12-3z' })
    ]
  );

  wrap.appendChild(sprig);
  return wrap;
}

export function lofiTourCard(kind = 'doors') {
  const card = document.createElement('div');
  card.className = `lofi-card lofi-${kind}`;
  card.setAttribute('aria-hidden', 'true');

  const topPill = document.createElement('span');
  topPill.className = 'lofi-pill';
  card.appendChild(topPill);

  const grid = document.createElement('div');
  grid.className = kind === 'doors' ? 'lofi-grid-2' : 'lofi-stack';
  const count = kind === 'doors' ? 4 : 3;
  for (let i = 0; i < count; i++) {
    const block = document.createElement('div');
    block.className = i === 0 ? 'lofi-block lofi-block-accent' : 'lofi-block';
    grid.appendChild(block);
  }
  card.appendChild(grid);
  return card;
}