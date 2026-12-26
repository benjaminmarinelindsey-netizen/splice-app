/**
 * Splice\u2122 v23.1.0 \u2014 Viral Front-Door Catalysts & Two-Lane Feedback Pipeline
 * 1. Cold-Visitor Demo Sandbox Orientation Strip (1-tap dismissible)
 * 2. 1-Tap "Share With My Pastor" Champion Kit + Interactive "Ask First" Day-Job Protection Preview + Printable QR Handout
 * 3. Free Standalone Zero-Ad 14-Day Family Care Page Creator & Viewer (/?care_tide=<token>)
 * 4. Two-Lane Feedback & Snag Box (For Our Church Leaders -> Desk | For Splice Builder -> Founder Ops) with Crisis Safety Interceptor
 */
import { el, clear, showToast, nativeShareOrCopy } from '../core/dom.js';
import { getDeviceProfile } from '../core/device.js';
import { state, getTenant, getConfig, getTerm, getChurchDNA, applyImportedChurchProfile } from '../core/state.js';
import { idbGet, idbSet } from '../core/storage-idb.js';
import {
  apiSubmitFeedbackSuggestion,
  apiCreateStandaloneCarePage,
  apiGetStandaloneCarePage,
  apiClaimStandaloneCarePageDay
} from '../core/api.js';
import { createQrCodeCardBlock } from '../core/qr-svg.js';
import { openSheet, openQuickCard, closeShell } from '../core/shells.js';

const DEMO_BAR_DISMISSED_KEY = 'splice_v231_demo_bar_dismissed';
export const LOCAL_CHURCH_FEEDBACK_KEY = 'splice_v231_church_feedback';
export const LOCAL_FOUNDER_FEEDBACK_KEY = 'splice_v231_founder_feedback';
const LOCAL_STANDALONE_PAGES_KEY = 'splice_v231_standalone_care_pages';

const CRISIS_SAFETY_INTERCEPT_RE =
  /\b(suicide|kill\s+myself|end\s+my\s+life|chest\s+pain|not\s+breathing|domestic\s+violence|hitting\s+me|child\s+abuse|call\s+911)\b/i;

const TOP_NINE_ALLERGENS = ["Nut-Free", "Gluten-Free", "Dairy-Free", "Egg-Free", "Soy-Free", "Sesame-Free", "Shellfish-Free"];

// ===== 1. COLD-VISITOR SANDBOX ORIENTATION BAR =====
export function renderColdVisitorDemoStrip(host, { onOpenForPastors = null, onOpenDoor = null } = {}) {
  if (!host) return null;
  try {
    if (localStorage.getItem("splice_verified_member")) return null;
    if (sessionStorage.getItem(DEMO_BAR_DISMISSED_KEY) === "1") return null;
  } catch {}
  if (!getConfig().practiceMode || state.layer === "guest") return null;
  const seoBand = typeof document !== 'undefined' ? document.getElementById('publicLandingOverview') : null;
  if (seoBand && !seoBand.hidden) return null;

  const bar = el('section', { class: 'card card-amber card-spaced visitor-demo-strip', role: 'region', 'aria-label': 'Interactive sample church orientation' }, [
    el('div', { class: 'wp-hero-top' }, [
      el('div', {}, [
        el('strong', { text: '\u{1F44B} Exploring Sample Church (' + getTenant().name + ')' }),
        el('p', { class: 'muted', text: 'Safe interactive preview \u2014 click anything without sending real texts. Organizing meals for a friend tonight or want this at your church?' })
      ]),
      el('div', { class: 'stack-row' }, [
        el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: '\u{1F49B} Share With My Pastor', onClick: () => openPastorChampionKitSheet({ onOpenForPastors }) }),
        el('button', { type: 'button', class: 'btn btn-harbor btn-sm', text: '\u{1F372} Free 14-Day Meal Page', onClick: () => openStandaloneCarePageBuilderSheet() }),
        el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '\u{1F4A1} Suggest / Feedback', onClick: () => openTwoLaneFeedbackSheet({ onOpenDoor }) }),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          'aria-label': 'Dismiss preview tip',
          text: '\u2715',
          onClick: () => {
            try { sessionStorage.setItem(DEMO_BAR_DISMISSED_KEY, "1"); } catch {}
            bar.remove();
          }
        })
      ])
    ])
  ]);
  return bar;
}

