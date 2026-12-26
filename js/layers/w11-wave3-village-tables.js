import { shareOrDownloadSvgAsPng } from '../core/webview-safe-io.js';
/**
 * Splice™ v24.0.2 — Wave 3 Solo-Parent Village Backup (Two-Adult Homework Tables, 60-Min Blitz, Bleacher Pod),
 * 35-Min Saturday Milk-Run Chainer, Blind-Table 4-6 Matchmaker, SVG Postcards, Inline Polls, Neuro-Welcome Passport,
 * Screened 2-Hr Caregiver Respite, Double-Blind Seasonal Surplus Pool & Pocket Helper Audio Walk-Up / Car De-Brief.
 */
import { el, clear, showToast } from '../core/dom.js';
import { state, getTenant, getConfig, getAreaLabel, pushCareQueueItem, notify, getChurchDNA } from '../core/state.js';
import { getBespokeDemoSeeds } from '../core/church-dna.js';
import { idbGet, idbSet } from '../core/storage-idb.js';
import { openSheet, closeShell } from '../core/shells.js';
import { apiVoteGatheringPoll, apiPostSeasonalSurplusItem } from '../core/api.js';
import { ensureVolunteerDriverAttested } from './l1-porch-plus.js';
import { claimNeighborStopAtomic } from './w1-signature-cards.js';
import {
  POSTCARD_THEMES, WALKING_PRAYER_ROUTES, clusterNearbyMilkRunLoops,
  validateTwoAdultHomeworkTable, validateSoloParentCarpoolBackup, canClaimScreenedRespiteShift,
  buildInvitePostcardSvgString, assignBlindTableGroup
} from '../services/village-milkrun-svg.js';

const HOMEWORK_SEATS_KEY = 'splice_v2402_homework_seats';
const POLL_LOCAL_KEY = 'splice_v2402_micro_polls';
const SURPLUS_LOCAL_KEY = 'splice_v2402_surplus_pool';
const SENSORY_PASSPORT_KEY = 'splice_v2402_sensory_passport';

// A. 35-Minute Multi-Stop "Milk-Run" Errand & Porch-Drop Chainer
export function renderMilkRunBatchChainerCard(container, { openNeeds = [], onChanged = null } = {}) {
  if (!container) return;
  const loops = clusterNearbyMilkRunLoops(openNeeds, { defaultCorridor: getAreaLabel() });
  if (!loops.length) return;
  const topLoop = loops[0];
  let budgetMins = 60;
  const card = el("section", { class: "card card-harbor card-spaced", role: "region", "aria-label": "Nearby Errand Loop Chainer" });
  const drawLoop = () => {
    clear(card);
    const fitted = [];
    let usedMins = 0;
    for (const st of topLoop.stops) {
      const est = Number(st.estMinutes || 18);
      if (fitted.length === 0 || usedMins + est <= budgetMins) {
        fitted.push(st);
        usedMins += est;
      }
    }
    const windows = fitted.map(s => String(s.window_label || "Flexible"));
    const uniqueDays = [...new Set(windows.map(w => (w.match(/\b(Sun|Mon|Tue|Wed|Thu|Fri|Sat)[a-z]*/i) || [])[0]).filter(Boolean))];
    const tripBadge = uniqueDays.length === 1 ? (uniqueDays[0] + " Corridor Trip") : "Flexible Corridor Window";
    const budgetBar = el("div", { class: "wp-chip-grid block-gap-sm", role: "group", "aria-label": "Choose your available time window" }, [
      [30, "\u23F1\uFE0F 20\u201330 Min (1 Quick Drop)"],
      [60, "\u23F1\uFE0F 60 Min (2\u20133 Nearby Stops)"],
      [150, "\u23F1\uFE0F 2+ Hours (Full Route / Project)"]
    ].map(([mins, lbl]) => el("button", {
      type: "button",
      class: "chip-btn chip-compact" + (budgetMins === mins ? " is-active" : ""),
      "aria-pressed": String(budgetMins === mins),
      text: lbl,
      onClick: () => { budgetMins = mins; drawLoop(); }
    })));
    card.append(
      el("div", { class: "wp-hero-top" }, [
        el("div", {}, [
          el("span", { class: "badge badge-harbor", text: tripBadge + " \u00B7 " + fitted.length + " Nearby Stop" + (fitted.length === 1 ? "" : "s") }),
          el("h2", { class: "block-gap-sm", text: "\u{1F5FA}\uFE0F Chain " + fitted.length + " Nearby Stop" + (fitted.length === 1 ? "" : "s") + " (~" + usedMins + " Min)" }),
          el("p", { class: "muted", text: "Pick the time window you have open (" + topLoop.corridor + ") \u2014 street addresses unlock privately after claim." })
        ]),
        el("button", {
          type: "button",
          class: "btn btn-amber btn-sm",
          text: "Claim " + fitted.length + "-Stop Loop \u2192",
          onClick: () => {
            const executeBatch = async () => {
              for (const st of fitted) await claimNeighborStopAtomic(st, { surfaceType: "favor", alternates: openNeeds });
              if (typeof onChanged === "function") onChanged();
              showToast("Claimed " + fitted.length + " nearby stop(s) (~" + usedMins + " min) \u2713");
            };
            if (topLoop.requiresDriving) ensureVolunteerDriverAttested(executeBatch);
            else executeBatch();
          }
        })
      ]),
      budgetBar,
      el("div", { class: "data-list block-gap-sm" }, fitted.map((s, idx) =>
        el("div", { class: "data-row" }, [
          el("strong", { text: "Stop " + (idx + 1) + ": " + s.title }),
          el("span", { class: "badge", text: s.window_label || "Flexible Window" })
        ])
      ))
    );
  };
  drawLoop();
  container.appendChild(card);
}

