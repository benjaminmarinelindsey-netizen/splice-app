import { mountTacticalStreetMap } from './l3-maplibre-basemap.js';
import { renderReconPanel } from './l3-recon-leads.js';
import { renderWaveAndMentorPanel } from './l3-wave-mentor.js';
import { el, clear, showToast } from '../core/dom.js';
import { state, getAreaLabel, getActiveStateCode, getConfig } from '../core/state.js';
import { idbGet, idbSet } from '../core/storage-idb.js';
import {
  formatPlusCode, getScheduledHubDrops, getAidPartners,
  getMemberAssetsSummary, getCommunityBridgesSummary,
  getChurchProfile3Axis, getSettingReachRings
} from '../core/bus.js';
import { openSheet, closeShell } from '../core/shells.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const LANDMARK_CACHE_PREFIX = 'splice_v201_landmarks_';

// Instant first-paint regional civic landmarks (zero residential addresses)
const DEFAULT_LOCAL_LANDMARKS = [
  { id: 'seed_01', name: 'St. Michael-Albertville High School', category: 'School', icon: '🏫', lat: 45.2219, lng: -93.6862, approxDist: '1.6 mi' },
  { id: 'seed_02', name: 'Middle School West — St. Michael', category: 'School', icon: '🏫', lat: 45.2064, lng: -93.6748, approxDist: '0.8 mi' },
  { id: 'seed_03', name: 'Middle School East — Albertville', category: 'School', icon: '🏫', lat: 45.2368, lng: -93.6494, approxDist: '2.1 mi' },
  { id: 'seed_04', name: 'St. Michael Elementary School', category: 'School', icon: '🏫', lat: 45.2108, lng: -93.6584, approxDist: '0.5 mi' },
  { id: 'seed_05', name: 'Fieldstone Elementary School', category: 'School', icon: '🏫', lat: 45.1972, lng: -93.6381, approxDist: '1.7 mi' },
  { id: 'seed_06', name: 'Big Woods Elementary School', category: 'School', icon: '🏫', lat: 45.2241, lng: -93.6552, approxDist: '1.1 mi' },
  { id: 'seed_07', name: 'Albertville Primary School', category: 'School', icon: '🏫', lat: 45.2384, lng: -93.6579, approxDist: '2.0 mi' },
  { id: 'seed_08', name: 'Rogers Senior High School', category: 'School', icon: '🏫', lat: 45.1862, lng: -93.5681, approxDist: '4.9 mi' },
  { id: 'seed_09', name: 'Hanover Elementary School', category: 'School', icon: '🏫', lat: 45.1564, lng: -93.6621, approxDist: '3.7 mi' },
  { id: 'seed_10', name: 'Otsego Elementary School', category: 'School', icon: '🏫', lat: 45.2745, lng: -93.6114, approxDist: '5.1 mi' },
  { id: 'seed_11', name: 'The Legacy of St. Michael Assisted Living & Memory Care', category: 'Senior & Memory Care', icon: '🏡', lat: 45.2124, lng: -93.6512, approxDist: '0.9 mi' },
  { id: 'seed_12', name: 'Engel Haus Senior Living — Albertville', category: 'Senior & Memory Care', icon: '🏡', lat: 45.2342, lng: -93.6528, approxDist: '1.9 mi' },
  { id: 'seed_13', name: 'Guardian Angels Senior Community — Elk River', category: 'Senior & Memory Care', icon: '🏡', lat: 45.3031, lng: -93.5750, approxDist: '7.6 mi' },
  { id: 'seed_14', name: 'Diamondcrest Senior Living — Rogers', category: 'Senior & Memory Care', icon: '🏡', lat: 45.1912, lng: -93.5562, approxDist: '5.3 mi' },
  { id: 'seed_15', name: 'Wellstead of Rogers Memory Care', category: 'Senior & Memory Care', icon: '🏡', lat: 45.1934, lng: -93.5534, approxDist: '5.4 mi' },
  { id: 'seed_16', name: 'Park View Care Center — Buffalo', category: 'Senior & Memory Care', icon: '🏡', lat: 45.1764, lng: -93.8682, approxDist: '10.1 mi' },
  { id: 'seed_17', name: 'Lake Ridge Care Center — Buffalo', category: 'Senior & Memory Care', icon: '🏡', lat: 45.1815, lng: -93.8614, approxDist: '9.8 mi' },
  { id: 'seed_18', name: 'CentraCare — Monticello Hospital & Birth Center', category: 'Hospital / Clinic', icon: '🏥', lat: 45.2994, lng: -93.7942, approxDist: '8.8 mi' },
  { id: 'seed_19', name: 'Allina Health Buffalo Hospital', category: 'Hospital / Clinic', icon: '🏥', lat: 45.1852, lng: -93.8647, approxDist: '9.9 mi' },
  { id: 'seed_20', name: 'Maple Grove Hospital', category: 'Hospital / Clinic', icon: '🏥', lat: 45.1328, lng: -93.4556, approxDist: '11.2 mi' },
  { id: 'seed_21', name: 'Allina Health Clinic — St. Michael', category: 'Hospital / Clinic', icon: '🏥', lat: 45.2116, lng: -93.6541, approxDist: '0.7 mi' },
  { id: 'seed_22', name: 'M Health Fairview Clinic — Rogers', category: 'Hospital / Clinic', icon: '🏥', lat: 45.1951, lng: -93.5548, approxDist: '5.3 mi' },
  { id: 'seed_23', name: 'Central MN Mental Health Center — Buffalo', category: 'Hospital / Clinic', icon: '🏥', lat: 45.1759, lng: -93.8711, approxDist: '10.2 mi' },
  { id: 'seed_24', name: 'St. Michael Fire & Rescue Station', category: 'Fire / EMS', icon: '🚒', lat: 45.2091, lng: -93.6615, approxDist: '0.3 mi' },
  { id: 'seed_25', name: 'Albertville Fire & Rescue Department', category: 'Fire / EMS', icon: '🚒', lat: 45.2379, lng: -93.6648, approxDist: '1.9 mi' },
  { id: 'seed_26', name: 'Hanover Fire & Rescue Station', category: 'Fire / EMS', icon: '🚒', lat: 45.1548, lng: -93.6664, approxDist: '3.8 mi' },
  { id: 'seed_27', name: 'Rogers Fire Department Station 1', category: 'Fire / EMS', icon: '🚒', lat: 45.1958, lng: -93.5621, approxDist: '5.0 mi' },
  { id: 'seed_28', name: 'Wright County Emergency Management', category: 'Civic & Emergency', icon: '🏛️', lat: 45.2015, lng: -93.8824, approxDist: '10.6 mi' },
  { id: 'seed_29', name: 'Great River Regional Library — St. Michael', category: 'Public Library', icon: '📚', lat: 45.2104, lng: -93.6468, approxDist: '0.9 mi' },
  { id: 'seed_30', name: 'St. Michael City Hall & Senior Center', category: 'Civic & Emergency', icon: '🏛️', lat: 45.2101, lng: -93.6471, approxDist: '0.9 mi' },
  { id: 'seed_31', name: 'Hanover Area Food Shelf', category: 'Food & Relief', icon: '🥫', lat: 45.1554, lng: -93.6672, approxDist: '3.8 mi' },
  { id: 'seed_32', name: 'CROSS Services Food & Family Pantry — Rogers', category: 'Food & Relief', icon: '🥫', lat: 45.1941, lng: -93.5718, approxDist: '4.6 mi' },
  { id: 'seed_33', name: 'Wright County Community Action (WCCA)', category: 'Food & Relief', icon: '🥫', lat: 45.0752, lng: -93.9984, approxDist: '18.2 mi' }
];