// ===== 2. BEST-IN-CLASS "SHARE WITH MY PASTOR" CHAMPION KIT & PASTOR QUIET PREVIEW =====
function buildPersonalizedChurchMirrorUrl({ role = 'member', pledge = true } = {}) {
  const dna = getChurchDNA();
  const tenant = getTenant();
  const origin = 'https://www.splicetogether.com';
  const cfg = getConfig() || {};
  const rawSite = String(dna.websiteUrl || dna.website || dna.domain || tenant?.websiteUrl || cfg.websiteUrl || cfg.churchWebsite || '')
    .replace(new RegExp('^https?://', 'i'), '')
    .replace(new RegExp('^www\.', 'i'), '')
    .replace(new RegExp('/+$'), '')
    .trim();
  const churchName = String(dna.churchName || tenant?.name || '').trim();
  const fallbackSlug = new RegExp('^[a-z0-9-]+\.[a-z]{2,}$', 'i').test(churchName)
    ? churchName.toLowerCase()
    : ((churchName || 'our-church').toLowerCase().replace(new RegExp('[^a-z0-9]+', 'g'), '-').replace(new RegExp('^-|-$', 'g'), '') || 'preview');
  const q = new URLSearchParams();
  q.set('church', rawSite || fallbackSlug);
  if (churchName) q.set('name', churchName);
  if (dna.city) q.set('city', dna.city);
  if (dna.stateCode) q.set('st', dna.stateCode);
  q.set('from', role || 'member');
  q.set('pledge', pledge ? '1' : '0');
  return origin + '/?' + q.toString();
}

function openChurchBoardBriefCard(shareUrl) {
  const dna = getChurchDNA();
  const churchName = dna.churchName || getTenant().name || 'Your Church';
  const leadTerm = dna.polity?.careLead || 'Care Lead';
  const groupTerm = dna.polity?.smallGroup || 'Small Groups';
  openQuickCard({
    title: 'Splice™ for ' + churchName + ' — 1-Page Leadership Brief',
    subtitle: 'Zero Per-Seat Fees · Keeps Your Current ChMS · Zero Pastoral Data Exposed',
    printable: true,
    qrUrl: shareUrl,
    qrCaption: 'Scan to open ' + churchName + '’s safe, pre-built read-only preview (no signup needed)',
    sharePayload: { title: 'Splice Leadership Brief — ' + churchName, text: '1-page overview + live sandbox tailored for ' + churchName + ':', url: shareUrl },
    items: [
      { label: '1. Takes Practical Logistics Off Staff Plates', detail: 'Coordinates meals, errands, and Month-2 follow-ups across ' + groupTerm + ' without adding another database or replacing Planning Center, Breeze, or Subsplash.' },
      { label: '2. Built-In Pastoral & Insurance Guardrails', detail: 'Zero-PII neighbor visibility, automatic 7-day address erasure, double-blind Ask-First skill shields, and customizable ' + leadTerm + ' approval rules.' },
      { label: '3. Simple Flat Covenant Pricing (Zero Per-Member Tax)', detail: '$0/mo Seed tier (<50 active), $19/mo Founding Partner lock, or $25/mo standard flat covenant — with a free 90-day pilot and zero sales calls.' }
    ]
  });
}