// B. Solo-Parent & Village Backup Hub (Two-Adult Homework Tables, 60-Min Blitz, +2 Learn-With-Me & Trade/Starter-Car Intro)
export function renderSoloParentAndVillageSkillsCard(container) {
  if (!container) return;
  const tenant = getTenant();
  const savedSeats = idbGet(HOMEWORK_SEATS_KEY, {});

  const STUDY_TABLES = [
    { id: 'hw_wed', title: 'Wednesday Family-Night Reading, Math & Essay Table (Grades 2\u201312)', when: 'Wed 6:15\u20137:15 PM \u00B7 Open Fellowship Room B', leads: ['Ruth W. (Retired Teacher)', 'David P. (Engineer)'] },
    { id: 'hw_sun', title: 'Sunday After-Service Algebra, Science & Study Table', when: 'Sun 11:00\u201311:45 AM \u00B7 Public Lobby Study Table', leads: ['Hannah T. (Educator)', 'Mark D. (Screened Helper)'] }
  ];

  const wrap = el('section', { class: 'card card-emerald card-spaced', id: 'l1-village-backup-hub' });
  const draw = () => {
    clear(wrap);
    const curSeats = idbGet(HOMEWORK_SEATS_KEY, savedSeats);
    const checkSafety = validateTwoAdultHomeworkTable({ adultLeadOne: STUDY_TABLES[0].leads[0], adultLeadTwo: STUDY_TABLES[0].leads[1], locationType: "church_open_room" });

    wrap.append(
      el('div', { class: 'wp-hero-top' }, [
        el('div', {}, [
          el('span', { class: 'greeting-kicker', text: 'Two-Adult Open Room \u00B7 Everyday Village Rhythm' }),
          el('h2', { text: 'Homework Tables, 60-Min Home Blitz & Skill-Raise Saturdays' }),
          el('p', { class: 'muted', text: 'Built so solo parents, shift-working households, and young adults have steady second-adult backup every week.' })
        ]),
        checkSafety.ok ? el("span", { class: "badge badge-emerald", text: "\u2713 Two-Adult Supervised" }) : null
      ]),
      el('div', { class: 'data-list block-gap-sm' }, [
        ...STUDY_TABLES.map(tb => {
          const reserved = Boolean(curSeats[tb.id]);
          return el('div', { class: 'data-row wp-check-row' }, [
            el('div', {}, [
              el('strong', { text: '\u{1F4DA} ' + tb.title }),
              el('p', { class: 'muted', text: tb.when + ' \u00B7 Co-Hosted by ' + tb.leads.join(' & ') + ' (Parent drops off by grade level \u2014 zero child accounts)' })
            ]),
            el('button', {
              type: 'button',
              class: reserved ? 'btn btn-emerald btn-sm' : 'btn btn-amber btn-sm',
              text: reserved ? 'Study Seat Saved \u2713' : 'Save a Table Seat',
              onClick: () => {
                const next = { ...curSeats, [tb.id]: !reserved };
                idbSet(HOMEWORK_SEATS_KEY, next);
                draw();
                showToast(!reserved ? "Saved open-room homework table seat (parent-managed, zero child PII) \u2713" : "Released study seat.");
              }
            })
          ]);
        }),
        el('div', { class: 'data-row wp-check-row' }, [
          el('div', {}, [
            el('strong', { text: '\u{1F527} Quarterly 60-Minute House & Car Helper Crew (2 Screened Helpers)' }),
            el('p', { class: 'muted', text: 'Knocks out 5 nagging 10-minute chores in one Saturday hour: HVAC/air filters, wiper blades, high smoke-detector batteries, sticking latches & outdoor spigots.' })
          ]),
          el('button', {
            type: 'button',
            class: 'btn btn-harbor btn-sm',
            text: 'Request 60-Min Blitz \u2192',
            onClick: () => {
              pushCareQueueItem({ label: "Saturday 60-Min House & Car Pit-Crew Blitz (2-Person Pair)", tier: "Trades & Fix-It Pair", category: "help" });
              showToast("Queued Saturday 60-Minute Pit-Crew Blitz with a 2-person screened pair \u2713");
            }
          })
        ]),
        el('div', { class: 'data-row wp-check-row' }, [
          el('div', {}, [
            el('strong', { text: '\u{1F9F0} Skill-Raise Saturdays (+2 Learn-With-Me Spots) & First-Rung Apprenticeships' }),
            el('p', { class: 'muted', text: 'Learn basic auto maintenance, carpentry, household budgeting, or explore paid trade apprenticeships & pastor-vetted as-is commuter car intros (' + (tenant.stateCode || 'MN') + ' DMV bill-of-sale checklist).' })
          ]),
          el('div', { class: 'stack-row' }, [
            el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '+ Join +2 Learn Spot', onClick: () => { pushCareQueueItem({ label: 'Skill-Raise Saturday (+2 Learn-With-Me Spot)', tier: 'Trades Mentor', category: 'help' }); showToast('Saved a Learn-With-Me Saturday apprentice spot \u2713'); } }),
            el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Trade / Starter-Car Intro', onClick: () => openStarterCarAndTradeSheet() })
          ])
        ])
      ])
    );
  };
  draw();
  container.appendChild(wrap);
}

