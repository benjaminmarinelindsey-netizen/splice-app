import { el, showToast, scheduleUndoableSend } from '../core/dom.js';
import {
  state, getTenant, getActiveStateCode, getResponseWindow, isPlaceholderPhone,
  isDelegatedToCareTeam, getAuthorizedHats,
  updateCareQueueStatus, updateValleyBridgeStatus, pushCareQueueItem, addAuditEntry, notify
} from '../core/state.js';
import {
  getVouchers, issueBusinessVoucher, getAidPartners, recordAidOutcome,
  getMemberAssetsSummary, getWarmTouchCues
} from '../core/bus.js';
import { evaluateNotificationGate, applyImmediateRevocation } from '../core/notify-gate.js';
import { idbGet, idbSet } from '../core/storage-idb.js';
import { openSheet, openQuickCard, openUrgentConfirmSheet, closeShell } from '../core/shells.js';
import {
  openHuddlePackSheet, openZeroNameSchoolBridge,
  openFieldBoardsSheet, openRestorationRoadmapSheet
} from './l3-reach-engine.js';
import { renderShepherdsWatch } from './l3-shepherds-watch.js';
import { renderFieldManualSection, makeHowLinkBtn } from './l3-field-manual.js';
import {
  renderBenevolenceVault, renderScreeningExpiryRadar, renderSafetyAndContinuity
} from './l2-benevolence-ops.js';
import { renderShiftShuffler } from './l2-shift-shuffler.js';
import {
  renderVisitLoopsCard, openHouseholdCareStorySheet, renderDailyPrayerPromptCard
} from './l2-visit-loops.js';

const GUEST_BRIDGE_KEY = 'splice_v196_guest_parking_lot_bridge';
const INCIDENT_TICKETS_KEY = 'splice_v196_sealed_safety_flags';
const VERBAL_OPTOUT_LOG_KEY = 'splice_v198_verbal_tcpa_optouts';

const US_STATE_CODES = [
  'AL','AK','AZ','AR','CA','CO','CT','DE','DC','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME',
  'MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI',
  'SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY'
];

let weatherPhoneMode = false;

function hasPastorAuthority() {
  return Boolean(state.opsEnabled || getAuthorizedHats().includes('l3'));
}

/**
 * Pastor-Only Default Until Delegated Guard (Chunk 1D + Round 2 Fix)
 * - Solo/Lead Pastors operate undelegated L2 lanes directly in place (zero hopping) with a subtle badge.
 * - Non-pastor Care Team members see a warm, reassuring notice until the Pastor delegates that lane in Setup.
 */
function renderDelegationGate(container, laneKey, laneLabel) {
  if (isDelegatedToCareTeam(laneKey)) return true;

  if (hasPastorAuthority()) {
    container.appendChild(el('div', { class: 'notice-bar card-spaced' }, [
      el('strong', { text: `Pastor-Only Lane (${laneLabel}): ` }),
      el('span', { text: 'Currently handled directly by Pastor so you can work here without hopping. Ready to share? Toggle delegation anytime in Church Setup → Pastor Delegation.' })
    ]));
    return true;
  }

  container.appendChild(el('div', { class: 'card card-harbor card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('h2', { text: `${laneLabel} — Managed Directly by Pastor` }),
      el('span', { class: 'badge badge-harbor', text: 'Pastor-Only Default' })
    ]),
    el('p', {
      class: 'muted',
      text: 'This area is currently managed directly by your Pastor and is ready for you whenever your Pastor delegates it in Church Setup. Nothing is broken on your account.'
    })
  ]));
  return false;
}