export function openPastorChampionKitSheet({ onOpenForPastors = null } = {}) {
  const dna = getChurchDNA();
  const churchName = dna.churchName || getTenant().name || 'our church';
  const leadTerm = dna.polity?.careLead || 'Care Lead';

  let activeRole = 'member';
  let includePledge = true;

  const pastorNameIn = el('input', { class: 'input', placeholder: 'Optional: Pastor or ' + leadTerm + ' first name (e.g., Pastor Joe)' });
  const msgArea = el('textarea', { class: 'textarea', rows: '4', 'aria-label': 'Editable note to share with your pastor' });
  const linkPreviewEl = el('p', { class: 'muted block-gap-xs' });

  const ROLES = [
    { key: 'member', label: 'Church Member / Volunteer' },
    { key: 'care_lead', label: leadTerm + ' / Small Group Leader' },
    { key: 'exec', label: 'Exec Pastor / Admin / Board' }
  ];

  const getCurrentUrl = () => buildPersonalizedChurchMirrorUrl({ role: activeRole, pledge: includePledge });

  const buildDraft = () => {
    const greet = pastorNameIn.value.trim() ? ('Hi ' + pastorNameIn.value.trim() + ',') : 'Hi Pastor,';
    const url = getCurrentUrl();
    const pledgeLine = includePledge
      ? ' I’m happy to help set this up or serve as a Care Coordinator so it doesn’t land on your desk.'
      : '';
    let body = '';
    if (activeRole === 'member') {
      body = ' no meeting or reply needed. I plugged ' + churchName + ' into a quiet neighbor-care tool so you could see what it looks like for us. Thought it might take some meal and errand coordination off the staff’s plate.' + pledgeLine + ' ' + url;
    } else if (activeRole === 'care_lead') {
      body = ' quick 60-second look whenever you have margin this week. I mocked up how we could coordinate practical care and Month-2 follow-ups for ' + churchName + ' without adding to our church database or putting more on your desk.' + pledgeLine + ' ' + url;
    } else {
      body = ' worth a 2-minute glance before our next leadership sync. It’s flat $0/$19 pricing, stays outside our ChMS, and keeps sensitive pastoral notes completely off volunteer screens.' + pledgeLine + ' ' + url;
    }
    return greet + body;
  };

  const syncDraft = () => {
    const url = getCurrentUrl();
    msgArea.value = buildDraft();
    linkPreviewEl.textContent = 'Live Personalized Link: ' + url;
  };

  const roleBar = el('div', { class: 'stack-row block-gap-xs', id: 'w7-pastor-role-bar' });
  const drawRoleBar = () => {
    clear(roleBar);
    ROLES.forEach(r => {
      roleBar.appendChild(el('button', {
        type: 'button',
        class: 'chip-btn chip-compact' + (activeRole === r.key ? ' is-active' : ''),
        'data-role-key': r.key,
        text: r.label,
        onClick: () => {
          activeRole = r.key;
          drawRoleBar();
          syncDraft();
        }
      }));
    });
  };
  drawRoleBar();

  const pledgeBtn = el('button', {
    type: 'button',
    id: 'w7-burden-pledge-btn',
    class: 'chip-btn chip-compact is-active',
    text: '✓ Burden-Lifter Pledge ON — “I’ll help set this up so it doesn’t land on your desk”',
    onClick: () => {
      includePledge = !includePledge;
      pledgeBtn.className = 'chip-btn chip-compact' + (includePledge ? ' is-active' : '');
      pledgeBtn.textContent = includePledge
        ? '✓ Burden-Lifter Pledge ON — “I’ll help set this up so it doesn’t land on your desk”'
        : '○ Add Burden-Lifter Pledge (“I’ll help set this up so it doesn’t land on your desk”)';
      syncDraft();
    }
  });

  syncDraft();
  pastorNameIn.addEventListener('input', syncDraft);

  // Interactive 15-Second "Ask First" Day-Job Shield Live Demo
  let demoPinchOnly = true;
  let demoAskSent = false;
  const splitBox = el('div', { class: 'cols-2 card-grid block-gap-sm' });
  const drawSplitPreview = () => {
    clear(splitBox);
    splitBox.append(
      el('div', { class: 'card' }, [
        el('span', { class: 'badge badge-emerald', text: '1. What a Member Sets on My House' }),
        el('p', { class: 'block-gap-sm', text: '\u{1F6E0}\uFE0F Electrical, Plumbing & HVAC Troubleshooting' }),
        el('button', {
          type: 'button',
          class: 'chip-btn chip-compact' + (demoPinchOnly ? ' is-active' : ''),
          text: demoPinchOnly ? '\u{1F6DF} Emergency Pinch Only (Day-Job Shield ON)' : '\u{1F49A} Open to Routine Favors',
          onClick: () => { demoPinchOnly = !demoPinchOnly; drawSplitPreview(); }
        })
      ]),
      el('div', { class: 'card' }, [
        el('span', { class: 'badge badge-harbor', text: '2. What Your Pastor Sees on Desk' }),
        el('p', { class: 'muted block-gap-sm', text: demoPinchOnly ? 'Protected from routine chores \u2014 only surfaces for an urgent widow HVAC/utility outage. Phone stays hidden!' : 'Available up to 2x/month \u2014 phone still stays hidden until member accepts.' }),
        el('button', {
          type: 'button',
          class: 'btn ' + (demoAskSent ? 'btn-emerald' : 'btn-amber') + ' btn-sm',
          text: demoAskSent ? '\u2713 Ask-First Sent (Zero Cold Call!)' : 'Test "Ask First" Check \u2192',
          onClick: () => { demoAskSent = true; drawSplitPreview(); showToast('Member gets a zero-pressure Yes / No check before their number is ever shared \u2713'); }
        })
      ])
    );
  };
  drawSplitPreview();

  openSheet({
    title: '\u{1F49B} Share ' + churchName + '’s Preview With Your Pastor',
    subtitle: 'Sends a calm, read-only mirror already tailored for ' + churchName + ' — zero sales pitch, zero signup wall, zero staff lift.',
    detent: 'full',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar notice-emerald' }, [
          el('strong', { text: 'Built for Busy Pastors: ' }),
          el('span', { text: 'Opens straight into ' + churchName + '’s live preview with a 10-second “Shepherd’s Stamp” so your pastor can shape leader terms & safety boundaries right away.' })
        ]),
        el('div', { class: 'field' }, [
          el('label', { text: '1. Choose Your Voice (2–3 Sentences, Zero Sales Language)' }),
          roleBar
        ]),
        el('div', { class: 'field' }, [
          el('label', { text: '2. Lift the #1 Pastoral Objection (“Who Will Run This?”)' }),
          pledgeBtn
        ]),
        el('div', { class: 'field' }, [
          el('label', { text: '3. Personalize & Edit Before Sending' }),
          pastorNameIn,
          msgArea,
          linkPreviewEl
        ]),
        el('div', { class: 'stack-row' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-amber btn-sm',
            text: '\u{1F4F1} Text / Share Personalized Note',
            onClick: () => nativeShareOrCopy({ title: 'Splice Preview for ' + churchName, text: msgArea.value, url: getCurrentUrl() })
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-harbor btn-sm',
            text: '\u{1F5A8}\uFE0F Print 1-Page Board Brief (With QR)',
            onClick: () => {
              const url = getCurrentUrl();
              closeShell(true);
              openChurchBoardBriefCard(url);
            }
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: 'Preview What Pastor Sees \u2192',
            onClick: () => {
              const url = getCurrentUrl();
              closeShell(true);
              openPastorQuietPreviewSheet({ churchName, fromRole: activeRole, hasPledge: includePledge, shareUrl: url });
            }
          }),
          typeof onOpenForPastors === 'function'
            ? el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Full Pastor Overview', onClick: () => { closeShell(true); onOpenForPastors(); } })
            : null
        ].filter(Boolean)),
        el('details', { class: 'v285-drawer block-gap-sm' }, [
          el('summary', { class: 'v285-drawer-summary', text: 'Interactive Demo: See How the 15-Sec “Ask First” Day-Job Shield Works ▾' }),
          splitBox
        ])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Close', onClick: () => closeShell(true) })
    ]
  });
}

