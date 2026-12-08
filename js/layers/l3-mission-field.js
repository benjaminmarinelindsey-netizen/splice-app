import { mountTacticalStreetMap } from './l3-maplibre-basemap.js';
import { renderReconPanel } from './l3-recon-leads.js';
import { renderWaveAndMentorPanel } from './l3-wave-mentor.js';
import { el, clear, showToast } from '../core/dom.js';
import { state, getAreaLabel, getActiveStateCode, getConfig } from '../core/state.js';
import {
  formatPlusCode, getScheduledHubDrops, getAidPartners,
  getMemberAssetsSummary, getCommunityBridgesSummary,
  getChurchProfile3Axis, getSettingReachRings
} from '../core/bus.js';
import { openSheet } from '../core/shells.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

function svgEl(tag, attrs = {}, children = []) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v !== null && v !== undefined) node.setAttribute(k, String(v));
  }
  for (const ch of children) {
    if (typeof ch === 'string') node.appendChild(document.createTextNode(ch));
    else if (ch) node.appendChild(ch);
  }
  return node;
}

function hexPoints(cx, cy, r = 54) {
  const pts = [];
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 180) * (60 * i - 30);
    pts.push(`${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`);
  }
  return pts.join(' ');
}

function formatCoarseBand(rawBand, minThreshold = 5) {
  const str = String(rawBand || '').trim();
  if (!str) return `Under ${minThreshold} — hidden`;
  const m = str.match(/^\s*(\d+)\s*$/);
  if (!m) return str;
  const n = Number(m[1]);
  if (n < minThreshold) return `Under ${minThreshold} — hidden`;
  if (n < 10) return '5–9';
  if (n < 20) return '10–19';
  return '20+';
}

function normalizeDropsMap(dropsRaw) {
  if (!dropsRaw) return {};
  if (Array.isArray(dropsRaw)) {
    const map = {};
    for (const d of dropsRaw) {
      if (d && d.hubId && !map[d.hubId]) {
        map[d.hubId] = { ...d, dateLabel: d.dateLabel || d.date || 'Scheduled' };
      }
    }
    return map;
  }
  return dropsRaw;
}

function openMapPrivacyPin() {
  openSheet({
    title: 'How Community Map Protects Privacy',
    subtitle: 'Zero private home pins · Privacy-protected neighborhood counts',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'data-row' }, [el('span', { text: '1. Zero Private Addresses on Map: Only public community landmarks (schools, assisted living, fire/EMS, hospitals, libraries) ever appear as pins.' })]),
        el('div', { class: 'data-row' }, [el('span', { text: '2. Privacy-Protected Counts: Helper readiness hides areas under 5 households; care demand hides areas under 11 households using banded ranges.' })]),
        el('div', { class: 'data-row' }, [el('span', { text: '3. Zero Financial Giving Data: Wealth targeting and donor heatmaps are permanently prohibited across Splice.' })])
      ])
    ]
  });
}