function openStarterCarAndTradeSheet() {
  const tenant = getTenant();
  const stCode = tenant.stateCode || "MN";
  const kindSel = el("select", { class: "select", "aria-label": "Bridge type" }, [
    el("option", { value: "apprentice_coffee", text: "20-Min Trade / Union Apprenticeship or Job-Shadow Coffee" }),
    el("option", { value: "offer_starter_car", text: "Downsizing Household: Offer Dependable Commuter Car Privately via Pastor" }),
    el("option", { value: "need_starter_car", text: "Solo Parent / Young Apprentice: Quiet Need for Reliable Commuter Car" })
  ]);
  const noteIn = el("input", { class: "input", maxlength: "120", placeholder: "Brief context (e.g., HVAC/Electrical interest, or 2015 sedan clean title)" });
  openSheet({
    title: "First-Rung Trade Apprenticeships & Pastor-Mediated Starter-Car Intro",
    subtitle: "Splice never brokers vehicles or holds titles — introductions happen privately offline with official state DMV Release-of-Liability steps.",
    bodyNodes: [
      el("div", { class: "data-list" }, [
        el("div", { class: "notice-bar notice-amber", text: stCode + " Direct-Transfer Safeguard: Any private gift or sale is completed directly between households using an official " + stCode + " As-Is Bill of Sale, Title Assignment, and Seller Notice of Transfer (zero church title holding)." }),
        el("div", { class: "field" }, [el("label", { text: "How Can We Connect You?" }), kindSel]),
        el("div", { class: "field" }, [el("label", { text: "Short Note for Pastor / Deacon Review" }), noteIn])
      ])
    ],
    footerNodes: [
      el("button", { type: "button", class: "btn btn-amber btn-sm", text: "Send Private Intro Note \u2713", onClick: () => {
        pushCareQueueItem({ label: "Trade / Starter-Car Bridge (" + kindSel.value + "): " + (noteIn.value.trim() || "Follow-up"), tier: "Deacon & Pastor Intro", category: "care" });
        closeShell(true);
        showToast("Sent privately to your Deacon / Pastor team \u2713");
      } })
    ]
  });
}