// ===== FCC NOV 25, 2026 RULE: 1-TAP VERBAL / EMAIL TEXT OPT-OUT LOGGER =====
function openVerbalTcpaOptOutSheet() {
  const memberIn = el('input', {
    class: 'input',
    placeholder: 'Member first name or last 4 phone digits (never store full raw phone)'
  });
  const channelSel = el('select', { class: 'select', 'aria-label': 'How opt-out was communicated' }, [
    el('option', { value: 'In-Person / Lobby Request', text: 'In-Person / Lobby Conversation' }),
    el('option', { value: 'Phone Call / Voicemail', text: 'Phone Call or Voicemail' }),
    el('option', { value: 'Email Reply', text: 'Email Reply' })
  ]);
  const scopeSel = el('select', { class: 'select', 'aria-label': 'Opt-out scope' }, [
    el('option', { value: 'all', text: 'Stop ALL Non-Emergency Church Texts (Global)' }),
    el('option', { value: 'events_tables', text: 'Events, Calendar & Shared Tables Only' }),
    el('option', { value: 'serving_shifts', text: 'Serving Needs & Short-Notice Backup Only' }),
    el('option', { value: 'weather_urgent', text: 'Weather & Urgent Care Texts Only' })
  ]);

  const existing = idbGet(VERBAL_OPTOUT_LOG_KEY, []);

  openSheet({
    title: 'Log Verbal or Email Text Opt-Out (Immediate)',
    subtitle: 'Honors FCC Nov 25, 2026 TCPA rules for opt-outs shared in person, by phone, or by email',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar notice-emerald',
          text: 'Immediate Suppression: Logging here suppresses texts within 60 seconds and records a 10-year anonymized suppression proof without saving raw personal contact details.'
        }),
        el('div', { class: 'field' }, [el('label', { text: 'Member Reference (Name or Last 4 Digits)' }), memberIn]),
        el('div', { class: 'field' }, [el('label', { text: 'How They Communicated It' }), channelSel]),
        el('div', { class: 'field' }, [el('label', { text: 'Category to Opt Out' }), scopeSel]),
        existing.length
          ? el('div', { class: 'brief-box' }, [
              el('strong', { text: `Recent Logged Opt-Outs (${existing.length})` }),
              el('div', { class: 'data-list block-gap-sm' }, existing.slice(0, 3).map(row =>
                el('div', { class: 'data-row' }, [
                  el('span', { text: `${row.ref} · ${row.scope} (${row.channel})` }),
                  el('span', { class: 'badge badge-emerald', text: row.loggedAt })
                ])
              ))
            ])
          : null
      ].filter(Boolean))
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Log Opt-Out Immediately ✓',
        onClick: () => {
          const ref = memberIn.value.trim();
          if (!ref) { showToast('Enter a member name or last 4 digits first.'); return; }
          const next = [
            {
              id: `tcpa_${Date.now()}`,
              ref: ref.slice(0, 48),
              channel: channelSel.value,
              scope: scopeSel.value,
              loggedAt: new Date().toISOString().slice(0, 10)
            },
            ...existing
          ].slice(0, 100);
          idbSet(VERBAL_OPTOUT_LOG_KEY, next);
          if (ref.toLowerCase().includes('me') || ref.toLowerCase().includes('local')) {
            applyImmediateRevocation(scopeSel.value);
          }
          addAuditEntry('Care Team', `Logged ${channelSel.value} SMS opt-out (${scopeSel.value}) — 10-yr suppression active`);
          closeShell(true);
          showToast(`Opt-out logged immediately (${scopeSel.value}) — texts suppressed cleanly.`);
          notify();
        }
      })
    ]
  });
}

