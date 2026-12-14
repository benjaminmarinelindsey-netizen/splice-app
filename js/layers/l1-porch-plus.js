/**
 * Splice™ v20.3.1 — Home Porch Pulse, Good News & Answered Prayers (D1 Synced),
 * 3-Step Care Progress Tracker, This Week's Walk & Driver Attestation
 * Tier 3 Layer Companion Module (zero innerHTML, zero inline styles, 3-tier acyclic).
 */

import { el, clear, showToast, nativeShareOrCopy } from '../core/dom.js';
import {
  state, getTenant, getConfig, getTerm, getActiveCollection,
  pushGoodNewsItem, celebrateGoodNewsItem, advanceMyCareTracker,
  cancelCareQueueItem, attestVolunteerDriver
} from '../core/state.js';
import {
  apiFetchGoodNews, apiSubmitGoodNews, apiRejoiceGoodNews
} from '../core/api.js';
import { uiIcon, spotArt } from '../core/art.js';
import { idbGet, idbSet } from '../core/storage-idb.js';
import {
  openSheet, closeShell, openSafetyGate, createPredictabilityReceipt
} from '../core/shells.js';
import {
  detectGoodNewsProxyRisk, detectPeerOvershare
} from '../services/safety.js';

const HIDDEN_GOOD_NEWS_KEY = 'splice_v202_hidden_good_news';
const MONDAY_STEP_DONE_KEY = 'splice_v202_monday_step_week';

let lastGoodNewsSyncTenant = '';
let lastGoodNewsSyncTs = 0;

const GOOD_NEWS_KINDS = [
  {
    id: 'Answered Prayer',
    hint: 'Close the loop on something you or our church family prayed for.'
  },
  {
    id: 'Milestone & New Life',
    hint: 'Celebrate a birth, baptism, recovery milestone, graduation, or new job.'
  },
  {
    id: 'Everyday Grace',
    hint: 'Share a quiet moment of peace, provision, or strength during a full week.'
  },
  {
    id: 'Kindness Spotted',
    hint: 'Thank neighbors for practical love without naming someone else’s private struggle.'
  }
];

function getCurrentWeekStamp() {
  const now = new Date();
  const jan1 = new Date(now.getFullYear(), 0, 1);
  const week = Math.ceil((((now - jan1) / 86400000) + jan1.getDay() + 1) / 7);
  return `${now.getFullYear()}-W${week}`;
}

function getVisibleGoodNews() {
  const hiddenIds = new Set(idbGet(HIDDEN_GOOD_NEWS_KEY, []));
  return getActiveCollection('goodNewsFeed').filter(
    item => item && item.status !== 'review_hold' && !hiddenIds.has(item.id)
  );
}

async function hydrateCloudGoodNewsOnce(onMerged) {
  const cfg = getConfig();
  const tenant = getTenant();
  if (cfg.practiceMode || (typeof navigator !== 'undefined' && navigator.onLine === false)) return;
  if (lastGoodNewsSyncTenant === tenant.id && Date.now() - lastGoodNewsSyncTs < 30000) return;

  lastGoodNewsSyncTenant = tenant.id;
  lastGoodNewsSyncTs = Date.now();

  const res = await apiFetchGoodNews(tenant.id);
  if (!res.ok || !Array.isArray(res.data?.items) || !res.data.items.length) return;

  const existing = Array.isArray(state.goodNewsFeed) ? state.goodNewsFeed : [];
  const byId = new Map(existing.map(item => [item.id, item]));
  let addedOrUpdated = false;

  for (const remote of res.data.items) {
    if (!remote?.id) continue;
    if (!byId.has(remote.id)) {
      existing.unshift({
        id: remote.id,
        kind: remote.kind || 'Answered Prayer',
        author: remote.author || 'A Church Neighbor',
        text: remote.text || '',
        visibility: remote.visibility || 'church_wall',
        status: remote.status || 'approved',
        rejoiceCount: Number(remote.rejoiceCount || 1),
        createdAt: String(remote.createdAt || '').slice(0, 10) || 'This Week'
      });
      addedOrUpdated = true;
    } else {
      const localItem = byId.get(remote.id);
      const remoteCount = Number(remote.rejoiceCount || 1);
      if (remoteCount > Number(localItem.rejoiceCount || 1)) {
        localItem.rejoiceCount = remoteCount;
        addedOrUpdated = true;
      }
    }
  }

  if (addedOrUpdated && typeof onMerged === 'function') {
    onMerged();
  }
}