const LANDMARK_FILTER_GROUPS = [
  { id: 'all', label: 'All Landmarks' },
  { id: 'school', label: 'Schools' },
  { id: 'senior', label: 'Senior & Memory Care' },
  { id: 'medical', label: 'Hospitals & Clinics' },
  { id: 'civic', label: 'Fire, EMS & Libraries' },
  { id: 'relief', label: 'Food & Relief Partners' }
];

function matchLandmarkGroup(category = '', groupId = 'all') {
  if (groupId === 'all') return true;
  const c = String(category || '').toLowerCase();
  if (groupId === 'school') return /school|elementary|middle|high|college|youth/.test(c);
  if (groupId === 'senior') return /senior|memory|assisted|nursing|elder|care center/.test(c);
  if (groupId === 'medical') return /hospital|clinic|medical|health|mental|counsel/.test(c);
  if (groupId === 'relief') return /food|pantry|shelf|relief|action|shelter|warming/.test(c);
  return /fire|ems|library|civic|emergency|city|sheriff|hub/.test(c);
}

function mergeCivicLandmarks(adoptedHubs = [], liveOrCached = []) {
  const seen = new Set();
  const merged = [];

  const pushUnique = (item) => {
    const name = String(item?.name || '').trim();
    if (!name) return;
    const key = name.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    merged.push({
      id: item.id || `lm_${merged.length + 1}`,
      name,
      category: item.category || item.rhythm || 'Community Landmark',
      icon: item.icon || '🏛️',
      lat: Number.isFinite(Number(item.lat)) ? Number(item.lat) : undefined,
      lng: Number.isFinite(Number(item.lng)) ? Number(item.lng) : undefined,
      approxDist: item.approxDist || 'Local Area',
      svgX: item.svgX,
      svgY: item.svgY,
      contactRole: item.contactRole || 'Front Desk / Community Liaison',
      rhythm: item.rhythm || 'Seasonal Check-In',
      actions: item.actions || 'Encourage staff, share seasonal supplies, or check current community needs.',
      zeroNameBridge: Boolean(item.zeroNameBridge)
    });
  };

  for (const h of adoptedHubs) pushUnique(h);
  for (const l of liveOrCached) pushUnique(l);
  if (merged.length < 28) {
    for (const s of DEFAULT_LOCAL_LANDMARKS) pushUnique(s);
  }
  return merged.slice(0, 64);
}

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
    title: 'How Community Map Protects Neighbor Privacy',
    subtitle: 'Public community landmarks only · Zero private home pins',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'data-row' }, [el('span', { text: '1. Zero Home Pins on the Map: Only public community buildings—schools, senior living, clinics, fire stations, libraries, and food shelves—ever appear as pins.' })]),
        el('div', { class: 'data-row' }, [el('span', { text: '2. Privacy-Shielded Area Counts: Helper readiness hides areas with fewer than 5 households, and care requests hide areas with fewer than 11 households.' })]),
        el('div', { class: 'data-row' }, [el('span', { text: '3. Zero Giving or Wealth Data: Financial donor records never enter Splice.' })])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Close', onClick: () => closeShell(true) })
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
      badge: 'Weather & Coverage Gap',
      badgeCls: 'badge badge-rose',
      title: `Winter Driveway Support · ${nwHex?.name || 'Northwest Area'}`,
      body: `${nwHex?.acsSeniors || 'Higher share of solo seniors 65+'} with 0 snowblowers staged locally (${assets.snowblowers} standby snowblowers ready in our Church Shed).`,
      corridorId: nwHex?.id,
      actLabel: 'Stage Snow & Driveway Crew',
      onAct: () => snowTpl && handlers.onLaunchMission?.(snowTpl, nwHex)
    },
    {
      id: 'dc_lull',
      tone: 'dc-watch',
      badge: 'Connection Opportunity',
      badgeCls: 'badge badge-amber',
      title: `Open Dinner Table Gap · ${eastHex?.name || 'East Corridor'}`,
      body: 'No Shared Tables hosted in this area this month. Invite one seasoned household to host an easy soup-and-bread evening.',
      corridorId: eastHex?.id,
      actLabel: 'Plan a Neighborhood Table',
      onAct: () => budgetTpl && handlers.onLaunchMission?.(budgetTpl, eastHex)
    },
    {
      id: 'dc_hub',
      tone: 'dc-rhythm',
      badge: 'School Partnership',
      badgeCls: 'badge badge-harbor',
      title: `${schoolHub?.icon || '🏫'} ${schoolHub?.name || 'Local School Counselor'}`,
      body: 'Restock coats, boots, or snacks through the Zero-Name School Supply Bridge—100% student-privacy safe.',
      corridorId: 'hex_central',
      actLabel: 'Open School Supply Bridge',
      onAct: () => handlers.onSchoolBridge?.(schoolHub)
    }
  ];
}