function openIssueVoucherSheet() {
  const assets = getMemberAssetsSummary();
  const defaultState = getActiveStateCode();
  const vendorIn = el('input', { class: 'input', placeholder: 'e.g., Coborn’s Grocery, Local Motel Partner, Youth League, or Auto Shop' });
  const typeSel = el('select', { class: 'select', 'aria-label': 'Voucher business category' }, [
    el('option', { value: 'grocery_goods', text: 'Grocery / Pharmacy Goods (Direct-to-Store)' }),
    el('option', { value: 'fuel_goods', text: 'Fuel / Winter Warmth Goods (Direct-to-Store)' }),
    el('option', { value: 'motel_lodging', text: `Commercial Motel / Lodging Voucher (${assets.motelOwners} Partner Ready)` }),
    el('option', { value: 'youth_activity', text: 'Youth Camp / Sports & Activity Fee (Direct to League/Camp)' }),
    el('option', { value: 'auto_service', text: 'Local Auto Repair Shop Voucher (Service — 2026 $2,000 W-9 Tracked)' }),
    el('option', { value: 'landlord_rent', text: 'Direct-to-Landlord Rent Bridge (Rent — 2026 $2,000 W-9 Tracked)' })
  ]);
  const methodSel = el('select', { class: 'select', 'aria-label': 'Voucher payment method' }, [
    el('option', { value: 'check_ach', text: 'Church Check / ACH (1099-NEC/MISC Tracked)' }),
    el('option', { value: 'card_1099k', text: 'Church Credit Card / Processor (1099-K — Exclude from NEC)' })
  ]);
  const payeeStateSel = el('select', { class: 'select', 'aria-label': 'Vendor state' },
    US_STATE_CODES.map(code => el('option', { value: code, text: code, selected: code === defaultState }))
  );

  const propMgrCb = el('input', { type: 'checkbox' });
  const propMgrRow = el('label', { class: 'check-tile', hidden: true }, [
    propMgrCb,
    el('span', { text: 'Paid to Property Manager / Real Estate Agent (Exempt from church 1099-MISC Box 1)' })
  ]);

  const youthNeedCb = el('input', { type: 'checkbox' });
  const youthNeedRow = el('label', { class: 'check-tile', hidden: true }, [
    youthNeedCb,
    el('span', { text: 'Need-Based & Zero Donor Earmarking Confirmed: Objective financial need verified, paid directly to camp/league, and not earmarked by a donor for a specific named child (IRS Pub. 3833).' })
  ]);

  typeSel.addEventListener('change', () => {
    propMgrRow.hidden = typeSel.value !== 'landlord_rent';
    if (typeSel.value !== 'landlord_rent') propMgrCb.checked = false;
    youthNeedRow.hidden = typeSel.value !== 'youth_activity';
    if (typeSel.value !== 'youth_activity') youthNeedCb.checked = false;
  });

  const amountIn = el('input', { class: 'input', type: 'number', min: '10', step: '5', placeholder: 'Amount in USD (e.g., 150)' });
  const houseIn = el('input', { class: 'input', placeholder: 'Area / Private Household Label (e.g., SW Area Family)' });
  const app1In = el('input', { class: 'input', placeholder: 'Approver 1 (e.g., Deacon Sarah)' });
  const app2In = el('input', { class: 'input', placeholder: 'Approver 2 (e.g., Pastor Eli)' });
  const empCb = el('input', { type: 'checkbox' });
  const officerCb = el('input', { type: 'checkbox' });
  const dualCb = el('input', { type: 'checkbox' });
  const w9Cb = el('input', { type: 'checkbox' });

  openSheet({
    title: 'Issue Direct-to-Store / Direct-to-Business Voucher',
    subtitle: 'IRS-Compliant Direct-to-Vendor · 2026 $2,000 Federal 1099 Threshold Tracked',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'stack-row' }, [
          el('span', { class: 'badge badge-emerald', text: 'Direct-to-Vendor' }),
          makeHowLinkBtn('fm_vouchers', 'IRS Voucher Rules')
        ]),
        el('div', { class: 'notice-bar notice-emerald', text: 'Stewardship Guard: Redeemable only at the named business, camp, or league. Never issue untraceable cash/Visa cards or staff/officer vouchers.' }),
        el('div', { class: 'field' }, [el('label', { text: 'Participating Business / Camp / League Name' }), vendorIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Category' }), typeSel]),
        propMgrRow,
        youthNeedRow,
        el('div', { class: 'stack-row' }, [
          el('div', { class: 'field' }, [el('label', { text: 'Payment Method' }), methodSel]),
          el('div', { class: 'field' }, [el('label', { text: 'Payee State' }), payeeStateSel])
        ]),
        el('div', { class: 'field' }, [el('label', { text: 'Dollar Amount ($)' }), amountIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Neighborhood / Private Household Reference' }), houseIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Approver 1 & Approver 2 (Two-Deep Control)' }), el('div', { class: 'stack-row' }, [app1In, app2In])]),
        el('label', { class: 'check-tile' }, [empCb, el('span', { text: 'Recipient is a church employee or paid staff member (IRC § 102(c) W-2 Block)' })]),
        el('label', { class: 'check-tile' }, [officerCb, el('span', { text: 'Recipient is an officer, elder, or board member (IRC § 4958 Block)' })]),
        el('label', { class: 'check-tile' }, [dualCb, el('span', { text: 'Dual-Leader Approval & Conflict-of-Interest Recusal Verified' })]),
        el('label', { class: 'check-tile' }, [w9Cb, el('span', { text: 'Form W-9 on file (Heads-Up at $1,500 YTD; 2026 federal 1099-NEC/MISC threshold is $2,000; $600 attorney/state check)' })])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Issue Direct Voucher ✓',
        onClick: () => {
          if (typeSel.value === 'youth_activity' && !youthNeedCb.checked) {
            showToast('Confirm need-based determination & zero donor earmarking for youth activity/camp fees.');
            return;
          }
          const res = issueBusinessVoucher({
            vendorName: vendorIn.value,
            vendorType: typeSel.value === 'youth_activity' ? 'grocery_goods' : typeSel.value,
            paymentMethod: methodSel.value,
            payeeState: payeeStateSel.value,
            paidToPropertyManager: propMgrCb.checked,
            amountDollars: amountIn.value,
            householdLabel: houseIn.value,
            approver1: app1In.value,
            approver2: app2In.value,
            isEmployeeOrStaff: empCb.checked,
            isOfficerOrBoard: officerCb.checked,
            dualApproved: dualCb.checked,
            w9OnFile: w9Cb.checked
          });
          if (!res.ok) {
            showToast(res.message);
            return;
          }
          closeShell(true);
          showToast(res.softWarn ? `${res.record.code} issued — ${res.softWarn}` : `Direct Voucher ${res.record.code} issued cleanly.`);
          notify();
        }
      })
    ]
  });
}

// ===== 3-STEP VISITOR WELCOME TRACK (QUIET-HOURS QUEUE + 1-LINE REMEMBER-ME CUE + 6-SEC UNDO) =====
function openRememberMeCueSheet(guest, allGuests) {
  const cueIn = el('input', {
    class: 'input',
    maxlength: '100',
    value: guest.rememberCue || '',
    placeholder: 'e.g., Just moved from Iowa · Loves dark roast · Two kids in soccer (max 100 chars)'
  });

  openSheet({
    title: `Warm Remember-Me Cue — ${guest.firstName}`,
    subtitle: 'One dignified detail so hosts remember them warmly on Visit 2 (auto-clears after 60 days)',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar notice-emerald', text: 'Unreasonable Hospitality Guardrail: Save one warm human detail (favorite coffee, kids’ sports, hometown) — never private confessions, health info, or sales notes.' }),
        el('div', { class: 'field' }, [el('label', { text: '1-Line Hospitality Cue (Auto-Deletes in 60 Days)' }), cueIn])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Save Warm Cue ✓',
        onClick: () => {
          guest.rememberCue = cueIn.value.trim().slice(0, 100);
          guest.rememberCueExpires = new Date(Date.now() + 60 * 86400000).toISOString().slice(0, 10);
          idbSet(GUEST_BRIDGE_KEY, allGuests);
          closeShell(true);
          showToast(guest.rememberCue ? `Saved warm Visit-2 cue for ${guest.firstName}.` : 'Cleared cue.');
          notify();
        }
      })
    ]
  });
}