// ===== 1. LIVING PORCH PULSE STRIP (HOME PORCH HEADER) =====
export function renderLivingPorchPulse(container, { onOpenGoodNews = null } = {}) {
  const impacts = getActiveCollection('impactLog');
  const upcoming = getActiveCollection('myUpcoming');
  const goodNews = getVisibleGoodNews();

  const careCount = Math.max(1, impacts.length + upcoming.filter(u => u.type === 'serve').length);
  const praiseCount = goodNews.length;

  const strip = el('div', { class: 'porch-pulse-strip', role: 'region', 'aria-label': 'This week across our church family' }, [
    el('div', { class: 'stack-row' }, [
      uiIcon('spark', { size: 18 }),
      el('span', {
        text: `This week across ${getTenant().name}: ${careCount} neighbor care touch${careCount === 1 ? '' : 'es'} underway · ${praiseCount} answered prayer${praiseCount === 1 ? '' : 's'} & good news shared.`
      })
    ]),
    el('div', { class: 'stack-row' }, [
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: 'Read Good News',
        onClick: () => {
          if (typeof onOpenGoodNews === 'function') onOpenGoodNews();
          else openGoodNewsDrawerSheet();
        }
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        onClick: () => openShareGoodNewsSheet()
      }, [
        uiIcon('plus', { size: 15 }),
        el('span', { text: 'Share Good News' })
      ])
    ])
  ]);

  container.appendChild(strip);
}

// ===== 2. CALM 3-STEP CARE PROGRESS BAR (ZERO BLACK-HOLE ANXIETY) =====
export function renderMyCareProgressStrip(container) {
  const host = el('div', {});
  container.appendChild(host);

  const draw = () => {
    clear(host);
    const activeReqs = getActiveCollection('activeMyRequests');
    if (!activeReqs.length) return;

    const careTeamLabel = getTerm('careTeam', 'Care Team');
    const careLeadLabel = getTerm('careLead', 'Care Lead');

    for (const req of activeReqs.slice(0, 2)) {
      const stg = Number(req.stage) || 1;
      const step1Cls = stg >= 1 ? 'care-progress-step is-done' : 'care-progress-step';
      const step2Cls = stg >= 3
        ? 'care-progress-step is-done'
        : (stg === 2 ? 'care-progress-step is-active' : 'care-progress-step');
      const step3Cls = stg >= 3 ? 'care-progress-step is-active' : 'care-progress-step';

      host.appendChild(el('div', { class: 'card card-emerald card-spaced' }, [
        el('div', { class: 'card-head' }, [
          el('div', {}, [
            el('strong', { text: `Your Open Care Request: ${req.title}` }),
            el('p', { class: 'muted', text: `Preferred timing: ${req.windowLabel || 'This Week'} · Street details stay private until matched.` })
          ]),
          el('span', { class: 'badge badge-emerald', text: `Step ${stg} of 3` })
        ]),
        el('div', { class: 'care-progress-track' }, [
          el('div', { class: step1Cls }, [
            el('strong', { text: `1. ${careTeamLabel} Has This ✓` }),
            el('p', { class: 'muted', text: `Routing quietly to nearby helpers (${careLeadLabel} backup watching).` })
          ]),
          el('div', { class: step2Cls }, [
            el('strong', { text: stg >= 2 ? `2. Neighbor Matched (${req.helperName || 'Confirmed'}) ✓` : '2. Matching a Neighbor' }),
            el('p', { class: 'muted', text: stg >= 2 ? 'Your neighbor helper is confirmed.' : 'Anonymous to peers until someone steps in.' })
          ]),
          el('div', { class: step3Cls }, [
            el('strong', { text: stg >= 3 ? '3. Porch Drop / Help Planned ✓' : '3. Help on the Way' }),
            el('p', { class: 'muted', text: req.windowLabel || 'Scheduled for your chosen window.' })
          ])
        ]),
        el('div', { class: 'stack-row block-gap-sm' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-emerald btn-sm',
            text: 'Mark Completed ✓',
            onClick: () => {
              advanceMyCareTracker(req.id, 4);
              draw();
              showToast('Glad that was covered! Drop-off address details auto-clear on schedule.');
            }
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: 'Cancel Request',
            onClick: () => openSafetyGate({
              title: 'Cancel This Care Request?',
              warning: 'This removes the open request right away so no neighbor makes an extra trip.',
              confirmLabel: 'Cancel Request',
              onConfirm: () => {
                cancelCareQueueItem(req.id);
                draw();
                showToast('Your request was cancelled cleanly.');
              }
            })
          })
        ])
      ]));
    }
  };

  draw();
}