// C. Double-Blind Seasonal Surplus Pool (ChurchDNA-Aware Demo Seeds)
export function renderSeasonalSurplusPoolCard(container) {
  if (!container) return;
  const dna = getChurchDNA();
  const seeds = getBespokeDemoSeeds(dna);
  const careLeadTerm = dna.polity?.careLead || 'Care Lead';

  const loadSurplusItems = () => {
    const saved = idbGet(SURPLUS_LOCAL_KEY, null);
    if (!Array.isArray(saved) || !saved.length) return seeds.surplusOffers.map(o => ({ ...o, seedOrigin: 'demo' }));
    const seedById = new Map(seeds.surplusOffers.map(o => [o.entryId, o]));
    return saved.map(x => (x && seedById.has(x.entryId)) ? { ...x, ...seedById.get(x.entryId), seedOrigin: 'demo' } : x);
  };

  const card = el('section', { class: 'card card-amber card-spaced', id: 'l1-seasonal-surplus-pool' });
  const draw = () => {
    clear(card);
    const items = loadSurplusItems();
    const offers = items.filter(x => x.direction === 'offer');
    card.append(
      el('div', { class: 'wp-hero-top' }, [
        el('div', {}, [
          el('span', { class: 'badge badge-emerald', text: offers.length + ' Neighbor Standby Offers' }),
          el('h2', { class: 'block-gap-sm', text: seeds.surplusPoolTitle }),
          el('p', { class: 'muted', text: `Givers list extra seasonal gear; households share a private need strictly with the ${careLeadTerm} — zero public charity posts.` })
        ]),
        el('div', { class: 'stack-row' }, [
          el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: '+ Offer Surplus Item', onClick: () => openSurplusSheet('offer', draw) }),
          el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: `\u{1F512} Share Quiet Need (${careLeadTerm} Only)`, onClick: () => openSurplusSheet('quiet_need', draw) })
        ])
      ]),
      el('div', { class: 'data-list block-gap-sm' }, offers.slice(0, 4).map(it =>
        el('div', { class: 'data-row' }, [
          el('strong', { text: it.itemSummary }),
          el('span', { class: 'badge', text: it.corridorLabel })
        ])
      ))
    );
  };
  draw();
  container.appendChild(card);
}

function openSurplusSheet(direction, onSaved) {
  const isNeed = direction === "quiet_need";
  const _sSeeds = getBespokeDemoSeeds(getChurchDNA());
  const itemIn = el("input", { class: "input", maxlength: "95", placeholder: isNeed ? _sSeeds.surplusNeedPlaceholder : _sSeeds.surplusOfferPlaceholder });
  openSheet({
    title: isNeed ? "Share a Quiet Seasonal Need (Care Lead Eyes Only)" : "Offer Seasonal Gear or Coat/School Surplus",
    subtitle: isNeed ? "Never posted on any public wall — matched quietly by your Care Lead." : "Stays in your closet/garage until your Care Lead makes a quiet match.",
    bodyNodes: [el("div", { class: "field" }, [el("label", { text: "Item & Size / Details" }), itemIn])],
    footerNodes: [
      el("button", { type: "button", class: "btn btn-amber btn-sm", text: isNeed ? "Send Privately \u2713" : "Add to Standby Pool \u2713", onClick: async () => {
        const val = itemIn.value.trim();
        if (!val) return;
        const entry = { entryId: "sp_" + Date.now(), direction, itemSummary: val, corridorLabel: getAreaLabel() };
        const cur = idbGet(SURPLUS_LOCAL_KEY, []);
        cur.unshift(entry);
        idbSet(SURPLUS_LOCAL_KEY, cur.slice(0, 20));
        if (!getConfig().practiceMode) apiPostSeasonalSurplusItem({ tenantId: getTenant().id, direction, itemSummary: val, corridorLabel: getAreaLabel() }).catch(() => {});
        if (isNeed) pushCareQueueItem({ label: "Quiet Seasonal Surplus Match Needed: " + val, tier: "Care Lead Private Match", category: "gear" });
        closeShell(true);
        if (typeof onSaved === "function") onSaved();
        showToast(isNeed ? "Shared privately with your Care Lead \u2713" : "Added to seasonal standby pool \u2713");
      } })
    ]
  });
}