export function renderMissionFieldGis(container, reachData, handlers = {}) {
  const corridors = reachData?.missionFieldCorridors || [];
  const baseHubs = reachData?.institutionalHubs || [];
  const templates = reachData?.outreachTemplates || [];
  if (!corridors.length) return;

  const cfg = getConfig();
  const stCode = getActiveStateCode();
  const churchZip = cfg?.zipCode || cfg?.churchZip || '55376';
  const centerLat = Number(cfg?.churchLat) || 45.2102;
  const centerLng = Number(cfg?.churchLng) || -93.6650;
  const landmarkCacheKey = `${LANDMARK_CACHE_PREFIX}${churchZip}`;

  const ui = {
    viewMode: 'map',
    zoneTab: 'landmarks', // 'landmarks' | 'needs' | 'scouts' | 'relief'
    landmarkGroup: 'all',
    landmarkQuery: '',
    showAllLandmarks: false,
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

  let gisEnvCache = {
    w: null,
    c: null,
    p: null,
    l: { landmarks: idbGet(landmarkCacheKey, DEFAULT_LOCAL_LANDMARKS) }
  };

  let activeMapCtrl = null;
  const destroyActiveMap = () => {
    if (activeMapCtrl) {
      try { activeMapCtrl.destroy(); } catch { /* ignore */ }
      activeMapCtrl = null;
    }
  };

  const getAllLandmarks = () =>
    mergeCivicLandmarks(baseHubs, gisEnvCache?.l?.landmarks || DEFAULT_LOCAL_LANDMARKS);

  const card = el('div', { id: 'l3-map', class: 'card card-harbor card-spaced' });
  const liveBarHost = el('div', {});
  const headerHost = el('div', {});
  const snapshotHost = el('div', {});
  const mapWorkspaceHost = el('div', {});
  const decisionHost = el('div', {});
  const bottomTabsHost = el('div', {});

  card.append(liveBarHost, headerHost, snapshotHost, mapWorkspaceHost, decisionHost, bottomTabsHost);
  container.appendChild(card);

  const getProfileMetrics = () => gisEnvCache?.p || {
    sourceScope: 'County Baseline',
    lonelinessPct: 28.4,
    lackSupportPct: 19.6,
    housingInsecurityPct: 11.2,
    utilityThreatPct: 7.8,
    foodInsecurityPct: 9.4,
    transitBarrierPct: 5.9,
    disabilityPct: 22.8
  };

  const getCensusMetrics = () => gisEnvCache?.c || {
    countyName: 'Wright County, Minnesota',
    soloSeniors65Plus: 4620,
    zeroVehicleHouseholds: 1480,
    veteransCount: 8140
  };

  const drawLiveWeatherBar = () => {
    clear(liveBarHost);
    const { w, c } = gisEnvCache || {};
    if (!w && !c) return;
    const wText = w?.alertCount
      ? `Active Weather Alert (${stCode}): ${w.alerts[0]?.event} — ${w.alerts[0]?.areaDesc}`
      : `Local Weather (${stCode}): No active severe weather alerts`;
    const cText = c?.countyName
      ? `${c.countyName} (${c.acsRelease || 'U.S. Census'}): Pop ${Number(c.totalPopulation || 0).toLocaleString()} · Solo Seniors 65+: ${Number(c.soloSeniors65Plus || 0).toLocaleString()}`
      : '';
    liveBarHost.appendChild(el('div', { class: 'nws-live-bar' }, [
      el('strong', { text: wText }),
      cText ? el('span', { class: 'muted', text: cText }) : null
    ].filter(Boolean)));
  };

  const drawHeaderAndSnapshots = () => {
    clear(headerHost);
    clear(snapshotHost);
    const prof = getProfileMetrics();
    const census = getCensusMetrics();
    const church3 = getChurchProfile3Axis();
    const ringMeta = getSettingReachRings(church3.setting);
    const allLandmarks = getAllLandmarks();

    headerHost.appendChild(el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: `Community Map — ${getAreaLabel()} Care Overview` }),
        el('p', {
          class: 'muted',
          text: `${ringMeta.label} (${ringMeta.ringDesc}) · ${prof.sourceScope} · Public landmarks only (zero home addresses).`
        })
      ]),
      el('div', { class: 'stack-row' }, [
        el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'How Privacy Works', onClick: openMapPrivacyPin }),
        el('button', {
          type: 'button',
          class: ui.viewMode === 'map' ? 'btn btn-amber btn-sm' : 'btn btn-neutral btn-sm',
          text: 'Street & Area Map',
          onClick: () => { ui.viewMode = 'map'; drawMapWorkspace(); }
        }),
        el('button', {
          type: 'button',
          class: ui.viewMode === 'list' ? 'btn btn-amber btn-sm' : 'btn btn-neutral btn-sm',
          text: 'Plain-English List',
          onClick: () => { ui.viewMode = 'list'; drawMapWorkspace(); }
        })
      ])
    ]));

    snapshotHost.appendChild(el('div', { class: 'snapshot-grid block-gap-sm' }, [
      el('div', { class: 'snapshot-tile' }, [
        el('span', { class: 'muted', text: 'Neighbors Feeling Isolated' }),
        el('span', { class: 'snapshot-val', text: `${prof.lonelinessPct}%` }),
        el('span', { class: 'badge badge-amber', text: 'Shared Meals & Visits Fit' })
      ]),
      el('div', { class: 'snapshot-tile' }, [
        el('span', { class: 'muted', text: 'Housing & Utility Pressure' }),
        el('span', { class: 'snapshot-val', text: `${prof.housingInsecurityPct}% / ${prof.utilityThreatPct}%` }),
        el('span', { class: 'badge badge-rose', text: 'Direct Vendor Relief Fit' })
      ]),
      el('div', { class: 'snapshot-tile' }, [
        el('span', { class: 'muted', text: 'Solo Seniors (65+) & Veterans' }),
        el('span', { class: 'snapshot-val', text: `${Number(census.soloSeniors65Plus || 4620).toLocaleString()}` }),
        el('span', { class: 'badge badge-harbor', text: `${Number(census.veteransCount || 8140).toLocaleString()} Veterans` })
      ]),
      el('div', { class: 'snapshot-tile' }, [
        el('span', { class: 'muted', text: 'Local Landmarks Mapped' }),
        el('span', { class: 'snapshot-val', text: String(allLandmarks.length) }),
        el('span', { class: 'badge badge-emerald', text: 'Schools, Senior Care & Clinics' })
      ])
    ]));
  };

  const drawDecisions = () => {
    clear(decisionHost);
    const assets = getMemberAssetsSummary();
    const decisions = buildDecisionCards(corridors, baseHubs, templates, assets, handlers);

    decisionHost.appendChild(el('strong', { class: 'block-gap-md', text: '3 Practical Ways Our Church Can Step In This Month' }));
    decisionHost.appendChild(el('div', { class: 'decision-cards-grid block-gap-sm' }, decisions.map(dc =>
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
            text: 'Highlight Area',
            onClick: () => {
              ui.viewMode = 'map';
              ui.selectedHubId = null;
              if (dc.corridorId) ui.selectedHexId = dc.corridorId;
              drawMapWorkspace();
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
  };

  // Renders ONLY the bottom 4-tab workspace so switching tabs never flickers or reloads the live street map
  const drawBottomTabs = () => {
    clear(bottomTabsHost);
    const allLandmarks = getAllLandmarks();
    const prof = getProfileMetrics();
    const census = getCensusMetrics();
    const drops = normalizeDropsMap(getScheduledHubDrops());

    const zoneTabs = [
      { key: 'landmarks', label: `🏛️ Local Landmarks (${allLandmarks.length})` },
      { key: 'needs', label: '📊 Where Care Is Needed Most' },
      { key: 'scouts', label: '🧭 Neighborhood Care Leads' },
      { key: 'relief', label: '🌊 3-Wave Storm & Crisis Plan' }
    ];

    bottomTabsHost.appendChild(el('div', { class: 'stage-tabs block-gap-md' }, zoneTabs.map(zt =>
      el('button', {
        type: 'button',
        class: ui.zoneTab === zt.key ? 'btn btn-amber btn-sm' : 'btn btn-neutral btn-sm',
        text: zt.label,
        onClick: () => {
          ui.zoneTab = zt.key;
          drawBottomTabs();
        }
      })
    )));

    if (ui.zoneTab === 'landmarks') {
      const filterPills = el('div', { class: 'chip-row block-gap-sm' }, LANDMARK_FILTER_GROUPS.map(grp => {
        const active = ui.landmarkGroup === grp.id;
        const count = allLandmarks.filter(lm => matchLandmarkGroup(lm.category, grp.id)).length;
        return el('button', {
          type: 'button',
          class: 'chip-btn',
          'aria-pressed': String(active),
          text: `${grp.label} (${count})`,
          onClick: () => {
            ui.landmarkGroup = grp.id;
            drawBottomTabs();
          }
        });
      }));

      const filtered = allLandmarks.filter(lm =>
        matchLandmarkGroup(lm.category, ui.landmarkGroup) &&
        (!ui.landmarkQuery || `${lm.name} ${lm.category}`.toLowerCase().includes(ui.landmarkQuery.toLowerCase()))
      );

      const visibleSlice = ui.showAllLandmarks ? filtered : filtered.slice(0, 16);

      bottomTabsHost.appendChild(filterPills);
      bottomTabsHost.appendChild(el('div', { class: 'data-list block-gap-sm' }, visibleSlice.map(lm => {
        const sched = drops[lm.id];
        return el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: `${lm.icon || '🏛️'} ${lm.name}` }),
            el('div', { class: 'row-meta-pills' }, [
              el('span', { class: 'badge badge-harbor', text: lm.category }),
              el('span', { class: 'badge', text: lm.approxDist || 'Local Area' }),
              sched ? el('span', { class: 'badge badge-emerald', text: `Planned: ${sched.dateLabel}` }) : null
            ].filter(Boolean))
          ]),
          el('div', { class: 'stack-row' }, [
            lm.zeroNameBridge
              ? el('button', {
                  type: 'button',
                  class: 'btn btn-emerald btn-sm',
                  text: 'School Supply Bridge',
                  onClick: () => handlers.onSchoolBridge?.(lm)
                })
              : el('button', {
                  type: 'button',
                  class: 'btn btn-neutral btn-sm',
                  text: sched ? 'Update Visit / Drop' : 'Plan Encouragement Drop',
                  onClick: () => handlers.onScheduleDrop?.(lm)
                })
          ])
        ]);
      })));

      if (filtered.length > 16) {
        bottomTabsHost.appendChild(el('div', { class: 'stack-row block-gap-sm' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: ui.showAllLandmarks
              ? 'Show Compact List (Top 16)'
              : `Show All ${filtered.length} Mapped Landmarks`,
            onClick: () => {
              ui.showAllLandmarks = !ui.showAllLandmarks;
              drawBottomTabs();
            }
          })
        ]));
      }
    } else if (ui.zoneTab === 'needs') {
      bottomTabsHost.appendChild(el('div', { class: 'data-list block-gap-sm' }, [
        el('div', { class: 'data-row' }, [el('span', { text: 'Adults Feeling Isolated or Lacking Support (Public Health Baseline)' }), el('strong', { text: `${prof.lonelinessPct}% / ${prof.lackSupportPct}%` })]),
        el('div', { class: 'data-row' }, [el('span', { text: 'Households Facing Rent/Mortgage or Utility Strain' }), el('strong', { text: `${prof.housingInsecurityPct}% / ${prof.utilityThreatPct}%` })]),
        el('div', { class: 'data-row' }, [el('span', { text: 'Grocery Strain or Reliable Ride Barriers' }), el('strong', { text: `${prof.foodInsecurityPct}% / ${prof.transitBarrierPct}%` })]),
        el('div', { class: 'data-row' }, [el('span', { text: 'Local Households Without a Working Vehicle (U.S. Census)' }), el('strong', { text: Number(census.zeroVehicleHouseholds || 1480).toLocaleString() })]),
        el('div', { class: 'data-row' }, [el('span', { text: 'Adults Living With a Mobility or Health Limitation' }), el('strong', { text: `${prof.disabilityPct}%` })])
      ]));
    } else if (ui.zoneTab === 'scouts') {
      const reconHost = el('div', { class: 'block-gap-sm' });
      bottomTabsHost.appendChild(reconHost);
      renderReconPanel({ hostEl: reconHost, corridors });
    } else {
      const waveMentorHost = el('div', { class: 'block-gap-sm' });
      bottomTabsHost.appendChild(waveMentorHost);
      renderWaveAndMentorPanel({ hostEl: waveMentorHost, corridors });
    }
  };

  const drawMapWorkspace = () => {
    destroyActiveMap();
    clear(mapWorkspaceHost);

    const assets = getMemberAssetsSummary();
    const bridges = getCommunityBridgesSummary();
    const church3 = getChurchProfile3Axis();
    const ringMeta = getSettingReachRings(church3.setting);
    const drops = normalizeDropsMap(getScheduledHubDrops());
    const aidPartners = getAidPartners();
    const thinOrFullAid = aidPartners.filter(a => a.status !== 'Open');
    const allLandmarks = getAllLandmarks();
    const selectedHex = corridors.find(c => c.id === ui.selectedHexId) || corridors[0];
    const selectedHub = ui.selectedHubId ? allLandmarks.find(h => h.id === ui.selectedHubId) : null;
    const lowSignalActive = Boolean(window.__SPLICE_LOW_SIGNAL__ || state.lowSignal);

    const layerDefs = [
      { key: 'hubs', label: `1. Landmarks (${allLandmarks.length})` },
      { key: 'demographics', label: '2. Where Care Is Needed' },
      { key: 'readiness', label: '3. Nearby Helpers' },
      { key: 'isochrones', label: `4. Distance Rings (${ringMeta.ringLabels.join('/')})` },
      { key: 'storm', label: '5. Weather Watch' }
    ];

    const setVulnFloor = (nextVal) => {
      const y = window.scrollY;
      ui.vulnFloor = Math.max(0, Math.min(75, Math.round(Number(nextVal) / 5) * 5));
      drawMapWorkspace();
      window.scrollTo({ top: y, behavior: 'auto' });
    };

    const slider = el('input', {
      type: 'range',
      class: 'gis-slider',
      min: '0',
      max: '75',
      step: '5',
      value: String(ui.vulnFloor),
      'aria-label': 'Filter areas by care priority'
    });
    slider.addEventListener('change', () => setVulnFloor(slider.value));

    mapWorkspaceHost.appendChild(el('div', { class: 'gis-toolbar block-gap-sm' }, [
      el('div', { class: 'gis-layer-pills' }, layerDefs.map(ld =>
        el('button', {
          type: 'button',
          class: ui.layers[ld.key] ? 'btn btn-harbor btn-sm' : 'btn btn-neutral btn-sm',
          text: ui.layers[ld.key] ? `${ld.label} ✓` : ld.label,
          onClick: () => { ui.layers[ld.key] = !ui.layers[ld.key]; drawMapWorkspace(); }
        })
      )),
      el('div', { class: 'gis-slider-wrap' }, [
        el('span', { class: 'muted', text: `Focus Priority >= ${ui.vulnFloor}%` }),
        el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '-5%', 'aria-label': 'Lower priority filter', onClick: () => setVulnFloor(ui.vulnFloor - 5) }),
        slider,
        el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '+5%', 'aria-label': 'Raise priority filter', onClick: () => setVulnFloor(ui.vulnFloor + 5) })
      ])
    ]));

    mapWorkspaceHost.appendChild(el('details', { class: 'schematic-collapse' }, [
      el('summary', { class: 'schematic-summary', text: 'How to Read Map Colors (Green, Amber & Rose Areas)' }),
      el('div', { class: 'data-list block-gap-sm' }, [
        el('div', { class: 'data-row' }, [el('span', { text: 'Green Area: Steady helper coverage — great place to host Shared Dinner Tables and welcome new neighbors.' })]),
        el('div', { class: 'data-row' }, [el('span', { text: 'Amber Area: Higher share of solo seniors or tight-budget renters — helpful place for seasonal check-ins.' })]),
        el('div', { class: 'data-row' }, [el('span', { text: 'Rose Area ("Needs Helpers"): Higher practical need paired with fewer than 5 nearby church helpers — prioritize inviting a Neighborhood Care Squad.' })]),
        el('div', { class: 'data-row' }, [el('span', { text: 'Privacy Shield: Areas with fewer than 5 helpers or fewer than 11 active care requests display grouped ranges so individual homes are never identifiable.' })])
      ])
    ]));

    if (ui.viewMode === 'list') {
      const ranked = [...corridors]
        .filter(c => c.vulnerabilityScore >= ui.vulnFloor)
        .sort((a, b) => b.vulnerabilityScore - a.vulnerabilityScore);

      mapWorkspaceHost.appendChild(el('div', { class: 'data-list block-gap-sm' }, ranked.map(c => {
        const pc = formatPlusCode(c.lat, c.lng, c.city);
        const recTpl = templates.find(t => t.id === c.recommendedTemplateId) || templates[0];
        return el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: `${c.name} · Care Priority ${c.vulnerabilityScore}/100` }),
            el('p', { class: 'muted', text: `${c.acsSeniors} · ${c.acsRenters} · Requests: ${formatCoarseBand(c.careDemandBand, 11)} · Helpers: ${formatCoarseBand(c.helperBand, 5)} · Area Code: ${pc.shortLocal}` }),
            el('p', { class: 'muted', text: c.summary })
          ]),
          el('div', { class: 'stack-row' }, [
            c.isCareDesert ? el('span', { class: 'badge badge-rose', text: 'Needs Helpers' }) : el('span', { class: 'badge badge-emerald', text: 'Steady Coverage' }),
            el('button', {
              type: 'button',
              class: 'btn btn-amber btn-sm',
              text: 'Plan Care Here',
              onClick: () => recTpl && handlers.onLaunchMission?.(recTpl, c)
            })
          ])
        ]);
      })));
      return;
    }

    const schematicDetails = el('details', { class: 'schematic-collapse' }, [
      el('summary', { class: 'schematic-summary', text: 'Offline Area Map & Area Reference Codes (Works Without Signal)' })
    ]);

    if (lowSignalActive) {
      schematicDetails.open = true;
      mapWorkspaceHost.appendChild(el('div', {
        class: 'notice-bar notice-amber block-gap-sm',
        text: '1-Bar Rural Signal Mode active — street map tiles paused to save data. Using Offline Area Map below.'
      }));
      mapWorkspaceHost.appendChild(schematicDetails);
    } else {
      const streetStage = el('div', { class: 'tactical-map-stage' });
      mapWorkspaceHost.appendChild(streetStage);
      mapWorkspaceHost.appendChild(schematicDetails);

      activeMapCtrl = mountTacticalStreetMap({
        hostEl: streetStage,
        corridors: corridors.map(c => ({ ...c, vulnScore: c.vulnerabilityScore ?? c.vulnScore ?? 40 })),
        hubs: allLandmarks,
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
      'aria-label': 'Offline Neighborhood Care Area Map'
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
      svg.appendChild(svgEl('text', { class: 'gis-hub-label', x: 82, y: 58 }, ['❄ Winter Weather Watch']));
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
        'aria-label': `${hex.name}, care priority ${hex.vulnerabilityScore}`
      });
      const selectThis = () => { ui.selectedHubId = null; ui.selectedHexId = hex.id; drawMapWorkspace(); };
      poly.addEventListener('click', selectThis);
      poly.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectThis(); } });
      svg.appendChild(poly);

      svg.appendChild(svgEl('text', { class: 'gis-hex-label', x: hex.cx, y: hex.cy - 6 }, [hex.name.split(' / ')[0].slice(0, 18)]));
      svg.appendChild(svgEl('text', { class: 'gis-hex-sub', x: hex.cx, y: hex.cy + 10 }, [
        ui.layers.readiness && hex.isCareDesert ? 'NEEDS HELPERS' : `Priority ${hex.vulnerabilityScore}%`
      ]));
      svg.appendChild(svgEl('text', { class: 'gis-hex-sub', x: hex.cx, y: hex.cy + 24 }, [formatCoarseBand(hex.helperBand, 5).split(' ')[0] + ' helpers']));
    }

    if (ui.layers.hubs) {
      for (const h of baseHubs) {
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
        const openHub = () => { ui.selectedHubId = h.id; drawMapWorkspace(); };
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
        el('span', { class: 'badge badge-harbor', text: 'Public Community Landmark' }),
        sched ? el('span', { class: 'badge badge-emerald', text: `Planned ✓ (${sched.dateLabel})` }) : null
      ].filter(Boolean)));
      inspector.appendChild(el('strong', { text: `${selectedHub.icon} ${selectedHub.name}` }));
      inspector.appendChild(el('p', { class: 'muted', text: `Contact: ${selectedHub.contactRole} · Rhythm: ${selectedHub.rhythm}` }));
      inspector.appendChild(el('p', { text: selectedHub.actions }));
      inspector.appendChild(el('div', { class: 'stack-row' }, [
        selectedHub.zeroNameBridge
          ? el('button', { type: 'button', class: 'btn btn-emerald btn-sm', text: 'School Supply Bridge', onClick: () => handlers.onSchoolBridge?.(selectedHub) })
          : el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: sched ? 'Update Planned Drop' : 'Plan Encouragement Drop', onClick: () => handlers.onScheduleDrop?.(selectedHub) }),
        el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Back to Area Summary', onClick: () => { ui.selectedHubId = null; drawMapWorkspace(); } })
      ]));
    } else if (selectedHex) {
      const plus = formatPlusCode(selectedHex.lat, selectedHex.lng, selectedHex.city);
      const recTpl = templates.find(t => t.id === selectedHex.recommendedTemplateId) || templates[0];
      const hasMultilingual = /spanish|hmong|somali|multilingual/i.test(selectedHex.acsLanguages || '');

      inspector.appendChild(el('div', { class: 'stack-row' }, [
        el('span', { class: selectedHex.isCareDesert ? 'badge badge-rose' : 'badge badge-emerald', text: selectedHex.isCareDesert ? 'Needs More Helpers' : 'Steady Coverage' }),
        selectedHex.stormExposure ? el('span', { class: 'badge badge-amber', text: 'Winter Watch' }) : null
      ].filter(Boolean)));
      inspector.appendChild(el('strong', { text: selectedHex.name }));
      inspector.appendChild(el('p', { class: 'muted', text: selectedHex.summary }));

      inspector.appendChild(el('div', { class: 'data-list' }, [
        el('div', { class: 'data-row' }, [el('span', { text: 'Solo Seniors & Tight-Budget Renters' }), el('strong', { text: `${selectedHex.acsSeniors} · ${selectedHex.acsRenters}` })]),
        el('div', { class: 'data-row' }, [el('span', { text: 'Languages & Local Context' }), el('strong', { text: `${selectedHex.acsLanguages} · ${selectedHex.femaCrci}` })]),
        el('div', { class: 'data-row' }, [el('span', { text: 'Active Care Requests' }), el('strong', { text: formatCoarseBand(selectedHex.careDemandBand, 11) })]),
        el('div', { class: 'data-row' }, [el('span', { text: 'Nearby Church Helpers' }), el('strong', { text: `${formatCoarseBand(selectedHex.helperBand, 5)} · ${selectedHex.openTables} Tables · ${selectedHex.shedSnowblowers} Snowblowers` })]),
        el('div', { class: 'data-row' }, [el('span', { text: 'Language & Lodging Readiness' }), el('strong', { text: `${assets.aslSigners} ASL (${assets.certifiedAslInterpreters} Cert) · ${assets.motelOwners} Motel Partner` })])
      ]));

      if (hasMultilingual && bridges.length) {
        inspector.appendChild(el('div', {
          class: 'notice-bar notice-emerald',
          text: `Welcome Tip: Invite your ${bridges.slice(0, 3).join(', ')} cultural bridges to help welcome neighbors here.`
        }));
      }

      inspector.appendChild(el('div', { class: 'stack-row' }, [
        el('span', { class: 'muted', text: 'Offline Area Reference Code:' }),
        el('span', { class: 'plus-code-pill', text: plus.shortLocal }),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'Copy Code',
          onClick: () => {
            navigator.clipboard?.writeText(`${plus.full} (${plus.shortLocal})`).catch(() => {});
            showToast(`Copied Area Reference Code: ${plus.shortLocal}`);
          }
        })
      ]));

      if (thinOrFullAid.length) {
        inspector.appendChild(el('div', {
          class: 'notice-bar notice-amber',
          text: `Local Partner Capacity: ${thinOrFullAid.map(a => `${a.name} (${a.status})`).join(' · ')}`
        }));
      }

      inspector.appendChild(el('div', { class: 'stack-row' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: 'Plan Neighborhood Care Here →',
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
      text: 'Map attribution: OpenFreeMap © OpenMapTiles · Data from OpenStreetMap contributors.'
    }));
  };

  // Initial synchronous paint with 34+ local civic landmarks immediately available
  drawLiveWeatherBar();
  drawHeaderAndSnapshots();
  drawMapWorkspace();
  drawDecisions();
  drawBottomTabs();

  // Background enrichment: updates badges, landmark list, and live MapLibre pins in-place without remounting WebGL
  if (!window.__SPLICE_LOW_SIGNAL__ && !state.lowSignal) {
    Promise.allSettled([
      fetch(`/api/gis/weather?area=${encodeURIComponent(stCode)}`).then(r => (r.ok ? r.json() : null)),
      fetch('/api/gis/census').then(r => (r.ok ? r.json() : null)),
      fetch(`/api/gis/profile?zip=${encodeURIComponent(churchZip)}`).then(r => (r.ok ? r.json() : null)),
      fetch(
        `/api/gis/landmarks?zip=${encodeURIComponent(churchZip)}&state=${encodeURIComponent(stCode)}&lat=${encodeURIComponent(centerLat)}&lng=${encodeURIComponent(centerLng)}`
      ).then(r => (r.ok ? r.json() : null))
    ]).then(([wRes, cRes, pRes, lRes]) => {
      if (!card.isConnected) return;
      const w = wRes.status === 'fulfilled' ? wRes.value : null;
      const c = cRes.status === 'fulfilled' ? cRes.value : null;
      const p = pRes.status === 'fulfilled' ? pRes.value : null;
      const l = lRes.status === 'fulfilled' ? lRes.value : null;
      if (!w && !c && !p && !l) return;

      if (Array.isArray(l?.landmarks) && l.landmarks.length > 0) {
        idbSet(landmarkCacheKey, l.landmarks);
      }

      gisEnvCache = {
        w: w || gisEnvCache.w,
        c: c || gisEnvCache.c,
        p: p || gisEnvCache.p,
        l: (Array.isArray(l?.landmarks) && l.landmarks.length > 0) ? l : gisEnvCache.l
      };

      drawLiveWeatherBar();
      drawHeaderAndSnapshots();
      if (activeMapCtrl && typeof activeMapCtrl.updateHubs === 'function') {
        activeMapCtrl.updateHubs(getAllLandmarks());
      }
      drawBottomTabs();
    });
  }
}