export function openPastorQuietPreviewSheet({ churchName = '', fromRole = 'member', hasPledge = false, shareUrl = '' } = {}) {
  const dna = getChurchDNA();
  const displayChurch = churchName || dna.churchName || getTenant().name || 'Your Church';
  const groupTerm = dna.polity?.smallGroup || 'Small Groups';
  let chosenLead = dna.polity?.careLead || 'Care Lead';
  let hideRides = Boolean(getConfig().hideVolunteerRides);
  const resolvedUrl = shareUrl || buildPersonalizedChurchMirrorUrl({ role: fromRole, pledge: hasPledge });

  const stampFeedback = el('p', { class: 'muted', id: 'w7-shepherd-stamp-status', text: 'Tap either preference above to watch ' + displayChurch + '’s workspace adapt live.' });
  const leadBar = el('div', { class: 'stack-row block-gap-xs', id: 'w7-stamp-lead-bar' });
  const drawLeadBar = () => {
    clear(leadBar);
    ['Care Lead', 'Deacon', 'Elder'].forEach(term => {
      leadBar.appendChild(el('button', {
        type: 'button',
        class: 'chip-btn chip-compact' + (chosenLead === term ? ' is-active' : ''),
        text: term,
        onClick: () => {
          chosenLead = term;
          try {
            const cur = getChurchDNA();
            applyImportedChurchProfile({
              churchName: cur.churchName || displayChurch,
              city: cur.city || '',
              stateCode: cur.stateCode || '',
              zipCode: cur.zipCode || '',
              websiteUrl: cur.websiteUrl || '',
              careLeadTerm: term,
              polityOverride: term === 'Deacon' ? 'baptist' : (term === 'Elder' ? 'presbyterian' : 'non_denom')
            }, cur.websiteUrl || '');
          } catch { /* ignore */ }
          drawLeadBar();
          stampFeedback.textContent = '✓ Updated live: ' + displayChurch + ' now uses “' + term + '” across Care Desk & sign-offs.';
          showToast('Leader label set to ' + term + ' ✓');
        }
      }));
    });
  };
  drawLeadBar();

  const shieldBtn = el('button', {
    type: 'button',
    id: 'w7-stamp-rides-btn',
    class: 'chip-btn chip-compact' + (hideRides ? ' is-active' : ''),
    text: hideRides ? '🛡️ Volunteer Rides: Hidden for Now (Insurance Shield ON)' : '🚗 Volunteer Rides: Allowed (Tap to Hide for Now)',
    onClick: () => {
      hideRides = !hideRides;
      try {
        state.config = { ...(state.config || {}), hideVolunteerRides: hideRides };
      } catch { /* ignore */ }
      shieldBtn.className = 'chip-btn chip-compact' + (hideRides ? ' is-active' : '');
      shieldBtn.textContent = hideRides
        ? '🛡️ Volunteer Rides: Hidden for Now (Insurance Shield ON)'
        : '🚗 Volunteer Rides: Allowed (Tap to Hide for Now)';
      stampFeedback.textContent = hideRides
        ? '✓ Insurance Shield saved: volunteer driving requests stay hidden until leadership enables them.'
        : '✓ Volunteer rides enabled for ' + displayChurch + '’s Porch.';
      showToast(hideRides ? 'Volunteer rides hidden for now ✓' : 'Volunteer rides allowed ✓');
    }
  });

  const senderBadge = fromRole === 'exec'
    ? 'Shared by a leadership teammate'
    : (fromRole === 'care_lead' ? 'Shared by a care / group leader' : 'Shared from inside ' + displayChurch);

  openSheet({
    title: 'Welcome — ' + displayChurch + '’s Quiet Care Preview',
    subtitle: senderBadge + ' · Safe read-only sandbox · Zero sales calls · Keeps your current ChMS.',
    detent: 'full',
    bodyNodes: [
      el('div', { class: 'data-list', id: 'w7-pastor-quiet-preview' }, [
        hasPledge
          ? el('div', { class: 'notice-bar notice-emerald' }, [
              el('strong', { text: 'Burden-Lifter Offer Included: ' }),
              el('span', { text: 'The person who shared this offered to help set it up so it does not land on your desk.' })
            ])
          : null,
        el('div', { class: 'card card-harbor' }, [
          el('span', { class: 'badge badge-harbor', text: '15-Second Picture' }),
          el('p', {
            class: 'block-gap-xs',
            text: 'Imagine a recovering family in ' + displayChurch + '’s ' + groupTerm + ' getting a warm meal and a practical check-in this Thursday — coordinated by three neighbors, without a single phone call hitting your office or a private note leaking onto volunteer screens.'
          })
        ]),
        el('div', { class: 'card card-emerald' }, [
          el('span', { class: 'badge badge-emerald', text: '10-Second Shepherd’s Stamp (Shape It for ' + displayChurch + ')' }),
          el('div', { class: 'field block-gap-xs' }, [
            el('label', { text: '1. Preferred care leadership word:' }),
            leadBar
          ]),
          el('div', { class: 'field block-gap-xs' }, [
            el('label', { text: '2. Insurance Shield boundary:' }),
            shieldBtn
          ]),
          stampFeedback
        ]),
        el('div', { class: 'stack-row block-gap-xs' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-emerald btn-sm',
            text: 'Explore Safe Sandbox',
            onClick: () => closeShell(true)
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-amber btn-sm',
            text: 'Pass to Exec Pastor / ' + chosenLead,
            onClick: () => nativeShareOrCopy({
              title: 'Splice Quiet Preview — ' + displayChurch,
              text: 'Sharing this 60-second read-only care preview tailored for ' + displayChurch + ' (no rush, take a look whenever it fits):',
              url: resolvedUrl
            })
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-harbor btn-sm',
            text: '\u{1F5A8}\uFE0F Print 1-Page Board Brief',
            onClick: () => {
              closeShell(true);
              openChurchBoardBriefCard(resolvedUrl);
            }
          })
        ])
      ].filter(Boolean))
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Close Preview', onClick: () => closeShell(true) })
    ]
  });
}