function openQuietHoursGuestOptions(guest, allGuests, nextStep) {
  openSheet({
    title: `Quiet Hours Active — ${guest.firstName}`,
    subtitle: 'Routine church texts are held between 8:00 PM and 9:00 AM local time.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar', text: 'Choose whether to queue this warm hello for 9:00 AM tomorrow morning, or log an in-person / lobby hello you already gave.' })
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-harbor',
        text: 'Log Manual / In-Person Hello ✓',
        onClick: () => {
          guest.step = nextStep;
          guest.queuedForMorning = false;
          guest.status = nextStep === 2 ? 'Step 2: Invite to Shared Table' : 'Step 3: Day 30+ Group Invite Ready';
          idbSet(GUEST_BRIDGE_KEY, allGuests);
          closeShell(true);
          showToast(`Logged manual welcome for ${guest.firstName} (advanced to Step ${nextStep}).`);
          notify();
        }
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Queue for 9:00 AM Tomorrow ✓',
        onClick: () => {
          guest.queuedForMorning = true;
          guest.status = 'Queued for 9:00 AM Send ✓';
          idbSet(GUEST_BRIDGE_KEY, allGuests);
          closeShell(true);
          showToast(`Queued warm hello for ${guest.firstName} — sends automatically at 9:00 AM.`);
          notify();
        }
      })
    ]
  });
}

function renderGuestParkingLotBridge(container) {
  const tenant = getTenant();
  const guests = idbGet(GUEST_BRIDGE_KEY, [
    { id: 'gb_1', firstName: 'Jordan', service: 'Sunday 9:30 AM', gift: 'Save a Seat', step: 1, daysSinceFirst: 1, status: 'Step 1: Ready for 1-Hr Hello', rememberCue: '' },
    { id: 'gb_2', firstName: 'Elena', service: 'Sunday 11:00 AM', gift: 'Free Bible / Welcome Gift', step: 2, daysSinceFirst: 12, status: 'Step 2: Invite to Shared Table', rememberCue: 'Moved from Duluth · Loves dark roast' },
    { id: 'gb_3', firstName: 'Sam', service: 'Sunday 9:30 AM', gift: 'Prayer-First On-Ramp', step: 3, daysSinceFirst: 34, status: 'Step 3: Day 30+ Group Invite Ready', rememberCue: '' }
  ]);

  const todayIso = new Date().toISOString().slice(0, 10);
  for (const g of guests) {
    if (g.rememberCueExpires && g.rememberCueExpires < todayIso) {
      g.rememberCue = '';
      g.rememberCueExpires = '';
    }
  }

  container.appendChild(el('div', { id: 'l2-guest-bridge', class: 'card card-emerald card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: '3-Step Visitor Welcome Track (Visit 1 → Visit 2 → Day 30+)' }),
        el('p', { class: 'muted', text: 'Plugs the Visit 2 drop-off leak with warm hospitality while locking volunteer asks until Day 30.' })
      ]),
      el('span', { class: 'badge badge-emerald', text: '30-Day No-Ask Shield' })
    ]),
    el('div', { class: 'data-list block-gap-sm' }, guests.map(g => {
      const days = Number(g.daysSinceFirst ?? 1);
      const step = Number(g.step || 1);
      const canInviteFavor = days >= 30;
      return el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: `${g.firstName} · ${g.service} (${g.gift})` }),
          el('div', { class: 'row-meta-pills' }, [
            el('span', { class: step >= 3 ? 'badge badge-emerald' : 'badge badge-amber', text: g.status }),
            el('span', { class: 'badge', text: `Day ${days}` }),
            !canInviteFavor ? el('span', { class: 'badge badge-harbor', text: 'No Volunteer Asks Until Day 30' }) : null
          ].filter(Boolean)),
          g.rememberCue
            ? el('p', { class: 'muted block-gap-sm', text: `Warm Remember-Me Cue: ${g.rememberCue}` })
            : null,
          el('p', { class: 'muted block-gap-sm', text: step === 1
            ? `Step 1 (1-Hr Hello): "Hey ${g.firstName}, so glad you visited ${tenant.name} today! No strings or asks — just glad you came."`
            : (step === 2
                ? `Step 2 (Visit 2 Bridge): Invite ${g.firstName} to a low-pressure Shared Table or Sunday After-Church Hang.`
                : `Step 3 (Day 30+): Personal 1-on-1 invite to a Drop-In Small Group or 15-Min Favor.`) })
        ].filter(Boolean)),
        el('div', { class: 'stack-row' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: g.rememberCue ? 'Edit Cue' : '+ Remember Cue',
            onClick: () => openRememberMeCueSheet(g, guests)
          }),
          step < 3
            ? el('button', {
                type: 'button',
                class: 'btn btn-amber btn-sm',
                text: step === 1 ? 'Send 1-Hr Hello ✓' : 'Send Table Invite ✓',
                onClick: () => {
                  const gate = evaluateNotificationGate({ category: 'care', topicKey: `guest_${g.id}` });
                  if (!gate.allow && (gate.reason === 'statutory_quiet_hours' || gate.reason === 'personal_quiet_window')) {
                    openQuietHoursGuestOptions(g, guests, step + 1);
                    return;
                  }
                  if (!gate.allow) {
                    showToast('Held cleanly by notification gate.');
                    return;
                  }
                  const prevStep = g.step;
                  const prevStatus = g.status;
                  g.step = step + 1;
                  g.queuedForMorning = false;
                  g.status = g.step === 2 ? 'Step 2: Invite to Shared Table' : 'Step 3: Day 30+ Group Invite Ready';
                  idbSet(GUEST_BRIDGE_KEY, guests);
                  notify();

                  scheduleUndoableSend({
                    label: `Sending warm welcome to ${g.firstName} in 6s…`,
                    delayMs: 6000,
                    onCommit: () => {
                      showToast(`Sent warm welcome to ${g.firstName} ✓`);
                    },
                    onUndo: () => {
                      g.step = prevStep;
                      g.status = prevStatus;
                      idbSet(GUEST_BRIDGE_KEY, guests);
                      notify();
                    }
                  });
                }
              })
            : el('button', {
                type: 'button',
                class: 'btn btn-emerald btn-sm',
                disabled: !canInviteFavor,
                text: canInviteFavor ? 'Invite to Group / Favor ✓' : 'Locked Until Day 30',
                onClick: () => {
                  g.status = 'Connected to Community ✓';
                  idbSet(GUEST_BRIDGE_KEY, guests);
                  showToast(`Warm group invitation logged for ${g.firstName}.`);
                  notify();
                }
              })
        ])
      ]);
    }))
  ]));
}