function buildDecisionCards(corridors, hubs, templates, assets, handlers) {
  const nwHex = corridors.find(c => c.id === 'hex_nw') || corridors[0];
  const eastHex = corridors.find(c => c.id === 'hex_east') || corridors[2] || corridors[0];
  const schoolHub = hubs.find(h => h.zeroNameBridge) || hubs[0];
  const snowTpl = templates.find(t => t.id === 'ot_snow_blitz') || templates[0];
  const budgetTpl = templates.find(t => t.id === 'ot_budget_cohort') || templates[1] || templates[0];

  return [
    {
      id: 'dc_storm',
      tone: 'dc-urgent',
      badge: 'Weather + Gap',
      badgeCls: 'badge badge-rose',
      title: `Storm Exposure · ${nwHex?.name || 'NW Area'}`,
      body: `${nwHex?.acsSeniors || 'High solo 65+'} with 0 snowblowers staged locally (${assets.snowblowers} available in Church Shed nearby).`,
      corridorId: nwHex?.id,
      actLabel: 'Stage Snow & Driveway Crew',
      onAct: () => snowTpl && handlers.onLaunchMission?.(snowTpl, nwHex)
    },
    {
      id: 'dc_lull',
      tone: 'dc-watch',
      badge: 'Relational Cold Spot',
      badgeCls: 'badge badge-amber',
      title: `Shared-Table Gap · ${eastHex?.name || 'East Area'}`,
      body: '0 Shared Tables active east of I-94 and a Week-3 bereavement lull approaching. Stage a low-pressure table or budget circle.',
      corridorId: eastHex?.id,
      actLabel: 'Open Outreach Planner',
      onAct: () => budgetTpl && handlers.onLaunchMission?.(budgetTpl, eastHex)
    },
    {
      id: 'dc_hub',
      tone: 'dc-rhythm',
      badge: 'Local Landmark Rhythm',
      badgeCls: 'badge badge-harbor',
      title: `${schoolHub?.icon || '🏫'} ${schoolHub?.name || 'School Hub'}`,
      body: 'Keep the Private School Supply Bridge (Zero Names) warm before winter freezes — 100% student-privacy safe.',
      corridorId: 'hex_central',
      actLabel: 'Open School Bridge',
      onAct: () => handlers.onSchoolBridge?.(schoolHub)
    }
  ];
}