// ===== 3. FREE STANDALONE ZERO-AD 14-DAY FAMILY CARE PAGE CREATOR & VIEWER =====
export function openStandaloneCarePageViewerSheet(pageObj) {
  if (!pageObj) return;
  const shareUrl = "https://www.splicetogether.com/?care_tide=" + encodeURIComponent(pageObj.shareToken);
  const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const helperNameIn = el('input', { class: 'input', placeholder: 'Your first name (e.g., Hannah M.) to cover an open meal day' });
  const unlockedNoteBar = el('div', { class: 'notice-bar notice-emerald', hidden: true });
  const gridHost = el('div', { class: 'care-tide-ribbon block-gap-sm' });

  const drawDays = () => {
    clear(gridHost);
    const days = Array.isArray(pageObj.days) ? pageObj.days : [];
    for (let i = 0; i < 14; i++) {
      const d = new Date(Date.now() + i * 86400000);
      const slot = days[i] || { dayOffset: i, status: "open", helperLabel: "" };
      const covered = slot.status === "covered";
      gridHost.appendChild(el('button', {
        type: 'button',
        class: 'care-tide-cell ' + (covered ? 'tide-covered' : 'tide-open'),
        onClick: async () => {
          if (covered) { showToast("Covered by " + (slot.helperLabel || "a friend") + " \u2713"); return; }
          const helper = helperNameIn.value.trim() || "A Caring Friend";
          slot.status = "covered"; slot.helperLabel = helper;
          const localMap = idbGet(LOCAL_STANDALONE_PAGES_KEY, {}) || {};
          localMap[pageObj.shareToken] = pageObj;
          idbSet(LOCAL_STANDALONE_PAGES_KEY, localMap);
          let dropNote = pageObj.porchDropNote || "Porch cooler drop-off \u2014 please text instead of knocking.";
          if (typeof navigator === "undefined" || navigator.onLine !== false) {
            const res = await apiClaimStandaloneCarePageDay(pageObj.shareToken, { dayOffset: i, helperLabel: helper }).catch(() => null);
            if (res?.status === 409) { showToast("Good news \u2014 another friend just covered that day!"); return; }
            if (res?.ok && res.data?.porchDropNote) dropNote = res.data.porchDropNote;
          }
          unlockedNoteBar.textContent = "\u2713 Thank you, " + helper + "! Private Drop-Off Note: " + dropNote;
          unlockedNoteBar.hidden = false;
          drawDays();
          showToast("Meal day covered \u2713 Drop-off instructions unlocked above.");
        }
      }, [
        el('span', { class: 'tide-day-lbl', text: DAY_NAMES[d.getDay()] }),
        el('strong', { class: 'tide-sym', text: covered ? '\u2713' : '\u25CB' }),
        el('span', { class: 'tide-date-lbl', text: (d.getMonth() + 1) + '/' + d.getDate() })
      ]));
    }
  };
  drawDays();

  openSheet({
    title: pageObj.recipientLabel + " \u2014 14-Day Care Tide",
    subtitle: pageObj.occasionLabel + " \u00B7 " + pageObj.neighborhoodLabel + " \u00B7 Allergies: " + (pageObj.allergiesNote || "None listed"),
    detent: 'full',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        createQrCodeCardBlock(shareUrl, "Share this ad-free page with small-group friends (zero passwords or popups)"),
        unlockedNoteBar,
        el('div', { class: 'field' }, [el('label', { text: '1. Enter Your First Name, Then Tap Any Amber \u25CB Open Day Below' }), helperNameIn]),
        gridHost,
        el('div', { class: 'card card-amber block-gap-sm' }, [
          el('div', { class: 'wp-hero-top' }, [
            el('div', {}, [
              el('strong', { text: '\u{1F49B} Zero Ads. Zero Tip Jars. Zero Passwords.' }),
              el('p', { class: 'muted', text: 'Wish your whole church cared for families like this?' })
            ]),
            el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Send a 30-Sec Note to My Pastor \u2192', onClick: () => { closeShell(true); openPastorChampionKitSheet(); } })
          ])
        ])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-harbor btn-sm', text: 'Share Link', onClick: () => nativeShareOrCopy({ title: pageObj.recipientLabel + ' Care Tide', text: 'Grab a meal slot (zero login or ads):', url: shareUrl }) }),
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Close Page', onClick: () => closeShell(true) })
    ]
  });
}