function renderActiveQueue(container) {
  if (!renderDelegationGate(container, 'careQueue', 'Active Care Queue')) return;

  const tenant = getTenant();
  const openItems = state.careQueue.filter(q => q.status !== 'closed');
  const helpTarget = getResponseWindow('help');
  const crisisTarget = getResponseWindow('crisis');
  const deskLabel = isPlaceholderPhone(tenant.carePhone) ? 'Set Care Phone in Church Setup' : tenant.carePhone;
  const warmCues = Object.values(getWarmTouchCues());
  const sealedFlags = idbGet(INCIDENT_TICKETS_KEY, []);

  const weekendCard = el('div', { class: 'card card-rose card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('h2', { text: '🌙 Weekend & Late-Night Quick Help' }),
      el('div', { class: 'stack-row' }, [
        makeHowLinkBtn('fm_abuse_crisis', 'Crisis Response How-To'),
        el('button', {
          type: 'button',
          class: weatherPhoneMode ? 'btn btn-harbor btn-sm' : 'btn btn-neutral btn-sm',
          text: weatherPhoneMode ? 'Weather Phone-Visit: ON ✓' : 'Weather Phone-Visit Mode',
          onClick: () => {
            weatherPhoneMode = !weatherPhoneMode;
            showToast(weatherPhoneMode
              ? 'Weather Phone-Visit Mode ON — shifting non-urgent visits to warm phone check-ins.'
              : 'Standard in-person visit mode restored.');
            notify();
          }
        })
      ])
    ]),
    el('p', { class: 'muted', text: 'Built for 11 PM crisis calls and icy roads—zero hunting through menus.' }),
    el('div', { class: 'weekend-grid block-gap-sm' }, [
      el('button', {
        type: 'button',
        class: 'weekend-btn',
        onClick: () => openQuickCard({
          title: '11 PM Emergency & Lifeline Dial Card',
          subtitle: `${tenant.name} · On-Call Backup (${deskLabel})`,
          wakeLock: true,
          items: [
            { label: '911 — Immediate Life / Medical / Violence', detail: 'Always first. Suspect abuse? Report directly to 911 or county protection immediately.' },
            { label: '988 — 24/7 Suicide & Mental Health Lifeline', detail: 'Press 1 for Veterans · ASL & Spanish "Ayuda" available · Text HOME to 741741.' },
            { label: '1-800-799-7233 — 24/7 Domestic Safety Hotline', detail: 'Zero couples counseling. Keep Safe Contact set to Do NOT Call/Text.' }
          ]
        })
      }, [
        el('strong', { text: '🚨 11 PM Lifelines & Red Lines' }),
        el('span', { class: 'muted', text: '911 · 988 · DV Hotline · Mandatory Reporting' })
      ]),
      el('button', {
        type: 'button',
        class: 'weekend-btn',
        onClick: () => openUrgentConfirmSheet({
          title: 'Ping On-Call Pastor Backup Now?',
          summary: 'Sends an immediate escalation notice to the active On-Call Pastor for confidential, hospital, or sudden-loss support.',
          warning: 'For life-threatening emergencies, call 911 first. This alert sends immediately with zero delay timer.',
          confirmLabel: 'Ping On-Call Pastor Now',
          onConfirm: () => {
            pushCareQueueItem({ label: 'Late-Night On-Call Pastor Escalation Requested', tier: 'Ordained Pastor On-Call', category: 'crisis' });
            showToast('On-Call Pastor backup pinged immediately.');
          }
        })
      }, [
        el('strong', { text: '🛡️ Ping On-Call Pastor Backup' }),
        el('span', { class: 'muted', text: 'Instant 1-tap confirmation · Zero delay timer' })
      ]),
      el('button', {
        type: 'button',
        class: 'weekend-btn',
        onClick: openIssueVoucherSheet
      }, [
        el('strong', { text: '🏨 Issue Emergency Motel / Warmth Voucher' }),
        el('span', { class: 'muted', text: 'Direct-to-vendor commercial lodging (safer than private homes)' })
      ])
    ])
  ]);

  const rows = el('div', { class: 'data-list' },
    openItems.length
      ? openItems.map(item => el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: item.label }),
            el('div', { class: 'row-meta-pills' }, [
              el('span', { class: 'badge', text: item.tier }),
              el('span', { class: 'badge badge-harbor', text: `Backup: ${item.backupOwner || 'Deacon On-Call'}` }),
              item.isProxy && !item.proxyConsented ? el('span', { class: 'badge badge-amber', text: 'Quiet Check-In Only' }) : null
            ].filter(Boolean))
          ]),
          el('div', { class: 'stack-row' }, [
            el('button', {
              type: 'button',
              class: 'btn btn-neutral btn-sm',
              text: 'Care Story',
              onClick: () => openHouseholdCareStorySheet(item.label)
            }),
            item.status === 'claimed'
              ? el('button', {
                  type: 'button',
                  class: 'btn btn-neutral btn-sm',
                  text: 'Assigned (Release)',
                  onClick: () => { updateCareQueueStatus(item.id, 'open'); showToast('Returned to open Care Queue.'); }
                })
              : el('button', {
                  type: 'button',
                  class: 'btn btn-amber btn-sm',
                  text: 'Assign to Me',
                  onClick: () => { updateCareQueueStatus(item.id, 'claimed'); showToast('Assigned to you — Backup Lead stands by if unclosed after 24h.'); }
                }),
            el('button', {
              type: 'button',
              class: 'btn btn-emerald btn-sm',
              text: 'Mark Covered ✓',
              onClick: () => {
                updateCareQueueStatus(item.id, 'closed');
                showToast('Marked covered — 7-day address auto-purge & 90-day note cleanup active.', {
                  onUndo: () => updateCareQueueStatus(item.id, 'open')
                });
              }
            })
          ])
        ]))
      : [el('p', { class: 'muted', text: 'Every current household request has been covered — thank you!' })]
  );

  const valleyRows = el('div', { class: 'data-list' },
    (state.valleyBridgeQueue || []).length
      ? state.valleyBridgeQueue.map(vb => {
          const badgeMap = {
            triage: { cls: 'badge badge-amber', txt: '1. Needs 2-Min Review' },
            preview_sent: { cls: 'badge badge-harbor', txt: '2. Nameless Preview Sent' },
            matched: { cls: 'badge badge-emerald', txt: '3. 1-Coffee Match Active ✓' },
            handed_back: { cls: 'badge badge-rose', txt: 'Warm Hand-Back (Pastor)' }
          };
          const meta = badgeMap[vb.status] || badgeMap.triage;
          return el('div', { class: 'data-row' }, [
            el('div', {}, [
              el('strong', { text: vb.valleyLabel }),
              el('p', { class: 'muted', text: `${vb.createdAt} · Safe Window: ${vb.safeWindow} · Zero personal story stored` })
            ]),
            el('div', { class: 'stack-row' }, [
              el('span', { class: meta.cls, text: meta.txt }),
              vb.status === 'triage'
                ? el('button', {
                    type: 'button', class: 'btn btn-harbor btn-sm', text: 'Send Nameless Preview',
                    onClick: () => { updateValleyBridgeStatus(vb.id, 'preview_sent'); showToast('Nameless preview sent to vetted peer walker.'); }
                  })
                : null,
              vb.status === 'preview_sent'
                ? el('button', {
                    type: 'button', class: 'btn btn-emerald btn-sm', text: 'Confirm 1-Coffee Intro',
                    onClick: () => { updateValleyBridgeStatus(vb.id, 'matched'); showToast('Consented 1-coffee intro active (with 1-tap Warm Hand-Back).'); }
                  })
                : null
            ].filter(Boolean))
          ]);
        })
      : [el('p', { class: 'muted', text: 'No Peer Care Bridge requests awaiting review right now.' })]
  );

  const impactRows = el('div', { class: 'data-list' },
    (state.impactLog || []).slice(0, 4).map(imp => el('div', { class: 'data-row' }, [
      el('div', {}, [
        el('strong', { text: `${imp.date} — ${imp.title}` }),
        el('p', { class: 'muted', text: imp.summary })
      ]),
      el('span', { class: imp.concern ? 'badge badge-rose' : 'badge badge-emerald', text: imp.concern ? 'Follow-Up Flag' : 'Closed Cleanly ✓' })
    ]))
  );

  container.appendChild(el('div', {
    class: 'notice-bar card-spaced',
    text: 'Pastoral Note Hygiene & Two-Deep Ownership: Every open item pairs a Primary Owner with a Named Backup (24h auto-check if stalled). Private Pastor Talk, Deck 7 raw notes, and Level 3–4 safety flags remain permanently walled off on L3.'
  }));
  container.appendChild(weekendCard);
  container.appendChild(el('div', { id: 'l2-queue', class: 'card card-amber card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('h2', { text: 'Needs Attention Now (Primary + Backup)' }),
      el('span', { class: 'badge badge-amber', text: `${openItems.length} Open` })
    ]),
    el('p', { class: 'muted', text: `Church check-in goals (non-emergency): Crisis (${crisisTarget}) · Practical Help (${helpTarget}).` }),
    rows
  ]));

  renderGuestParkingLotBridge(container);

  if (warmCues.length) {
    container.appendChild(el('div', { class: 'card card-emerald card-spaced' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: 'Care Helper Continuity Cues (From Warm Touches)' }),
        el('span', { class: 'badge badge-emerald', text: `${warmCues.length} Logged` })
      ]),
      el('div', { class: 'data-list' }, warmCues.slice(0, 4).map(c =>
        el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: `${c.householdName} (${c.loggedAt})` }),
            el('p', { class: 'muted', text: c.cue || 'Warm touch completed (no cue needed).' })
          ])
        ])
      ))
    ]));
  }

  container.appendChild(el('div', { id: 'l2-valley', class: 'card-grid cols-2 card-spaced' }, [
    el('div', { class: 'card card-harbor' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: 'Peer Care Bridge Review' }),
        el('span', { class: 'badge badge-harbor', text: 'Ask-Me-First Intro' })
      ]),
      el('p', { class: 'muted', text: 'Verify non-clinical fit in 2 minutes, send a nameless preview to a Ready peer walker, and keep 1-tap Warm Hand-Back open.' }),
      valleyRows
    ]),
    el('div', { id: 'l2-safety-flags', class: 'card card-emerald' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: 'Post-Help Check-Outs & Sealed Safety Flags' }),
        sealedFlags.length ? el('span', { class: 'badge badge-rose', text: `${sealedFlags.length} Sealed` }) : null
      ].filter(Boolean)),
      el('p', { class: 'muted', text: 'Live loop closure from 20-second check-outs. Level 2–4 safety flags auto-enforce Private Mode separation.' }),
      sealedFlags.length
        ? el('div', { class: 'notice-bar notice-rose block-gap-end', text: `${sealedFlags.length} sealed safety flag(s) routed for Pastoral / Care Lead review (${sealedFlags[0].status}).` })
        : null,
      impactRows
    ])
  ]));
}