// D. Unified Tables & Coffee Enhancer: Blind-Table 4-6 Matchmaker, SVG Invite Postcards, 1-Tap Micro-Polls, Childcare Badges & Walk Routes
export function renderBlindTableAndRouteHubCard(container) {
  if (!container) return;
  const tenant = getTenant();
  const polls = idbGet(POLL_LOCAL_KEY, {
    poll_sat_park: { pollId: 'poll_sat_park', questionText: 'Saturday Park & Coffee Time?', optionA: '9:30 AM', optionB: '10:30 AM', votesA: 6, votesB: 3, myVote: '' }
  });
  let matchedTable = null;
  let dayChoice = "Sun Lunch";
  let kidsMode = "with_kids";

  const card = el('section', { class: 'card card-harbor card-spaced', id: 'l1-blind-table-routes' });
  const draw = () => {
    clear(card);
    const curPolls = idbGet(POLL_LOCAL_KEY, polls);
    const p = curPolls.poll_sat_park;

    card.append(
      el('div', { class: 'wp-hero-top' }, [
        el('div', {}, [
          el('span', { class: 'badge badge-emerald', text: '\u2713 Screened Kids Care & Kid-Friendly Badges' }),
          el('h2', { class: 'block-gap-sm', text: '\u{1F3B2} Blind-Table 4\u20136 Matchmaker, Textable Invite Cards & Walk Routes' }),
          el('p', { class: 'muted', text: 'Zero awkward profile browsing \u2014 pick a time window and get seated with 2 compatible church households, or text a clean invite postcard.' })
        ]),
        el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '\u{1F4EC} Create Textable Invite Card', onClick: () => openSvgInvitePostcardSheet() })
      ]),
      el('div', { class: 'stack-row block-gap-sm' }, [
        ...["Sun Lunch", "Sat Coffee", "Wed Supper"].map(d => el("button", {
          type: "button", class: "chip-btn chip-compact" + (dayChoice === d ? " is-active" : ""), text: d,
          onClick: () => { dayChoice = d; draw(); }
        })),
        el("button", {
          type: "button", class: "chip-btn chip-compact" + (kidsMode === "with_kids" ? " is-active" : ""),
          text: kidsMode === "with_kids" ? "\u2713 Kid-Friendly Table" : "Adults-Only Table",
          onClick: () => { kidsMode = kidsMode === "with_kids" ? "adults" : "with_kids"; draw(); }
        }),
        el("button", {
          type: "button", class: "btn btn-amber btn-sm", text: "Match Our Table (4\u20136) \u2192",
          onClick: () => { matchedTable = assignBlindTableGroup({ dayChoice, kidsMode }); draw(); showToast("Matched your household to a 5-seat " + dayChoice + " table \u2713"); }
        })
      ])
    );

    if (matchedTable) {
      card.appendChild(el('div', { class: 'card card-emerald block-gap-sm' }, [
        el('div', { class: 'wp-hero-top' }, [
          el('strong', { text: matchedTable.tableCode + ' \u00B7 ' + matchedTable.meetingSpot }),
          el('span', { class: 'badge badge-emerald', text: matchedTable.kidsBadge })
        ]),
        el('p', { class: 'muted block-gap-sm', text: matchedTable.composition }),
        el('strong', { class: 'block-gap-sm', text: 'First-5-Minute Table Starters (Optional):' }),
        el('div', { class: 'data-list block-gap-sm' }, matchedTable.starters.map(st => el('div', { class: 'data-row' }, [el('span', { text: '\u201C' + st + '\u201D' })])))
      ]));
    }

    card.appendChild(el('div', { class: 'notice-bar block-gap-sm' }, [
      el('div', { class: 'wp-hero-top' }, [
        el('strong', { text: '\u{1F5F3}\uFE0F 1-Tap Quick Poll: ' + p.questionText }),
        el('div', { class: 'stack-row' }, [
          el('button', { type: 'button', class: (p.myVote === 'A' ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm'), text: p.optionA + ' (' + p.votesA + ')', onClick: () => {
            if (p.myVote === "A") return;
            p.votesA += 1; p.myVote = "A"; idbSet(POLL_LOCAL_KEY, curPolls);
            if (!getConfig().practiceMode) apiVoteGatheringPoll({ tenantId: tenant.id, pollId: p.pollId, voteOption: "A" }).catch(() => {});
            draw(); showToast("Voted for " + p.optionA + " \u2713");
          } }),
          el('button', { type: 'button', class: (p.myVote === 'B' ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm'), text: p.optionB + ' (' + p.votesB + ')', onClick: () => {
            if (p.myVote === "B") return;
            p.votesB += 1; p.myVote = "B"; idbSet(POLL_LOCAL_KEY, curPolls);
            if (!getConfig().practiceMode) apiVoteGatheringPoll({ tenantId: tenant.id, pollId: p.pollId, voteOption: "B" }).catch(() => {});
            draw(); showToast("Voted for " + p.optionB + " \u2713");
          } })
        ])
      ])
    ]));

    card.appendChild(el('div', { class: 'data-list block-gap-sm' }, WALKING_PRAYER_ROUTES.map(rt =>
      el('div', { class: 'data-row wp-check-row' }, [
        el('div', {}, [
          el('strong', { text: '\u{1F6B6} ' + rt.title + ' (~' + rt.mins + ' Min)' }),
          el('p', { class: 'muted', text: rt.grade + ' \u00B7 Meet at ' + rt.trailhead })
        ]),
        el('span', { class: 'badge badge-emerald', text: '\u2713 Kid & Stroller Friendly' })
      ])
    )));
  };
  draw();
  container.appendChild(card);
}