export function renderMissionFieldGis(container, reachData, handlers = {}) {
  const corridors = reachData?.missionFieldCorridors || [];
  const hubs = reachData?.institutionalHubs || [];
  const templates = reachData?.outreachTemplates || [];
  if (!corridors.length) return;

  const ui = {
    viewMode: 'map',
    zoneTab: 'landmarks', // 'landmarks' | 'needs' | 'scouts' | 'relief'
    selectedHexId: corridors[0].id,
    selectedHubId: null,
    vulnFloor: 0,
    layers: {
      hubs: true,
      demographics: true,
      readiness: true,
      isochrones: true,
      storm: true
    }
  };

  const card = el('div', { id: 'l3-map', class: 'card card-harbor card-spaced' });
  container.appendChild(card);

  const stCode = getActiveStateCode();
  const churchZip = getConfig()?.churchZip || '55376';
  let gisEnvCache = null;

  if (!window.__SPLICE_LOW_SIGNAL__ && !state.lowSignal) {
    Promise.allSettled([
      fetch(`/api/gis/weather?area=${encodeURIComponent(stCode)}`).then(r => r.ok ? r.json() : null),
      fetch('/api/gis/census').then(r => r.ok ? r.json() : null),
      fetch(`/api/gis/profile?zip=${encodeURIComponent(churchZip)}`).then(r => r.ok ? r.json() : null),
      fetch('/api/gis/landmarks?lat=45.21&lng=-93.66').then(r => r.ok ? r.json() : null)
    ]).then(([wRes, cRes, pRes, lRes]) => {
      const w = wRes.status === 'fulfilled' ? wRes.value : null;
      const c = cRes.status === 'fulfilled' ? cRes.value : null;
      const p = pRes.status === 'fulfilled' ? pRes.value : null;
      const l = lRes.status === 'fulfilled' ? lRes.value : null;
      if (!w && !c && !p && !l) return;
      gisEnvCache = { w, c, p, l };
      renderInner();
    });
  }

  const renderInner = () => {
    clear(card);

    const assets = getMemberAssetsSummary();
    const bridges = getCommunityBridgesSummary();
    const church3 = getChurchProfile3Axis();
    const ringMeta = getSettingReachRings(church3.setting);
    const drops = normalizeDropsMap(getScheduledHubDrops());
    const aidPartners = getAidPartners();
    const thinOrFullAid = aidPartners.filter(a => a.status !== 'Open');
    const selectedHex = corridors.find(c => c.id === ui.selectedHexId) || corridors[0];
    const selectedHub = ui.selectedHubId ? hubs.find(h => h.id === ui.selectedHubId) : null;
    const decisions = buildDecisionCards(corridors, hubs, templates, assets, handlers);
    const lowSignalActive = Boolean(window.__SPLICE_LOW_SIGNAL__ || state.lowSignal);

    const prof = gisEnvCache?.p || {
      sourceScope: 'County Baseline',
      lonelinessPct: 28.4,
      lackSupportPct: 19.6,
      housingInsecurityPct: 11.2,
      utilityThreatPct: 7.8,
      foodInsecurityPct: 9.4,
      transitBarrierPct: 5.9,
      disabilityPct: 22.8
    };
    const census = gisEnvCache?.c || {
      countyName: 'Wright County, Minnesota',
      soloSeniors65Plus: 4620,
      zeroVehicleHouseholds: 1480,
      veteransCount: 8140
    };
    const liveLandmarks = gisEnvCache?.l?.landmarks || [];

    const liveBar = el('div', { class: 'nws-live-bar', hidden: true });
    if (gisEnvCache?.w || gisEnvCache?.c) {
      const { w, c } = gisEnvCache;
      liveBar.hidden = false;
      const wText = w?.alertCount
        ? `Active Weather Alert (${stCode}): ${w.alerts[0]?.event} — ${w.alerts[0]?.areaDesc}`
        : `Weather (${stCode}): No active severe weather alerts`;
      const cText = c?.countyName
        ? `${c.countyName} (${c.acsRelease || 'U.S. Census'}): Pop ${Number(c.totalPopulation || 0).toLocaleString()} · Solo 65+: ${Number(c.soloSeniors65Plus || 0).toLocaleString()}`
        : '';
      liveBar.appendChild(el('strong', { text: wText }));
      if (cText) liveBar.appendChild(el('span', { class: 'muted', text: cText }));
    }
    card.appendChild(liveBar);

    // Header
    card.appendChild(el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: `Community Map — Privacy-Shielded ${getAreaLabel()} View` }),
        el('p', { class: 'muted', text: `${ringMeta.label} (${ringMeta.ringDesc}) · ${prof.sourceScope} · Zero private home pins.` })
      ]),
      el('div', { class: 'stack-row' }, [
        el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '? Privacy', onClick: openMapPrivacyPin }),
        el('button', {
          type: 'button',
          class: ui.viewMode === 'map' ? 'btn btn-amber btn-sm' : 'btn btn-neutral btn-sm',
          text: 'Map View',
          onClick: () => { ui.viewMode = 'map'; renderInner(); }
        }),
        el('button', {
          type: 'button',
          class: ui.viewMode === 'list' ? 'btn btn-amber btn-sm' : 'btn btn-neutral btn-sm',
          text: 'Accessible List',
          onClick: () => { ui.viewMode = 'list'; renderInner(); }
        })
      ])
    ]));

    // ZONE 1: TOP 4 LIVE NEIGHBORHOOD SNAPSHOT TILES
    card.appendChild(el('div', { class: 'snapshot-grid block-gap-sm' }, [
      el('div', { class: 'snapshot-tile' }, [
        el('span', { class: 'muted', text: 'Adults Reporting Loneliness' }),
        el('span', { class: 'snapshot-val', text: `${prof.lonelinessPct}%` }),
        el('span', { class: 'badge badge-amber', text: 'Shared Tables & Coffee Fit' })
      ]),
      el('div', { class: 'snapshot-tile' }, [
        el('span', { class: 'muted', text: 'Housing / Utility Strain' }),
        el('span', { class: 'snapshot-val', text: `${prof.housingInsecurityPct}% / ${prof.utilityThreatPct}%` }),
        el('span', { class: 'badge badge-rose', text: 'Care Fund Voucher Fit' })
      ]),
      el('div', { class: 'snapshot-tile' }, [
        el('span', { class: 'muted', text: 'Solo Seniors (65+) & Veterans' }),
        el('span', { class: 'snapshot-val', text: `${Number(census.soloSeniors65Plus || 4620).toLocaleString()}` }),
        el('span', { class: 'badge badge-harbor', text: `${Number(census.veteransCount || 8140).toLocaleString()} Veterans` })
      ]),
      el('div', { class: 'snapshot-tile' }, [
        el('span', { class: 'muted', text: 'Local Landmarks Found' }),
        el('span', { class: 'snapshot-val', text: String(liveLandmarks.length || hubs.length) }),
        el('span', { class: 'badge badge-emerald', text: 'Schools, Care Homes & EMS' })
      ])
    ]));

    // ZONE 2: MAP TOOLBAR, LEGEND & INTERACTIVE STREET MAP
    const layerDefs = [
      { key: 'hubs', label: '1. Local Landmarks' },
      { key: 'demographics', label: '2. Community Needs' },
      { key: 'readiness', label: '3. Helper Coverage' },
      { key: 'isochrones', label: `4. Drive-Time Rings (${ringMeta.ringLabels.join('/')})` },
      { key: 'storm', label: '5. Weather Advisory' }
    ];

    const setVulnFloor = (nextVal) => {
      const y = window.scrollY;
      ui.vulnFloor = Math.max(0, Math.min(75, Math.round(Number(nextVal) / 5) * 5));
      renderInner();
      window.scrollTo(0, y);
    };

    const slider = el('input', {
      type: 'range',
      class: 'gis-slider',
      min: '0',
      max: '75',
      step: '5',
      value: String(ui.vulnFloor),
      'aria-label': 'High-need focus threshold slider'
    });
    slider.addEventListener('change', () => setVulnFloor(slider.value));

    card.appendChild(el('div', { class: 'gis-toolbar block-gap-sm' }, [
      el('div', { class: 'gis-layer-pills' }, layerDefs.map(ld =>
        el('button', {
          type: 'button',
          class: ui.layers[ld.key] ? 'btn btn-harbor btn-sm' : 'btn btn-neutral btn-sm',
          text: ui.layers[ld.key] ? `${ld.label} ✓` : ld.label,
          onClick: () => { ui.layers[ld.key] = !ui.layers[ld.key]; renderInner(); }
        })
      )),
      el('div', { class: 'gis-slider-wrap' }, [
        el('span', { class: 'muted', text: `Focus High-Need >= ${ui.vulnFloor}%` }),
        el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '-5%', 'aria-label': 'Decrease focus threshold by 5 percent', onClick: () => setVulnFloor(ui.vulnFloor - 5) }),
        slider,
        el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '+5%', 'aria-label': 'Increase focus threshold by 5 percent', onClick: () => setVulnFloor(ui.vulnFloor + 5) })
      ])
    ]));

    card.appendChild(el('details', { class: 'schematic-collapse' }, [
      el('summary', { class: 'schematic-summary', text: 'How to Read Map Markings & Need Scores (Green vs. Amber vs. Rose)' }),
      el('div', { class: 'data-list block-gap-sm' }, [
        el('div', { class: 'data-row' }, [el('span', { text: 'Green Zone (Need Score 0–44): Steady neighborhood coverage — good area to host Shared Tables or recruit helpers.' })]),
        el('div', { class: 'data-row' }, [el('span', { text: 'Amber Zone (Need Score 45–64): Moderate concentration of solo seniors or cost-burdened renters — stage seasonal check-ins.' })]),
        el('div', { class: 'data-row' }, [el('span', { text: 'Rose Zone (Need Score 65–100 or "Needs Helpers"): High need paired with fewer than 5 nearby church helpers — prioritize staging a Neighbor Help Day or Snow Crew.' })]),
        el('div', { class: 'data-row' }, [el('span', { text: 'Privacy Shield: Zones with fewer than 5 helpers or fewer than 11 active care requests show banded ranges so individual households stay private.' })])
      ])
    ]));

    if (ui.viewMode === 'list') {
      const ranked = [...corridors]
        .filter(c => c.vulnerabilityScore >= ui.vulnFloor)
        .sort((a, b) => b.vulnerabilityScore - a.vulnerabilityScore);

      card.appendChild(el('div', { class: 'data-list block-gap-sm' }, ranked.map(c => {
        const pc = formatPlusCode(c.lat, c.lng, c.city);
        const recTpl = templates.find(t => t.id === c.recommendedTemplateId) || templates[0];
        return el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: `${c.name} · Need Index ${c.vulnerabilityScore}/100` }),
            el('p', { class: 'muted', text: `${c.acsSeniors} · ${c.acsRenters} · Demand: ${formatCoarseBand(c.careDemandBand, 11)} · Helpers: ${formatCoarseBand(c.helperBand, 5)} · Map Code: ${pc.shortLocal}` }),
            el('p', { class: 'muted', text: c.summary })
          ]),
          el('div', { class: 'stack-row' }, [
            c.isCareDesert ? el('span', { class: 'badge badge-rose', text: 'Needs Helpers' }) : el('span', { class: 'badge badge-emerald', text: 'Steady Coverage' }),
            el('button', {
              type: 'button',
              class: 'btn btn-amber btn-sm',
              text: 'Plan Outreach',
              onClick: () => recTpl && handlers.onLaunchMission?.(recTpl, c)
            })
          ])
        ]);
      })));
    } else {
      const schematicDetails = el('details', { class: 'schematic-collapse' }, [
        el('summary', { class: 'schematic-summary', text: 'Offline Area Map & Staging Pin Codes (Backup View)' })
      ]);

      if (lowSignalActive) {
        schematicDetails.open = true;
        card.appendChild(el('div', {
          class: 'notice-bar notice-amber block-gap-sm',
          text: '1-Bar Signal Mode active — live street map tiles paused to save bandwidth. Showing offline area map below.'
        }));
        card.appendChild(schematicDetails);
      } else {
        const streetStage = el('div', { class: 'tactical-map-stage' });
        card.appendChild(streetStage);
        card.appendChild(schematicDetails);

        mountTacticalStreetMap({
          hostEl: streetStage,
          corridors: corridors.map(c => ({ ...c, vulnScore: c.vulnerabilityScore ?? c.vulnScore ?? 40 })),
          hubs,
          rings: ringMeta.rings,
          layers: ui.layers,
          vulnFloor: ui.vulnFloor,
          onFallback: () => { schematicDetails.open = true; }
        });
      }

      const svg = svgEl('svg', {
        class: 'gis-svg',
        viewBox: '0 0 580 340',
        role: 'img',
        'aria-label': 'Community Map Privacy-Shielded Neighborhood View'
      });

      svg.appendChild(svgEl('path', { class: 'gis-road', d: 'M 30 65 Q 260 135 555 215' }));
      svg.appendChild(svgEl('path', { class: 'gis-road', d: 'M 75 295 Q 270 190 495 55' }));

      if (ui.layers.isochrones) {
        svg.appendChild(svgEl('circle', { class: 'gis-iso-ring', cx: 275, cy: 155, r: 64 }));
        svg.appendChild(svgEl('circle', { class: 'gis-iso-ring', cx: 275, cy: 155, r: 126 }));
        svg.appendChild(svgEl('circle', { class: 'gis-iso-ring', cx: 275, cy: 155, r: 192 }));
        svg.appendChild(svgEl('text', { class: 'gis-hub-label', x: 342, y: 150 }, [ringMeta.ringLabels[0]]));
        svg.appendChild(svgEl('text', { class: 'gis-hub-label', x: 404, y: 150 }, [ringMeta.ringLabels[1]]));
        svg.appendChild(svgEl('text', { class: 'gis-hub-label', x: 470, y: 150 }, [ringMeta.ringLabels[2]]));
      }

      if (ui.layers.storm) {
        svg.appendChild(svgEl('polygon', { class: 'gis-storm-poly', points: '65,42 232,56 238,308 72,302' }));
        svg.appendChild(svgEl('text', { class: 'gis-hub-label', x: 82, y: 58 }, ['❄ Winter Weather Advisory']));
      }

      for (const hex of corridors) {
        const dimmed = hex.vulnerabilityScore < ui.vulnFloor;
        const isSel = !selectedHub && selectedHex?.id === hex.id;
        let fillCls = 'hex-low';
        if (ui.layers.readiness && hex.isCareDesert) fillCls = 'hex-desert';
        else if (ui.layers.demographics && hex.vulnerabilityScore >= 65) fillCls = 'hex-high';
        else if (ui.layers.demographics && hex.vulnerabilityScore >= 45) fillCls = 'hex-med';

        const cls = `gis-hex ${fillCls}${dimmed ? ' hex-dimmed' : ''}${isSel ? ' hex-selected' : ''}`;
        const poly = svgEl('polygon', {
          class: cls,
          points: hexPoints(hex.cx, hex.cy, 55),
          tabindex: '0',
          role: 'button',
          'aria-label': `${hex.name}, need score ${hex.vulnerabilityScore}`
        });
        const selectThis = () => { ui.selectedHubId = null; ui.selectedHexId = hex.id; renderInner(); };
        poly.addEventListener('click', selectThis);
        poly.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectThis(); } });
        svg.appendChild(poly);

        svg.appendChild(svgEl('text', { class: 'gis-hex-label', x: hex.cx, y: hex.cy - 6 }, [hex.name.split(' / ')[0].slice(0, 18)]));
        svg.appendChild(svgEl('text', { class: 'gis-hex-sub', x: hex.cx, y: hex.cy + 10 }, [
          ui.layers.readiness && hex.isCareDesert ? 'NEEDS HELPERS' : `Need ${hex.vulnerabilityScore}%`
        ]));
        svg.appendChild(svgEl('text', { class: 'gis-hex-sub', x: hex.cx, y: hex.cy + 24 }, [formatCoarseBand(hex.helperBand, 5).split(' ')[0] + ' helpers']));
      }

      if (ui.layers.hubs) {
        for (const h of hubs) {
          if (!h.svgX || !h.svgY) continue;
          const pin = svgEl('circle', {
            class: 'gis-hub-pin',
            cx: h.svgX,
            cy: h.svgY,
            r: 8,
            tabindex: '0',
            role: 'button',
            'aria-label': `Local Landmark: ${h.name}`
          });
          const openHub = () => { ui.selectedHubId = h.id; renderInner(); };
          pin.addEventListener('click', openHub);
          pin.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openHub(); } });
          svg.appendChild(pin);
          svg.appendChild(svgEl('text', { class: 'gis-hub-label', x: h.svgX + 11, y: h.svgY + 3 }, [`${h.icon} ${drops[h.id] ? '✓' : ''}`]));
        }
      }

      const inspector = el('div', { class: 'gis-inspector' });
      if (selectedHub) {
        const sched = drops[selectedHub.id];
        inspector.appendChild(el('div', { class: 'stack-row' }, [
          el('span', { class: 'badge badge-harbor', text: 'Public Local Landmark' }),
          sched ? el('span', { class: 'badge badge-emerald', text: `Scheduled ✓ (${sched.dateLabel})` }) : null
        ].filter(Boolean)));
        inspector.appendChild(el('strong', { text: `${selectedHub.icon} ${selectedHub.name}` }));
        inspector.appendChild(el('p', { class: 'muted', text: `Liaison: ${selectedHub.contactRole} · Rhythm: ${selectedHub.rhythm}` }));
        inspector.appendChild(el('p', { text: selectedHub.actions }));
        inspector.appendChild(el('div', { class: 'stack-row' }, [
          selectedHub.zeroNameBridge
            ? el('button', { type: 'button', class: 'btn btn-emerald btn-sm', text: 'Private School Supply Bridge', onClick: () => handlers.onSchoolBridge?.(selectedHub) })
            : el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: sched ? 'Update Scheduled Drop' : 'Schedule Drop', onClick: () => handlers.onScheduleDrop?.(selectedHub) }),
          el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Back to Neighborhood', onClick: () => { ui.selectedHubId = null; renderInner(); } })
        ]));
      } else if (selectedHex) {
        const plus = formatPlusCode(selectedHex.lat, selectedHex.lng, selectedHex.city);
        const recTpl = templates.find(t => t.id === selectedHex.recommendedTemplateId) || templates[0];
        const hasMultilingual = /spanish|hmong|somali|multilingual/i.test(selectedHex.acsLanguages || '');

        inspector.appendChild(el('div', { class: 'stack-row' }, [
          el('span', { class: selectedHex.isCareDesert ? 'badge badge-rose' : 'badge badge-emerald', text: selectedHex.isCareDesert ? 'Needs More Helpers' : 'Steady Coverage' }),
          selectedHex.stormExposure ? el('span', { class: 'badge badge-amber', text: 'Storm Watch' }) : null
        ].filter(Boolean)));
        inspector.appendChild(el('strong', { text: selectedHex.name }));
        inspector.appendChild(el('p', { class: 'muted', text: selectedHex.summary }));

        inspector.appendChild(el('div', { class: 'data-list' }, [
          el('div', { class: 'data-row' }, [el('span', { text: 'Solo Seniors / Cost-Burdened Renters' }), el('strong', { text: `${selectedHex.acsSeniors} · ${selectedHex.acsRenters}` })]),
          el('div', { class: 'data-row' }, [el('span', { text: 'Languages & Local Risk' }), el('strong', { text: `${selectedHex.acsLanguages} · ${selectedHex.femaCrci}` })]),
          el('div', { class: 'data-row' }, [el('span', { text: 'Active Care Demand' }), el('strong', { text: formatCoarseBand(selectedHex.careDemandBand, 11) })]),
          el('div', { class: 'data-row' }, [el('span', { text: 'Nearby Church Readiness' }), el('strong', { text: `${formatCoarseBand(selectedHex.helperBand, 5)} · ${selectedHex.openTables} Shared Tables · ${selectedHex.shedSnowblowers} Local Blowers` })]),
          el('div', { class: 'data-row' }, [el('span', { text: 'Language & Lodging Bench' }), el('strong', { text: `${assets.aslSigners} ASL (${assets.certifiedAslInterpreters} Cert) · ${assets.motelOwners} Motel Partner` })])
        ]));

        if (hasMultilingual && bridges.length) {
          inspector.appendChild(el('div', {
            class: 'notice-bar notice-emerald',
            text: `Cultural Bridge Tip: Invite your ${bridges.slice(0, 3).join(', ')} advisors to review flyers and hospitality before launching here.`
          }));
        }

        inspector.appendChild(el('div', { class: 'stack-row' }, [
          el('span', { class: 'muted', text: 'Offline Staging Pin Code:' }),
          el('span', { class: 'plus-code-pill', text: plus.shortLocal }),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: 'Copy',
            onClick: () => {
              navigator.clipboard?.writeText(`${plus.full} (${plus.shortLocal})`).catch(() => {});
              showToast(`Copied offline Map Pin Code: ${plus.shortLocal}`);
            }
          })
        ]));

        if (thinOrFullAid.length) {
          inspector.appendChild(el('div', { class: 'notice-bar notice-amber', text: `Live 211 Status: ${thinOrFullAid.map(a => `${a.name} (${a.status})`).join(' · ')}` }));
        }

        inspector.appendChild(el('div', { class: 'stack-row' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-amber btn-sm',
            text: 'Plan Outreach for This Area →',
            onClick: () => recTpl && handlers.onLaunchMission?.(recTpl, selectedHex)
          })
        ]));
      }

      schematicDetails.appendChild(el('div', { class: 'gis-stage' }, [
        el('div', { class: 'gis-canvas-wrap' }, [svg]),
        inspector
      ]));
      schematicDetails.appendChild(el('p', {
        class: 'muted',
        text: 'Map attribution: OpenFreeMap © OpenMapTiles · Data from OpenStreetMap.'
      }));
    }

    // ZONE 3: TOP 3 "WHAT YOUR CHURCH CAN DO THIS MONTH" ACTION CARDS
    card.appendChild(el('strong', { class: 'block-gap-md', text: 'Top 3 Things Your Church Can Do This Month' }));
    card.appendChild(el('div', { class: 'decision-cards-grid block-gap-sm' }, decisions.map(dc =>
      el('div', { class: `decision-card ${dc.tone}` }, [
        el('div', { class: 'stack-row' }, [
          el('span', { class: dc.badgeCls, text: dc.badge }),
          el('strong', { text: dc.title })
        ]),
        el('p', { class: 'muted', text: dc.body }),
        el('div', { class: 'stack-row' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: 'Show on Map',
            onClick: () => {
              ui.viewMode = 'map';
              ui.selectedHubId = null;
              if (dc.corridorId) ui.selectedHexId = dc.corridorId;
              renderInner();
            }
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-amber btn-sm',
            text: dc.actLabel,
            onClick: dc.onAct
          })
        ])
      ])
    )));

    // ZONE 4: CLEAN 4-TAB BOTTOM WORKSPACE (ANTI-SCROLL)
    const zoneTabs = [
      { key: 'landmarks', label: `🏛️ Local Landmarks (${liveLandmarks.length || hubs.length})` },
      { key: 'needs', label: '📊 Neighborhood Needs' },
      { key: 'scouts', label: '🧭 Area Scouts' },
      { key: 'relief', label: '🌊 3-Wave Relief' }
    ];

    card.appendChild(el('div', { class: 'stage-tabs block-gap-md' }, zoneTabs.map(zt =>
      el('button', {
        type: 'button',
        class: ui.zoneTab === zt.key ? 'btn btn-amber btn-sm' : 'btn btn-neutral btn-sm',
        text: zt.label,
        onClick: () => { ui.zoneTab = zt.key; renderInner(); }
      })
    )));

    if (ui.zoneTab === 'landmarks') {
      const items = liveLandmarks.length ? liveLandmarks : hubs.map(h => ({ id: h.id, name: h.name, category: h.rhythm, icon: h.icon, approxDist: 'Local Area' }));
      card.appendChild(el('div', { class: 'data-list block-gap-sm' }, items.slice(0, 10).map(lm =>
        el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: `${lm.icon || '🏛️'} ${lm.name}` }),
            el('div', { class: 'row-meta-pills' }, [
              el('span', { class: 'badge badge-harbor', text: lm.category }),
              el('span', { class: 'badge', text: lm.approxDist || 'Nearby' })
            ])
          ]),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: 'Schedule Blessing Drop',
            onClick: () => handlers.onScheduleDrop?.({ id: lm.id, name: lm.name, icon: lm.icon, contactRole: 'Front Desk / Liaison', rhythm: 'Monthly', actions: 'Coffee, snacks, or seasonal encouragement drop.' })
          })
        ])
      )));
    } else if (ui.zoneTab === 'needs') {
      card.appendChild(el('div', { class: 'data-list block-gap-sm' }, [
        el('div', { class: 'data-row' }, [el('span', { text: 'Feelings of Loneliness / Lack of Social Support (CDC PLACES)' }), el('strong', { text: `${prof.lonelinessPct}% / ${prof.lackSupportPct}%` })]),
        el('div', { class: 'data-row' }, [el('span', { text: 'Housing Insecurity / Utility Shutoff Threat' }), el('strong', { text: `${prof.housingInsecurityPct}% / ${prof.utilityThreatPct}%` })]),
        el('div', { class: 'data-row' }, [el('span', { text: 'Food Insecurity / Transportation Barriers' }), el('strong', { text: `${prof.foodInsecurityPct}% / ${prof.transitBarrierPct}%` })]),
        el('div', { class: 'data-row' }, [el('span', { text: 'Households With Zero Vehicles (U.S. Census)' }), el('strong', { text: Number(census.zeroVehicleHouseholds || 1480).toLocaleString() })]),
        el('div', { class: 'data-row' }, [el('span', { text: 'Adults Living With a Disability' }), el('strong', { text: `${prof.disabilityPct}%` })])
      ]));
    } else if (ui.zoneTab === 'scouts') {
      const reconHost = el('div', { class: 'block-gap-sm' });
      card.appendChild(reconHost);
      renderReconPanel({ hostEl: reconHost, corridors });
    } else {
      const waveMentorHost = el('div', { class: 'block-gap-sm' });
      card.appendChild(waveMentorHost);
      renderWaveAndMentorPanel({ hostEl: waveMentorHost, corridors });
    }
  };

  renderInner();
}