export async function openStandaloneCarePageByToken(rawToken) {
  const tok = String(rawToken || "").trim();
  if (!tok) return;
  const localMap = idbGet(LOCAL_STANDALONE_PAGES_KEY, {}) || {};
  if (localMap[tok]) { openStandaloneCarePageViewerSheet(localMap[tok]); return; }
  const res = await apiGetStandaloneCarePage(tok);
  if (res.ok && res.data?.page) {
    localMap[tok] = res.data.page;
    idbSet(LOCAL_STANDALONE_PAGES_KEY, localMap);
    openStandaloneCarePageViewerSheet(res.data.page);
  } else {
    showToast(res.friendlyMessage || "Care Page not found \u2014 you can create a new free 14-day page in 60 seconds.");
  }
}

export function openStandaloneCarePageBuilderSheet() {
  const familyIn = el('input', { class: 'input', maxlength: '55', placeholder: 'e.g., Miller Family (First or household name only)' });
  const occasionSel = el('select', { class: 'select', 'aria-label': 'Care season' }, [
    el('option', { value: 'Surgery & Medical Recovery', text: 'Surgery & Medical Recovery' }),
    el('option', { value: 'New Baby Welcome', text: 'New Baby Welcome' }),
    el('option', { value: 'Grief & Bereavement Support', text: 'Grief & Bereavement Support' }),
    el('option', { value: 'Deployment / Family Transition', text: 'Deployment / Family Transition' })
  ]);
  const areaIn = el('input', { class: 'input', maxlength: '45', placeholder: 'General area or town (e.g., Northside / Meadowbrook)' });
  const dropIn = el('input', { class: 'input', maxlength: '130', placeholder: 'Private drop-off note (only shown AFTER a friend claims a day \u2014 e.g., Blue cooler on porch)' });
  const pickedAllergens = new Set();
  const algGrid = el('div', { class: 'wp-chip-grid' });
  const drawAlg = () => {
    clear(algGrid);
    for (const a of TOP_NINE_ALLERGENS) {
      const on = pickedAllergens.has(a);
      algGrid.appendChild(el('button', { type: 'button', class: 'chip-btn chip-compact' + (on ? ' is-active' : ''), text: on ? ('\u2713 ' + a) : a, onClick: () => { if (on) pickedAllergens.delete(a); else pickedAllergens.add(a); drawAlg(); } }));
    }
  };
  drawAlg();

  openSheet({
    title: 'Create Free 14-Day Family Meal & Care Page',
    subtitle: '100% free, zero banner ads, zero crowdfunding popups, and zero volunteer passwords \u2014 works even before your church joins Splice.',
    detent: 'full',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'cols-2 card-grid' }, [
          el('div', { class: 'field' }, [el('label', { text: 'Family or First Name' }), familyIn]),
          el('div', { class: 'field' }, [el('label', { text: 'Season' }), occasionSel])
        ]),
        el('div', { class: 'field' }, [el('label', { text: 'General Neighborhood / Town' }), areaIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Food Allergies & Kitchen Needs' }), algGrid]),
        el('div', { class: 'field' }, [el('label', { text: 'Private Drop-Off Note (Hidden Until Claimed)' }), dropIn])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: 'Launch 14-Day Care Page \u2192',
        onClick: async () => {
          const recipientLabel = familyIn.value.trim();
          if (!recipientLabel) { showToast("Please enter the family or recipient name."); return; }
          const slug = "care-" + recipientLabel.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 18) + "-" + Math.random().toString(36).slice(2, 6);
          const pageObj = {
            shareToken: slug,
            recipientLabel,
            occasionLabel: occasionSel.value,
            neighborhoodLabel: areaIn.value.trim() || "Local Area",
            allergiesNote: [...pickedAllergens].join(", ") || "No allergies listed",
            porchDropNote: dropIn.value.trim() || "Cooler on porch \u2014 please text instead of knocking.",
            days: Array.from({ length: 14 }, (_, idx) => ({ dayOffset: idx, status: "open", helperLabel: "" }))
          };
          const res = await apiCreateStandaloneCarePage(pageObj).catch(() => ({ ok: false }));
          if (res.ok && res.data?.shareToken) pageObj.shareToken = res.data.shareToken;
          const localMap = idbGet(LOCAL_STANDALONE_PAGES_KEY, {}) || {};
          localMap[pageObj.shareToken] = pageObj;
          idbSet(LOCAL_STANDALONE_PAGES_KEY, localMap);
          closeShell(true);
          openStandaloneCarePageViewerSheet(pageObj);
          showToast("14-Day Family Care Page ready to share \u2713");
        }
      })
    ]
  });
}