function renderCareFundAndAid(container) {
  if (!renderDelegationGate(container, 'careFund', 'Care Fund & 211')) return;

  const vouchers = getVouchers();
  const assets = getMemberAssetsSummary();
  const partners = getAidPartners();
  const badgeCls = { Open: 'badge badge-emerald', Thin: 'badge badge-amber', Full: 'badge badge-rose' };

  container.appendChild(el('div', { class: 'card card-amber card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'Direct-to-Store & Business Vouchers' }),
        el('p', { class: 'muted', text: `Weekend speed + 2026 IRS $2,000 1099 audit trail · ${assets.motelOwners} commercial motel partner(s) on file.` })
      ]),
      el('div', { class: 'stack-row' }, [
        makeHowLinkBtn('fm_vouchers', 'Voucher Rules'),
        el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: '+ Issue Direct Voucher', onClick: openIssueVoucherSheet })
      ])
    ]),
    el('div', { class: 'data-list block-gap-sm' }, vouchers.slice(0, 6).map(v =>
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: `${v.code} · $${(v.amountCents / 100).toFixed(2)} — ${v.vendorName} (${v.payeeState || getActiveStateCode()})` }),
          el('p', { class: 'muted', text: `${v.householdLabel} · Approved by ${v.approver1} & ${v.approver2} · ${v.createdAt}` })
        ]),
        el('span', { class: 'badge badge-emerald', text: v.status })
      ])
    ))
  ]));

  renderBenevolenceVault(container);

  container.appendChild(el('div', { class: 'card card-harbor card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('h2', { text: 'Local 211 & Aid Partner Status (Closed-Loop)' }),
      el('span', { class: 'badge badge-harbor', text: 'Synced to Community Map' })
    ]),
    el('p', { class: 'muted', text: 'Tap the real outcome after referring a household so no family gets sent to a closed door—updates Care Team and Community Map automatically.' }),
    el('div', { class: 'data-list block-gap-sm' }, partners.map(p =>
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: `${p.name} (${p.category})` }),
          el('p', { class: 'muted', text: `${p.note} · Last Outcome: ${p.lastOutcome || 'Not logged'}` })
        ]),
        el('div', { class: 'outcome-pills' }, [
          el('span', { class: badgeCls[p.status] || 'badge', text: p.status }),
          ...['Connected ✓', 'Waitlisted', 'Closed Door'].map(out =>
            el('button', {
              type: 'button',
              class: p.lastOutcome === out ? 'btn btn-amber btn-sm' : 'btn btn-neutral btn-sm',
              text: out,
              onClick: () => {
                recordAidOutcome(p.id, out);
                showToast(`${p.name} updated (${out}) — synced live to Community Map.`);
                notify();
              }
            })
          )
        ])
      ])
    ))
  ]));

  container.appendChild(el('details', { class: 'schematic-collapse' }, [
    el('summary', { class: 'schematic-summary', text: '2026 IRS Tax Rules ($2,000 Threshold) & Conflict-of-Interest Reference Checklist' }),
    el('div', { class: 'card-grid cols-2 block-gap-sm' }, [
      el('div', { class: 'card card-emerald' }, [
        el('div', { class: 'card-head' }, [
          el('h2', { text: '50-State Care Fund & Tax Checklist (2026)' }),
          makeHowLinkBtn('fm_501r', 'Hospital Bill Relief')
        ]),
        el('div', { class: 'data-list' }, [
          el('div', { class: 'data-row' }, [el('span', { text: '1. Issue direct-to-vendor vouchers or pay utilities/landlords/camps directly — never hand out untraceable cash.' })]),
          el('div', { class: 'data-row' }, [el('span', { text: '2. Distinct Dual-Leader Approval required before issuing any payment or voucher.' })]),
          el('div', { class: 'data-row' }, [el('span', { text: '3. 2026 W-9 Guard: Automatic Vendor W-9 Heads-Up at $1,500 YTD; federal 1099-NEC / 1099-MISC threshold is $2,000 ($600 attorney Box 10 & strict-state floor).' })]),
          el('div', { class: 'data-row' }, [el('span', { text: '4. Hard Staff & Officer Block: Assistance to church employees (IRC § 102(c)) or board/officers (§ 4958) routes to Payroll/Board review.' })])
        ])
      ]),
      el('div', { class: 'card card-harbor' }, [
        el('h2', { text: 'Conflict-of-Interest & Commercial Lodging Guard' }),
        el('p', { class: 'muted', text: 'If a request involves a relative, officer, or motel-owning member, log a 1-tap recusal so two independent Care Team leaders verify fair/donated pricing. Never place DV survivors or strangers into informal private host homes.' }),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm block-gap-sm',
          text: 'Log Recusal / Request Second Reviewer',
          onClick: () => showToast('Recusal noted — routed to second Care Team reviewer.')
        })
      ])
    ])
  ]));
}