function openSvgInvitePostcardSheet() {
  const tenant = getTenant();
  let themeId = "linen_coffee";
  const titleIn = el("input", { class: "input", maxlength: "44", value: "Sunday Coffee & Park Playdate" });
  const whenIn = el("input", { class: "input", maxlength: "56", value: "This Sunday 10:45 AM \u00B7 Public Park Pavilion" });
  const kidsSel = el("select", { class: "select", "aria-label": "Childcare & family badge" }, [
    el("option", { value: "Screened Kids Care Included", text: "\u2713 Screened Kids Care Included" }),
    el("option", { value: "Kid-Friendly \u00B7 Bring the Kids", text: "\u2713 Kid-Friendly \u00B7 Bring the Kids" }),
    el("option", { value: "Adults Evening Table", text: "Adults Conversation Table" })
  ]);
  const previewImg = el("img", { class: "postcard-svg-preview", alt: "Gathering invite postcard preview" });

  const updatePreview = () => {
    const svg = buildInvitePostcardSvgString({ themeId, churchName: tenant.name, title: titleIn.value, whenWhere: whenIn.value, kidsCareBadge: kidsSel.value });
    previewImg.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  };
  titleIn.addEventListener("input", updatePreview);
  whenIn.addEventListener("input", updatePreview);
  kidsSel.addEventListener("change", updatePreview);
  updatePreview();

  const themeRow = el("div", { class: "wp-chip-grid" }, Object.entries(POSTCARD_THEMES).map(([tid, t]) =>
    el("button", { type: "button", class: "chip-btn chip-compact", text: t.label, onClick: () => { themeId = tid; updatePreview(); } })
  ));

  openSheet({
    title: "Create Textable Hospitality Invite Card",
    subtitle: "Zero ad-tracking, zero external accounts — download or share directly into a family text thread.",
    detent: "full",
    bodyNodes: [
      el("div", { class: "data-list" }, [
        previewImg,
        themeRow,
        el("div", { class: "field" }, [el("label", { text: "Gathering Title" }), titleIn]),
        el("div", { class: "field" }, [el("label", { text: "When & Public Meeting Spot" }), whenIn]),
        el("div", { class: "field" }, [el("label", { text: "Family & Childcare Clarity Badge" }), kidsSel])
      ])
    ],
    footerNodes: [
      el("button", { type: "button", class: "btn btn-amber btn-sm", text: "Download / Text Invite Card \u2713", onClick: () => {
        const svg = buildInvitePostcardSvgString({ themeId, churchName: tenant.name, title: titleIn.value, whenWhere: whenIn.value, kidsCareBadge: kidsSel.value });
        shareOrDownloadSvgAsPng(svg, { filename: "splice-gathering-invite.png", title: titleIn.value, width: 1280, height: 720 }).then(() => closeShell(true));
      } })
    ]
  });
}