// ===== 4. TWO-LANE SUGGESTION & SNAG BOX (CHURCH DESK LANE + FOUNDER WATCHTOWER LANE) =====
export function openTwoLaneFeedbackSheet({ defaultLane = "church_desk", onOpenDoor = null } = {}) {
  const tenant = getTenant();
  const pastorTerm = getTerm("pastor", "Pastor");
  let lane = defaultLane === "founder_product" ? "founder_product" : "church_desk";
  let category = "idea";

  const laneWrap = el('div', { class: 'wp-chip-grid' });
  const catWrap = el('div', { class: 'wp-chip-grid' });
  const crisisAlertBox = el('div', { class: 'notice-bar notice-rose', hidden: true }, [
    el('div', { class: 'data-list' }, [
      el('strong', { text: 'Need Immediate Support Right Now?' }),
      el('span', { text: 'This suggestion box is checked periodically, not 24/7. For urgent safety, medical, or emotional distress, reach a real person immediately:' }),
      el('div', { class: 'stack-row' }, [
        el('a', { href: 'tel:911', class: 'btn btn-rose btn-sm', text: 'Call 911' }),
        el('a', { href: 'tel:988', class: 'btn btn-harbor btn-sm', text: 'Call / Text 988 Lifeline' }),
        typeof onOpenDoor === "function"
          ? el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Private ' + pastorTerm + ' Talk', onClick: () => { closeShell(true); onOpenDoor('pastor'); } })
          : null
      ])
    ])
  ]);

  const nameIn = el('input', { class: 'input', maxlength: '36', placeholder: 'Optional: Your first name (leave blank to send anonymously)' });
  const msgIn = el('textarea', { class: 'textarea', rows: '3', maxlength: '360', placeholder: 'Share an idea, local ministry suggestion, or screen snag\u2026' });
  msgIn.addEventListener("input", () => {
    crisisAlertBox.hidden = !CRISIS_SAFETY_INTERCEPT_RE.test(msgIn.value);
  });

  const paintPills = () => {
    clear(laneWrap);
    for (const opt of [
      { id: "church_desk", label: "\u{1F3DB}\uFE0F For " + tenant.name + " Leaders" },
      { id: "founder_product", label: "\u{1F6E0}\uFE0F For Splice App Builder" }
    ]) {
      laneWrap.appendChild(el('button', { type: 'button', class: 'chip-btn' + (lane === opt.id ? ' is-active' : ''), text: opt.label, onClick: () => { lane = opt.id; paintPills(); } }));
    }
    clear(catWrap);
    for (const c of [
      { id: "idea", label: "\u{1F4A1} Idea / Feature" },
      { id: "care_suggestion", label: "\u{1F91D} Local Care Need" },
      { id: "snag", label: "\u{1F527} Screen Snag / Typo" }
    ]) {
      catWrap.appendChild(el('button', { type: 'button', class: 'chip-btn chip-compact' + (category === c.id ? ' is-active' : ''), text: c.label, onClick: () => { category = c.id; paintPills(); } }));
    }
  };
  paintPills();

  openSheet({
    title: '\u{1F4A1} Suggest an Idea or Report a Snag',
    subtitle: 'Send ministry ideas straight to your church Desk, or send app improvements directly to the Splice builder.',
    detent: 'full',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'field' }, [el('label', { text: '1. Who Should Receive This?' }), laneWrap]),
        el('div', { class: 'field' }, [el('label', { text: '2. Topic' }), catWrap]),
        crisisAlertBox,
        el('div', { class: 'field' }, [el('label', { text: '3. Your Idea or Note (360 chars max)' }), msgIn]),
        el('div', { class: 'field' }, [el('label', { text: '4. First Name (Optional \u2014 Anonymous by Default)' }), nameIn])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: 'Send Note \u2713',
        onClick: async () => {
          const text = msgIn.value.trim();
          if (!text) { showToast("Please type your suggestion or snag first."); return; }
          if (CRISIS_SAFETY_INTERCEPT_RE.test(text)) {
            crisisAlertBox.hidden = false;
            showToast("For urgent safety or medical needs, please use 911, 988, or Private Pastor Talk above.");
            return;
          }
          const roleMap = { l3: "pastor", l2: "care_team", l15: "helper", l1: "member" };
          const dev = getDeviceProfile();
          const entry = {
            feedbackId: "fb_" + Date.now(),
            tenantId: tenant.id,
            lane,
            category,
            senderRole: roleMap[state.layer] || "member",
            senderLabel: nameIn.value.trim() || "Anonymous Member",
            messageText: text,
            telemetry: { build: "v25.6.8", space: state.space, theme: state.theme, fontScale: state.fontScale, device: dev.formFactor || "web" },
            status: "open",
            createdAt: "Just now"
          };
          const localKey = lane === "founder_product" ? LOCAL_FOUNDER_FEEDBACK_KEY : LOCAL_CHURCH_FEEDBACK_KEY;
          const list = idbGet(localKey, []) || [];
          list.unshift(entry);
          idbSet(localKey, list.slice(0, 40));
          const res = await apiSubmitFeedbackSuggestion(entry).catch(() => ({ ok: false }));
          if (res?.status === 422) { crisisAlertBox.hidden = false; return; }
          closeShell(true);
          showToast(lane === "founder_product"
            ? "Sent directly to the Splice Builder inbox \u2014 thank you for making Splice better \u2713"
            : ("Sent to " + tenant.name + " Care Desk \u2713"));
        }
      })
    ]
  });
}