// ===== 3. SHARE GOOD NEWS & 1-TAP ANSWERED PRAYER FLOW (WITH LIVE D1 SYNC) =====
export function openShareGoodNewsSheet({
  prefillKind = 'Answered Prayer',
  prefillNote = '',
  onPosted = null
} = {}) {
  let selectedKind = GOOD_NEWS_KINDS.some(k => k.id === prefillKind)
    ? prefillKind
    : 'Answered Prayer';

  const kindChips = el('div', { class: 'chip-row', role: 'radiogroup', 'aria-label': 'Kind of good news' });
  const kindHintEl = el('p', { class: 'muted block-gap-sm' });

  const drawKinds = () => {
    clear(kindChips);
    const activeMeta = GOOD_NEWS_KINDS.find(k => k.id === selectedKind) || GOOD_NEWS_KINDS[0];
    kindHintEl.textContent = activeMeta.hint;
    for (const k of GOOD_NEWS_KINDS) {
      const active = k.id === selectedKind;
      kindChips.appendChild(el('button', {
        type: 'button',
        class: 'chip-btn',
        role: 'radio',
        'aria-checked': String(active),
        'aria-pressed': String(active),
        text: active ? `${k.id} ✓` : k.id,
        onClick: () => {
          selectedKind = k.id;
          drawKinds();
        }
      }));
    }
  };
  drawKinds();

  const authorIn = el('input', {
    class: 'input',
    maxlength: '40',
    placeholder: 'First name(s) or "A Church Neighbor" (e.g., David & Claire)'
  });

  const textIn = el('textarea', {
    class: 'textarea',
    maxlength: '240',
    value: prefillNote,
    placeholder: 'In 1–3 warm sentences, share how God provided, answered prayer, or met you this week (240 chars max)…'
  });

  const visSel = el('select', { class: 'select', 'aria-label': 'Who can see this good news?' }, [
    el('option', { value: 'church_wall', text: 'Church Family Wall (Members Only)' }),
    el('option', { value: 'sunday_ok', text: 'Church Wall + Okay for Pastor to Celebrate Sunday' }),
    el('option', { value: 'squad_only', text: 'My Neighborhood Care Squad Only' })
  ]);

  const permissionCb = el('input', { type: 'checkbox', checked: true });

  openSheet({
    title: 'Share Good News & Answered Prayer',
    subtitle: 'Short, grateful, text-only encouragement—zero photo feeds or comment threads.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'field' }, [
          el('label', { text: 'What Are We Celebrating?' }),
          kindChips,
          kindHintEl
        ]),
        el('div', { class: 'field' }, [
          el('label', { text: 'Shared By' }),
          authorIn
        ]),
        el('div', { class: 'field' }, [
          el('label', { text: 'Your Good News (Up to 240 Characters)' }),
          textIn
        ]),
        el('div', { class: 'field' }, [
          el('label', { text: 'Where to Share' }),
          visSel
        ]),
        el('label', { class: 'check-tile' }, [
          permissionCb,
          el('span', {
            text: 'Dignity Check: This is my own household’s news (or everyone mentioned gave direct permission to share).'
          })
        ]),
        createPredictabilityReceipt({
          seenBy: visSel.value === 'squad_only'
            ? 'Your local 12-household Neighborhood Care Squad'
            : `Verified ${getTenant().name} members (and Pastor shortlist if Sunday-approved)`,
          replyChannel: 'Warm 1-tap "Rejoicing With You" counts (zero open comment debates)',
          replyWindow: 'Live immediately (or quick Care Lead check if third-party details appear)',
          cancelNote: 'Remove or hide any post in 1 tap anytime.'
        })
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Post Good News ✓',
        onClick: async () => {
          const raw = textIn.value.trim();
          if (!raw) {
            showToast('Please write a brief good-news note first.');
            return;
          }
          const over = detectPeerOvershare(raw, { maxChars: 240 });
          if (over.reasons.includes('street_address')) {
            showToast('Please omit street addresses so household privacy stays protected.');
            return;
          }
          const risk = detectGoodNewsProxyRisk(raw, {
            hasHouseholdPermission: permissionCb.checked
          });
          const authorVal = authorIn.value.trim() || 'A Church Neighbor';
          const tenant = getTenant();
          const cfg = getConfig();

          let cloudId = '';
          let cloudHold = false;
          if (!cfg.practiceMode && (typeof navigator === 'undefined' || navigator.onLine !== false)) {
            const res = await apiSubmitGoodNews({
              tenantId: tenant.id,
              kind: selectedKind,
              author: authorVal,
              text: risk.cleanText,
              visibility: visSel.value,
              hasHouseholdPermission: permissionCb.checked,
              requiresReview: risk.requiresReview
            });
            if (!res.ok && res.status >= 400 && res.status < 500) {
              showToast(res.friendlyMessage);
              return;
            }
            if (res.ok && res.data?.id) {
              cloudId = res.data.id;
              cloudHold = res.data.status === 'review_hold';
            }
          }

          const created = pushGoodNewsItem({
            kind: selectedKind,
            author: authorVal,
            text: risk.cleanText,
            visibility: visSel.value,
            requiresReview: risk.requiresReview || cloudHold
          });
          if (cloudId && created && typeof created === 'object') {
            created.id = cloudId;
          }

          closeShell(true);
          if (typeof onPosted === 'function') onPosted();
          showToast(
            (risk.requiresReview || cloudHold)
              ? `Thank you! Sent to a ${getTerm('careLead', 'Care Lead')} for a quick privacy check before posting.`
              : 'Good news shared—rejoicing with your household!'
          );
        }
      })
    ]
  });
}