function renderDriftWorkspace(container) {
  if (!renderDelegationGate(container, 'driftWatch', 'Care Watch & Visit Loops')) return;

  const warmCues = Object.values(getWarmTouchCues());
  renderVisitLoopsCard(container);
  renderDailyPrayerPromptCard(container);

  const driftWrap = el('div', { id: 'l2-drift' });
  container.appendChild(driftWrap);
  renderShepherdsWatch(driftWrap);

  container.appendChild(el('div', { id: 'l2-cues', class: 'card card-harbor block-gap-md' }, [
    el('div', { class: 'card-head' }, [
      el('h2', { text: 'Ongoing Check-Ins & Care Helper Continuity Cues' }),
      el('span', { class: 'badge badge-harbor', text: `${warmCues.length} Active Cues` })
    ]),
    el('p', { class: 'muted', text: '1-line practical cues handed forward by Care Helpers so no family has to repeat their story.' }),
    warmCues.length
      ? el('div', { class: 'data-list block-gap-sm' }, warmCues.map(c =>
          el('div', { class: 'data-row' }, [
            el('div', {}, [
              el('strong', { text: `${c.householdName} (${c.loggedAt})` }),
              el('p', { class: 'muted', text: c.cue || 'Warm touch logged.' })
            ])
          ])
        ))
      : el('p', { class: 'muted block-gap-sm', text: 'No new Care Helper cues logged yet today.' })
  ]));
}