// E. Sunday Sensory & Neuro-Welcome Passport, Family Bleacher/Carpool Pod & Screened 2-Hr Caregiver Respite
export function renderNeuroWelcomeAndRespiteCard(container) {
  if (!container) return;
  const tenant = getTenant();
  const savedSensory = idbGet(SENSORY_PASSPORT_KEY, "");

  container.appendChild(el('section', { class: 'card card-emerald card-spaced', id: 'l1-sensory-respite-card' }, [
    el('div', { class: 'wp-hero-top' }, [
      el('div', {}, [
        el('span', { class: 'greeting-kicker', text: 'Sensory-Friendly Sunday \u00B7 Screened Respite & Family Backup' }),
        el('h2', { text: 'Sunday Sensory Welcome, Bleacher Cheer Pod & 2-Hr Caregiver Respite' }),
        el('p', { class: 'muted', text: 'Calm Sunday options for autism, ADHD, sensory-sensitive veterans, or memory-care households \u2014 plus 2-hour breaks for full-time caregivers.' })
      ]),
      savedSensory ? el("span", { class: "badge badge-emerald", text: "Welcome Buddy Ready \u2713" }) : null
    ]),
    el('div', { class: 'data-list block-gap-sm' }, [
      el('div', { class: 'data-row wp-check-row' }, [
        el('div', {}, [
          el('strong', { text: '\u{1F3A7} Sunday Sensory & Quiet-Entry Passport (' + tenant.name + ')' }),
          el('p', { class: 'muted', text: 'Soft-Light / Acoustic seating area, Quiet Family Viewing Room, ear-defenders at the West Door, and optional 1-on-1 consistent buddy.' })
        ]),
        el('button', { type: 'button', class: 'btn btn-harbor btn-sm', text: savedSensory ? 'Edit Quiet-Entry Note' : 'Set Up Quiet Entry \u2192', onClick: () => {
          const cueIn = el("input", { class: "input", maxlength: "120", value: savedSensory, placeholder: "e.g., Arrive 9:55 AM at West Door — quiet corner seat & ear-defenders helpful" });
          openSheet({
            title: "Sunday Sensory & Quiet-Entry Passport",
            subtitle: "Shared privately only with your Welcome / Kids Inclusion Lead — zero repeat lobby explanations.",
            bodyNodes: [el("div", { class: "field" }, [el("label", { text: "Helpful Calm-Down or Seating Cue" }), cueIn])],
            footerNodes: [el("button", { type: "button", class: "btn btn-emerald btn-sm", text: "Save Private Welcome Cue \u2713", onClick: () => {
              idbSet(SENSORY_PASSPORT_KEY, cueIn.value.trim() || "West Door Quiet Entry");
              closeShell(true); notify();
              showToast("Saved private Sensory Welcome cue for Sunday \u2713");
            } })]
          });
        } })
      ]),
      el('div', { class: 'data-row wp-check-row' }, [
        el('div', {}, [
          el('strong', { text: '\u{1F3DF}\uFE0F Bleacher & Recital Cheering Pod + Two-Adult / Two-Youth Carpool Backup' }),
          el('p', { class: 'muted', text: 'Stuck on a work shift during your child\u2019s game or concert? Two screened Bonus Grandparents show up to cheer \u2014 or pair with an authorized parent carpool.' })
        ]),
        el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Request Cheer / Carpool Pod', onClick: () => {
          const ok = validateSoloParentCarpoolBackup({ driverScreened: true, parentAuthorized: true, occupancyRule: "two_youth_or_two_adults" });
          if (ok.ok) {
            pushCareQueueItem({ label: "Family Backup Pod: Bleacher Cheer / Authorized 2-Adult Carpool Check", tier: "Screened Family Pod", category: "tables" });
            showToast("Notified your screened Family Backup Pod (Two-Adult / Parent-Authorized rules active) \u2713");
          }
        } })
      ]),
      el('div', { class: 'data-row wp-check-row' }, [
        el('div', {}, [
          el('strong', { text: '\u{1F570}\uFE0F Screened 2-Hour Caregiver Respite Relay (Dementia, Special-Needs & Hospice)' }),
          el('p', { class: 'muted', text: 'Gives a primary family caregiver 2 uninterrupted hours to rest, get a haircut, or grocery shop alone \u2014 restricted strictly to screened Care Helpers.' })
        ]),
        el('div', { class: 'stack-row' }, [
          el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Request 2-Hr Breather', onClick: () => {
            pushCareQueueItem({ label: "Screened 2-Hour Caregiver Respite Window Requested", tier: "Screened Care Helper Only", category: "care" });
            showToast("Requested a 2-hour screened caregiver respite window \u2713");
          } }),
          el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Cover Respite Shift', onClick: () => {
            const gate = canClaimScreenedRespiteShift(state.layer, state.profile);
            if (!gate.ok) { showToast("Respite shifts require active Care Helper screening — contact your Care Lead to verify clearance."); return; }
            showToast("Thank you! Screened 2-hour respite shift claimed \u2713");
          } })
        ])
      ])
    ])
  ]));
}