export function markPrayerAnsweredFlow({ prayerTitle = '', onCompleted = null } = {}) {
  const starter = prayerTitle
    ? `Update on "${prayerTitle.slice(0, 60)}": `
    : '';
  openShareGoodNewsSheet({
    prefillKind: 'Answered Prayer',
    prefillNote: starter,
    onPosted: onCompleted
  });
}

// ===== 4. GOOD NEWS & ANSWERED PRAYERS WALL CARD + DRAWER =====
export function renderGoodNewsWallCard(container, { compact = false } = {}) {
  const card = el('div', { class: 'card card-amber card-spaced', id: 'l1-good-news-wall' });
  container.appendChild(card);

  const draw = () => {
    if (!card.isConnected) return;
    clear(card);
    const items = getVisibleGoodNews();
    const shown = compact ? items.slice(0, 3) : items.slice(0, 12);

    card.appendChild(el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'Good News & Answered Prayers' }),
        el('p', {
          class: 'muted',
          text: 'Real answers to prayer and everyday grace across our church family.'
        })
      ]),
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        onClick: () => openShareGoodNewsSheet({ onPosted: draw })
      }, [
        uiIcon('plus', { size: 15 }),
        el('span', { text: 'Share Good News' })
      ])
    ]));

    if (!shown.length) {
      card.appendChild(el('div', { class: 'empty-state block-gap-sm' }, [
        spotArt('good-news', { variant: 'two-tone' }),
        el('strong', { text: 'Start Our First Good-News Note This Week' }),
        el('p', {
          class: 'muted',
          text: 'Did a prayer lift, a neighbor show kindness, or a hard week turn a corner? Share a 2-sentence praise.'
        }),
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: 'Share Answered Prayer →',
          onClick: () => openShareGoodNewsSheet({ onPosted: draw })
        })
      ]));
      return;
    }

    const list = el('div', { class: 'data-list block-gap-sm' });
    for (const item of shown) {
      const rejoiceBtn = el('button', {
        type: 'button',
        class: 'btn btn-emerald btn-sm',
        text: `Rejoicing With You (${Number(item.rejoiceCount || 1)})`,
        onClick: async () => {
          const nextCount = celebrateGoodNewsItem(item.id, { silent: true });
          rejoiceBtn.textContent = `Rejoicing With You (${nextCount}) ✓`;
          if (!getConfig().practiceMode && String(item.id || '').startsWith('gn_')) {
            const res = await apiRejoiceGoodNews(item.id);
            if (res.ok && Number.isFinite(res.data?.rejoiceCount)) {
              item.rejoiceCount = res.data.rejoiceCount;
              rejoiceBtn.textContent = `Rejoicing With You (${item.rejoiceCount}) ✓`;
            }
          }
        }
      });

      const moreFold = el('details', { class: 'more-details-fold' }, [
        el('summary', { text: 'More ▾' }),
        el('div', { class: 'stack-row block-gap-sm' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: 'Hide for Care Lead Review',
            onClick: () => {
              const hidden = idbGet(HIDDEN_GOOD_NEWS_KEY, []);
              idbSet(HIDDEN_GOOD_NEWS_KEY, [...new Set([...hidden, item.id])]);
              draw();
              showToast('Hidden from your view and flagged quietly for Care Lead review.');
            }
          })
        ])
      ]);

      list.appendChild(el('div', { class: 'brief-box' }, [
        el('div', { class: 'stack-row' }, [
          el('span', { class: 'badge badge-amber', text: item.kind || 'Good News' }),
          el('strong', { text: item.author || 'Church Neighbor' }),
          el('span', { class: 'muted', text: item.createdAt || 'This Week' }),
          item.visibility === 'sunday_ok'
            ? el('span', { class: 'badge badge-emerald', text: 'Okay for Sunday' })
            : null
        ].filter(Boolean)),
        el('p', { class: 'block-gap-sm', text: item.text }),
        el('div', { class: 'stack-row block-gap-sm' }, [rejoiceBtn]),
        moreFold
      ]));
    }
    card.appendChild(list);
  };

  draw();
  hydrateCloudGoodNewsOnce(draw);
}