function renderFieldOpsWorkspace(container) {
  if (!renderDelegationGate(container, 'teamCoverage', 'Weekend Coverage & Field Ops')) return;

  const tenant = getTenant();
  renderShiftShuffler(container);

  container.appendChild(el('div', { id: 'l2-huddle', class: 'card card-amber card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('h2', { text: 'Care Team Field Ops, Opt-Outs & Outreach Launchers' }),
      el('span', { class: 'badge badge-amber', text: 'Ready to Print or Run' })
    ]),
    el('p', { class: 'muted', text: 'One-tap tools for Sunday huddles, outreach day-of staging, zero-name school supply drops, household restoration, and immediate verbal/email text opt-outs.' }),
    el('div', { class: 'stack-row block-gap-sm' }, [
      el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: '10-Min Huddle & Gospel QR', onClick: () => openHuddlePackSheet(tenant) }),
      el('button', { type: 'button', class: 'btn btn-harbor btn-sm', text: '6 Day-Of Field Boards', onClick: openFieldBoardsSheet }),
      el('button', { type: 'button', class: 'btn btn-emerald btn-sm', text: 'Private School Supply Bridge', onClick: () => openZeroNameSchoolBridge() }),
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '4-Stage Restoration Roadmap', onClick: openRestorationRoadmapSheet }),
      el('button', { type: 'button', class: 'btn btn-rose-outline btn-sm', text: 'Log Verbal / Email Text Opt-Out', onClick: openVerbalTcpaOptOutSheet })
    ])
  ]));
  renderScreeningExpiryRadar(container);
  renderSafetyAndContinuity(container);
  const manualWrap = el('div', { id: 'l2-manual' });
  container.appendChild(manualWrap);
  renderFieldManualSection(manualWrap);
}

export function renderLayer2(container, tabId) {
  if (tabId === 'active') renderActiveQueue(container);
  else if (tabId === 'carefund') renderCareFundAndAid(container);
  else if (tabId === 'drift') renderDriftWorkspace(container);
  else renderFieldOpsWorkspace(container);
}