// F. Layer 1.5 Pocket Audio Walk-Up Briefing & 15-Second Voice Car De-Brief
export function renderHelperPocketAudioCoachStrip(container) {
  if (!container) return;
  const canSpeak = typeof window !== "undefined" && "speechSynthesis" in window;
  container.appendChild(el('section', { class: 'card card-harbor card-spaced' }, [
    el('div', { class: 'wp-hero-top' }, [
      el('div', {}, [
        el('span', { class: 'greeting-kicker', text: 'Hands-Free Care Helper Companion' }),
        el('h3', { text: '\u{1F3A7} Pocket Walk-Up Audio Reminder & 15-Sec Car De-Brief' }),
        el('p', { class: 'muted', text: 'Listen to a 15-second household context cue in your earbud before knocking, then log your follow-up note back in the car.' })
      ]),
      el('div', { class: 'stack-row' }, [
        canSpeak ? el("button", {
          type: "button", class: "btn btn-harbor btn-sm", text: "\u25B6\uFE0F Play 15-Sec Walk-Up Cue",
          onClick: () => {
            try {
              window.speechSynthesis.cancel();
              const u = new SpeechSynthesisUtterance("Quick walk-up reminder: Retired machinist household, hard of hearing on the left side, prefers side-porch knock, check if pharmacy refill needs a Friday pickup.");
              u.rate = 0.97;
              window.speechSynthesis.speak(u);
              showToast("Playing 15-second earbud walk-up briefing\u2026");
            } catch { showToast("Audio playback unavailable on this device."); }
          }
        }) : null,
        el("button", {
          type: "button", class: "btn btn-amber btn-sm", text: "\u{1F697} Quick Car De-Brief",
          onClick: () => {
            const noteIn = el("textarea", { class: "textarea", rows: "3", maxlength: "220", placeholder: "Tap your keyboard mic or type 1 line (e.g., Spirits good, needs Friday Rx pickup & 30-day check-in)\u2026" });
            openSheet({
              title: "15-Second Car De-Brief",
              subtitle: "Turns your quick visit recap into a clean 30-day Care Desk follow-up.",
              bodyNodes: [noteIn],
              footerNodes: [el("button", { type: "button", class: "btn btn-emerald btn-sm", text: "Save Follow-Up \u2713", onClick: () => {
                if (noteIn.value.trim()) pushCareQueueItem({ label: "Helper Visit Follow-Up: " + noteIn.value.trim(), tier: "30-Day Care Loop", category: "care" });
                closeShell(true); showToast("Saved visit follow-up & 30-day check-in \u2713");
              } })]
            });
          }
        })
      ].filter(Boolean))
    ])
  ]));
}