export function openGoodNewsDrawerSheet() {
  const wrap = el('div', {});
  renderGoodNewsWallCard(wrap, { compact: false });
  openSheet({
    title: `${getTenant().name} — Good News & Answered Prayers`,
    subtitle: 'Rejoice with those who rejoice across our church family.',
    bodyNodes: [wrap],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Close', onClick: () => closeShell(true) })
    ]
  });
}

// ===== 5. THIS WEEK'S WALK (2-MIN PRAYER PAUSE + MONDAY STEP + 3 DINNER QUESTIONS) =====
export function openTwoMinutePrayerPauseSheet({ neighborName = '' } = {}) {
  const cfg = getConfig();
  const tenant = getTenant();
  const goodNews = getVisibleGoodNews();
  const focusNeighbor = neighborName || 'one neighbor on your street or daily drive';

  const scriptureText = cfg.welcomeLine || 'Carry each other’s burdens, and in this way you will fulfill the law of Christ.';
  const churchFocus = `Lift up households at ${tenant.name} walking through recovery, grief, or thin margin this week${goodNews[0] ? `—and thank God with ${goodNews[0].author} for ${goodNews[0].kind.toLowerCase()}.` : '.'}`;
  const neighborPrompt = `Pray by name for ${focusNeighbor}: ask God to give them peace in their home and show you one simple way to encourage them this week.`;

  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;
  let speaking = false;

  const stopAudio = () => {
    if (canSpeak) {
      try { window.speechSynthesis.cancel(); } catch { /* ignore */ }
    }
    speaking = false;
  };

  const listenBtn = canSpeak
    ? el('button', {
        type: 'button',
        class: 'btn btn-harbor btn-sm',
        text: 'Listen Aloud (2 Min)',
        onClick: () => {
          if (speaking) {
            stopAudio();
            listenBtn.textContent = 'Listen Aloud (2 Min)';
            return;
          }
          stopAudio();
          const utter = new SpeechSynthesisUtterance(
            `Two-minute church prayer pause. First, rest in Scripture: ${scriptureText}. Second, pray for our church family: ${churchFocus}. Third, pray for your neighbor: ${neighborPrompt}. Amen.`
          );
          utter.rate = 0.92;
          utter.onend = () => {
            speaking = false;
            if (listenBtn.isConnected) listenBtn.textContent = 'Listen Aloud (2 Min)';
          };
          utter.onerror = () => {
            speaking = false;
            if (listenBtn.isConnected) listenBtn.textContent = 'Listen Aloud (2 Min)';
          };
          speaking = true;
          listenBtn.textContent = 'Stop Audio';
          window.speechSynthesis.speak(utter);
        }
      })
    : null;

  openSheet({
    title: '2-Minute Church Prayer Pause',
    subtitle: 'A short Scripture reading, one real church need, and one neighbor to pray for (works offline).',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'script-quote' }, [
          el('strong', { text: '1. Be Still & Rest in Scripture' }),
          el('p', { class: 'block-gap-sm', text: `“${scriptureText}”` })
        ]),
        el('div', { class: 'brief-box' }, [
          el('strong', { text: '2. Lift Up Our Church Family' }),
          el('p', { class: 'muted block-gap-sm', text: churchFocus })
        ]),
        el('div', { class: 'brief-box' }, [
          el('strong', { text: '3. Pray for a Neighbor Near You' }),
          el('p', { class: 'muted block-gap-sm', text: neighborPrompt })
        ])
      ])
    ],
    footerNodes: [
      listenBtn,
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Amen · Done',
        onClick: () => {
          stopAudio();
          closeShell(true);
        }
      })
    ].filter(Boolean)
  });
}

export function renderThisWeeksWalkCard(container, { neighborName = '' } = {}) {
  const cfg = getConfig();
  const weekStamp = getCurrentWeekStamp();
  const card = el('div', { class: 'card card-harbor card-spaced', id: 'l1-this-weeks-walk' });
  container.appendChild(card);

  const draw = () => {
    clear(card);
    const stepDone = idbGet(MONDAY_STEP_DONE_KEY, '') === weekStamp;
    const questions = Array.isArray(cfg.dinnerQuestions) && cfg.dinnerQuestions.length
      ? cfg.dinnerQuestions
      : [
          'Where did you notice unexpected kindness or grace this week?',
          'What felt heavy this week that you do not need to carry alone?',
          'Who is one neighbor near us we can pray for or encourage before Sunday?'
        ];

    card.appendChild(el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'This Week’s Walk — From Sunday Into Everyday Life' }),
        el('p', {
          class: 'muted',
          text: 'One 2-minute prayer pause, one practical weekday step, and three simple dinner-table questions.'
        })
      ]),
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: '2-Min Prayer Pause',
        onClick: () => openTwoMinutePrayerPauseSheet({ neighborName })
      })
    ]));

    card.appendChild(el('div', { class: 'data-row block-gap-sm' }, [
      el('div', {}, [
        el('strong', { text: 'Everyday Step This Week' }),
        el('p', {
          class: 'muted',
          text: cfg.mondayStepPrompt || 'Reach out to one neighbor or coworker you have not spoken with lately and ask how their week is going.'
        })
      ]),
      el('button', {
        type: 'button',
        class: stepDone ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
        text: stepDone ? 'Practicing This Week ✓' : 'I’ll Take This Step',
        onClick: () => {
          idbSet(MONDAY_STEP_DONE_KEY, stepDone ? '' : weekStamp);
          draw();
          if (!stepDone) showToast('Saved privately on your device—cheering you on this week.');
        }
      })
    ]));

    const dinnerFold = el('details', { class: 'more-details-fold' }, [
      el('summary', { text: '3 Dinner-Table Questions for Home or Shared Meals ▾' }),
      el('div', { class: 'data-list block-gap-sm' }, [
        ...questions.map((q, idx) =>
          el('div', { class: 'data-row' }, [
            el('span', { text: `${idx + 1}. ${q}` })
          ])
        ),
        el('div', { class: 'stack-row' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: 'Share Table Questions',
            onClick: () => nativeShareOrCopy({
              title: `${getTenant().name} — 3 Dinner-Table Questions`,
              text: questions.map((q, i) => `${i + 1}. ${q}`).join('\n')
            })
          })
        ])
      ])
    ]);
    card.appendChild(dinnerFold);
  };

  draw();
}

// ===== 6. VOLUNTEER DRIVER LICENSE & PERSONAL AUTO INSURANCE ATTESTATION =====
export function ensureVolunteerDriverAttested(onConfirmed) {
  if (state.profile?.driverInsuranceConfirmed) {
    if (typeof onConfirmed === 'function') onConfirmed();
    return;
  }

  const licCb = el('input', { type: 'checkbox' });
  const insCb = el('input', { type: 'checkbox' });

  openSheet({
    title: 'Quick Volunteer Driver Check (Once a Year)',
    subtitle: 'Required before claiming rides, carpools, or deliveries because federal volunteer immunity excludes motor vehicles.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar',
          text: 'Insurance & Safety Note (42 U.S.C. \u00A7 14503): Your personal auto insurance serves as primary coverage during neighbor rides or deliveries. Rides are curb-to-door accompaniment only (no physical lifting or wheelchair medical transfers), and never transport a single unrelated minor 1-on-1.'
        }),
        el('label', { class: 'check-tile' }, [
          licCb,
          el('span', { text: 'I am 18 or older and hold a valid, unrestricted state driver’s license.' })
        ]),
        el('label', { class: 'check-tile' }, [
          insCb,
          el('span', { text: 'My vehicle carries active personal auto liability insurance meeting or exceeding state minimums, and is safe to drive.' })
        ])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Confirm & Continue ✓',
        onClick: () => {
          if (!licCb.checked || !insCb.checked) {
            showToast('Please check both driver and auto-insurance confirmations first.');
            return;
          }
          attestVolunteerDriver();
          closeShell(true);
          showToast('Annual volunteer driver check saved.');
          if (typeof onConfirmed === 'function') onConfirmed();
        }
      })
    ]
  });
}

// ===== 7. STRUCTURED 120-CHAR PEER NEED TEMPLATE & ANONYMOUS-UNTIL-CLAIMED HELPER =====
export function evaluateStructuredHelpInput(rawSummary, {
  isAnonymous = true,
  category = 'Practical Help',
  windowLabel = 'This Week',
  areaLabel = 'Local Area'
} = {}) {
  const check = detectPeerOvershare(rawSummary, { maxChars: 120 });
  const peerLabel = isAnonymous
    ? `A household in ${areaLabel} needs ${category.toLowerCase()} (${windowLabel})`
    : `${category} (${windowLabel})`;
  return {
    ...check,
    peerTitle: peerLabel,
    dignityMode: isAnonymous ? 'anonymous_until_claimed' : 'first_name_visible'
  };
}