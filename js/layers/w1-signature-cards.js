import { getBespokeDemoSeeds } from '../core/church-dna.js';
import { getChurchDNA } from '../core/state.js';
import { el, clear, showToast, recordReversibleAction } from '../core/dom.js';
import { state, getTenant, getConfig, getTerm, recordCompletedServe, updateCareQueueStatus, pushCareQueueItem, setSpace, notify, resolveLaneInvolvement } from '../core/state.js';
import { renderMultiSeasonCareTideControls } from './w10-wave2-caregiving.js';
import { FIVE_CARE_TIDE_SEASONS } from '../services/pastor-sanctuary-crypto.js';
import { idbGet, idbSet } from '../core/storage-idb.js';
import { apiClaimCareSeat, apiReleaseCareSeat, apiFetchCareSeats, apiCreateWarmIntro, apiRespondWarmIntro, apiSendPrayerGlow } from '../core/api.js';
import { openConflictRedirect } from '../core/shells.js';
import { ensureVolunteerDriverAttested } from './l1-porch-plus.js';

const CLAIMED_STOPS_KEY = 'splice_v223_claimed_stops';
const CARE_TIDE_CLAIMS_KEY = 'splice_v223_care_tide_days';
const WARM_INTROS_KEY = 'splice_v223_warm_intros';
const PRAYER_GLOW_KEY = 'splice_v223_prayer_glows';
export const PUBLIC_SHORTENER_CLIENT_RE = /\b(?:https?:\/\/)?(?:bit\.ly|tinyurl\.com|t\.co|goo\.gl|ow\.ly|is\.gd|buff\.ly|rb\.gy|cutt\.ly|shorturl\.at)\/\S+/i;
export function containsPublicUrlShortener(text = "") { return PUBLIC_SHORTENER_CLIENT_RE.test(String(text || "")); }
function readClaimedStops() { const map = idbGet(CLAIMED_STOPS_KEY, {}); return (map && typeof map === "object") ? { ...map } : {}; }
function writeClaimedStops(nextMap) { idbSet(CLAIMED_STOPS_KEY, nextMap || {}); }
function readWarmIntros() { const list = idbGet(WARM_INTROS_KEY, null); return Array.isArray(list) ? [...list] : []; }
function writeWarmIntros(list) { idbSet(WARM_INTROS_KEY, Array.isArray(list) ? list.slice(0, 30) : []); }

let lastSeatsHydrateTs = 0;
function hydrateRemoteSeatsInBackground(onMerged) {
  if (getConfig().practiceMode || (typeof navigator !== "undefined" && navigator.onLine === false) || Date.now() - lastSeatsHydrateTs < 20000) return;
  lastSeatsHydrateTs = Date.now();
  apiFetchCareSeats(getTenant().id).then(res => {
    if (!res.ok || !Array.isArray(res.data?.seats)) return;
    const cur = readClaimedStops(); let changed = false;
    for (const s of res.data.seats) {
      if (s?.seatId && (!cur[s.seatId] || cur[s.seatId].status !== s.status)) {
        cur[s.seatId] = { ...(cur[s.seatId] || {}), id: s.seatId, title: cur[s.seatId]?.title || ("Neighbor Stop (" + s.seatId + ")"), status: s.status, claimedByLabel: s.claimedByLabel || "A Church Neighbor" };
        changed = true;
      }
    }
    if (changed) { writeClaimedStops(cur); if (typeof onMerged === "function") onMerged(); }
  }).catch(() => {});
}

export async function createDoubleBlindWarmIntro({ skillId = "whole_life_skill", skillLabel = "Practical Encouragement", targetName = "Church Member", contextNote = "20-minute friendly intro conversation" } = {}) {
  if (containsPublicUrlShortener(contextNote)) { showToast("Please use full links rather than shortened URLs so carrier texts deliver reliably."); return { ok: false, error: "public_shortener_prohibited" }; }
  const introId = "wi_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6);
  const cleanEntry = { introId, skillSignalId: String(skillId).slice(0, 64), skillLabel: String(skillLabel).slice(0, 80), targetDisplayLabel: String(targetName).slice(0, 48), contextNote: String(contextNote).slice(0, 140), status: "pending", createdAt: "Today" };
  const list = readWarmIntros(); list.unshift(cleanEntry); writeWarmIntros(list);
  if (!getConfig().practiceMode && (typeof navigator === "undefined" || navigator.onLine !== false)) {
    apiCreateWarmIntro({ tenantId: getTenant().id, introId, skillSignalId: cleanEntry.skillSignalId, skillLabel: cleanEntry.skillLabel, targetMemberHash: state?.memberHash || "member_local", targetDisplayLabel: cleanEntry.targetDisplayLabel, contextNote: cleanEntry.contextNote }).catch(() => {});
  }
  showToast("Sent private Ask-First check to " + cleanEntry.targetDisplayLabel + " \u2014 their contact info stays private until they accept \u2713");
  return { ok: true, introId };
}

export async function respondToDoubleBlindWarmIntro(introId, decision = "accepted") {
  const list = readWarmIntros(); const item = list.find(x => x.introId === introId);
  if (!item) return { ok: false };
  const prevStatus = item.status, nextStatus = decision === "accepted" ? "accepted" : "declined_gracefully";
  item.status = nextStatus; writeWarmIntros(list);
  recordReversibleAction({ id: "intro_" + introId, label: (nextStatus === "accepted" ? "Accepted intro: " : "Declined intro: ") + item.skillLabel, onUndo: () => { const latest = readWarmIntros(); const hit = latest.find(x => x.introId === introId); if (hit) { hit.status = prevStatus; writeWarmIntros(latest); notify(); } } });
  if (!getConfig().practiceMode && (typeof navigator === "undefined" || navigator.onLine !== false)) apiRespondWarmIntro({ tenantId: getTenant().id, introId, decision }).catch(() => {});
  notify();
  return { ok: true, status: nextStatus };
}

export async function claimNeighborStopAtomic(stop, { surfaceType = "favor", alternates = [], onChanged = null } = {}) {
  if (!stop?.id) return { ok: false };
  const runClaim = async () => {
    if (stop.simulateConflict) {
      stop.simulateConflict = false;
      openConflictRedirect({ claimedBy: "Another Church Neighbor", alternates: alternates.filter(a => a.id !== stop.id && a.status === "open"), onPickAlternate: alt => { claimNeighborStopAtomic(alt, { surfaceType, alternates, onChanged }); } });
      return { ok: false, conflict: true };
    }
    if (!getConfig().practiceMode && (typeof navigator === "undefined" || navigator.onLine !== false)) {
      const edgeRes = await apiClaimCareSeat({ tenantId: getTenant().id, seatId: stop.id, surfaceType, memberHash: state?.memberHash || "member_local", claimedByLabel: state?.profile?.displayName || "A Church Neighbor" });
      if (edgeRes.status === 409) {
        openConflictRedirect({ claimedBy: edgeRes.data?.claimedBy || "Another Church Neighbor", alternates: alternates.filter(a => a.id !== stop.id && a.status === "open"), onPickAlternate: alt => { claimNeighborStopAtomic(alt, { surfaceType, alternates, onChanged }); } });
        return { ok: false, conflict: true };
      }
    }
    const map = readClaimedStops();
    map[stop.id] = { id: stop.id, title: stop.revealTitle || stop.title || "Neighbor Favor", windowLabel: stop.window_label || stop.windowLabel || "This Week", tier: stop.tier || "Porch Drop", status: "claimed", claimedBySelf: true, claimedAt: new Date().toISOString() };
    writeClaimedStops(map); stop.status = "claimed";
    recordReversibleAction({ id: "claim_" + stop.id, label: "Claimed stop: " + (stop.title || stop.id), onUndo: () => { releaseNeighborStopAtomic(stop.id, { completed: false, needRef: stop, onChanged }); } });
    showToast("Spot covered \u2713 Practical drop-off details unlocked in My Claimed Stops.");
    if (typeof onChanged === "function") onChanged();
    return { ok: true };
  };
  if (stop.requiresDriving) { ensureVolunteerDriverAttested(() => { runClaim(); }); return { ok: true, pendingAttestation: true }; }
  return runClaim();
}

export async function releaseNeighborStopAtomic(stopId, { completed = false, needRef = null, onChanged = null } = {}) {
  const map = readClaimedStops();
  if (completed) {
    if (map[stopId]) map[stopId].status = "completed";
    writeClaimedStops(map);
    const triggeredRest = recordCompletedServe();
    showToast(triggeredRest ? "Thank you! 3 favors covered in 14 days \u2014 automatic Quiet Week rest breather turned on \u2713" : "Marked completed \u2014 thank you for stepping in \u2713");
  } else {
    delete map[stopId]; writeClaimedStops(map); if (needRef) needRef.status = "open";
    showToast("Released spot cleanly so another neighbor can cover it.");
  }
  if (!getConfig().practiceMode && (typeof navigator === "undefined" || navigator.onLine !== false)) apiReleaseCareSeat({ tenantId: getTenant().id, seatId: stopId, completed }).catch(() => {});
  if (typeof onChanged === "function") onChanged();
}

export function renderPorchSignatureZone(container, { prayers = [], openCoreDoor = null } = {}) {
  if (!container) return;
  const pendingIntros = readWarmIntros().filter(x => x.status === "pending");
  if (pendingIntros.length > 0) {
    const intro = pendingIntros[0];
    container.appendChild(el('section', { class: 'card card-amber card-spaced' }, [
      el('div', { class: 'wp-hero-top' }, [
        el('div', {}, [
          el('span', { class: 'badge badge-amber', text: 'Private Ask-First Check' }),
          el('h3', { class: 'block-gap-sm', text: 'Open to a 20-Minute Intro Using Your Background?' }),
          el('p', { class: 'muted', text: 'A leader noticed your ' + intro.skillLabel + ' background (' + intro.contextNote + '). Your phone/email has NOT been shared.' })
        ]),
        el('div', { class: 'stack-row' }, [
          el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: '\u2713 Happy to Help', onClick: () => { respondToDoubleBlindWarmIntro(intro.introId, 'accepted'); showToast('Thank you! Your leader will make a warm introduction \u2713'); } }),
          el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Decline Kindly \u2014 No Pressure', onClick: () => { respondToDoubleBlindWarmIntro(intro.introId, 'declined_gracefully'); showToast('Declined kindly \u2014 thank you for protecting your schedule.'); } })
        ])
      ])
    ]));
  }
  const activePrayer = prayers.find(p => !p.answered && !p.flagged) || prayers[0] || { id: 'p_default', text: 'Strength, peace, and steady recovery for church households walking through medical appointments this week.', count: 5 };
  const glowCounts = idbGet(PRAYER_GLOW_KEY, {});
  let currentCount = Math.max(Number(activePrayer.count || 1), Number(glowCounts[activePrayer.id] || 0)), timerId = null, secsLeft = 0;
  const countBadge = el('span', { class: 'badge badge-emerald', text: currentCount + ' neighbors prayed' });
  const actionBtn = el('button', { type: 'button', class: 'btn btn-emerald btn-sm', text: '\u{1F56F}\uFE0F Pray for 30 Seconds' });
  const glowCard = el('section', { class: 'card card-emerald card-spaced prayer-glow-card', role: 'region', 'aria-label': '30-second church prayer pause' }, [
    el('div', { class: 'wp-hero-top' }, [
      el('div', {}, [
        el('span', { class: 'greeting-kicker', text: 'Lift Up One Neighbor Right Now' }),
        el('p', { class: 'prayer-glow-quote', text: '\u201C' + activePrayer.text + '\u201D' })
      ]),
      countBadge
    ]),
    el('div', { class: 'stack-row block-gap-sm' }, [
      actionBtn,
      typeof openCoreDoor === 'function' ? el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Share Prayer or Good News', onClick: () => openCoreDoor('prayer') }) : null
    ])
  ]);
  actionBtn.addEventListener("click", () => {
    if (timerId) { clearInterval(timerId); timerId = null; glowCard.classList.remove("prayer-glow-active"); actionBtn.textContent = "\u{1F56F}\uFE0F Prayed Together \u2713"; return; }
    currentCount += 1; activePrayer.count = currentCount;
    idbSet(PRAYER_GLOW_KEY, { ...(idbGet(PRAYER_GLOW_KEY, {}) || {}), [activePrayer.id]: currentCount });
    countBadge.textContent = currentCount + " neighbors prayed"; glowCard.classList.add("prayer-glow-active"); secsLeft = 30;
    actionBtn.textContent = "\u{1F56F}\uFE0F Holding in Prayer (" + secsLeft + "s \u00B7 Tap to Finish)";
    if (!getConfig().practiceMode && (typeof navigator === "undefined" || navigator.onLine !== false)) {
      apiSendPrayerGlow({ tenantId: getTenant().id, prayerId: activePrayer.id }).then(res => { if (res.ok && Number(res.data?.prayCount) > currentCount) { currentCount = Number(res.data.prayCount); countBadge.textContent = currentCount + " neighbors prayed"; } }).catch(() => {});
    }
    timerId = setInterval(() => {
      if (!glowCard.isConnected) { clearInterval(timerId); timerId = null; return; }
      secsLeft -= 1;
      if (secsLeft <= 0) { clearInterval(timerId); timerId = null; glowCard.classList.remove("prayer-glow-active"); actionBtn.textContent = "\u{1F56F}\uFE0F Amen \u00B7 Prayed \u2713"; showToast("Thank you for pausing 30 seconds to pray."); }
      else actionBtn.textContent = "\u{1F56F}\uFE0F Holding in Prayer (" + secsLeft + "s \u00B7 Tap to Finish)";
    }, 1000);
  });
  container.appendChild(glowCard);
}

export function renderPitchInSignatureZone(container, { openNeeds = [], onDownloadIcs = null, onChanged = null } = {}) {
  if (!container) return;
  hydrateRemoteSeatsInBackground(onChanged);
  const claimedMap = readClaimedStops();
  const myClaimedList = Object.values(claimedMap).filter(c => c && c.status === "claimed" && c.claimedBySelf !== false);
  if (myClaimedList.length > 0) {
    container.appendChild(el('section', { class: 'card card-emerald card-spaced' }, [
      el('div', { class: 'wp-hero-top' }, [
        el('h2', { text: '\u2713 My Claimed Stops (' + myClaimedList.length + ')' }),
        el('span', { class: 'badge badge-emerald', text: 'Drop-Off Instructions Unlocked' })
      ]),
      el('div', { class: 'data-list block-gap-sm' }, myClaimedList.map(stop => {
        const matchNeed = openNeeds.find(n => n.id === stop.id) || null;
        return el('div', { class: 'data-row wp-check-row' }, [
          el('div', {}, [el('strong', { text: stop.title }), el('p', { class: 'muted', text: stop.windowLabel + ' \u00B7 ' + stop.tier })]),
          el('div', { class: 'stack-row' }, [
            typeof onDownloadIcs === 'function' ? el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '+ Calendar', onClick: () => onDownloadIcs(stop.title, stop.windowLabel, 1) }) : null,
            el('button', { type: 'button', class: 'btn btn-emerald btn-sm', text: 'Mark Done \u2713', onClick: () => releaseNeighborStopAtomic(stop.id, { completed: true, needRef: matchNeed, onChanged }) }),
            el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Release', onClick: () => releaseNeighborStopAtomic(stop.id, { completed: false, needRef: matchNeed, onChanged }) })
          ])
        ]);
      }))
    ]));
  }
  const available = openNeeds.filter(n => n.status === "open" && claimedMap[n.id]?.status !== "claimed" && claimedMap[n.id]?.status !== "completed");
  const topThree = available.sort((a, b) => (b.quick15 ? 1 : 0) - (a.quick15 ? 1 : 0)).slice(0, 3);
  if (!topThree.length) return;
  container.appendChild(el('section', { class: 'card card-amber card-spaced' }, [
    el('div', { class: 'wp-hero-top' }, [
      el('div', {}, [
        el('h2', { text: 'Quick 20-Minute Neighbor Stops Along Your Way' }),
        el('p', { class: 'muted', text: 'Anonymous until you claim \u2014 pick one quick stop that fits your week.' })
      ]),
      state.quietWeek ? el('span', { class: 'badge badge-emerald', text: 'Quiet Week Active \u00B7 Browsing Only' }) : el('span', { class: 'badge badge-amber', text: topThree.length + ' Best Matches' })
    ]),
    el('div', { class: 'ticket-stub-grid block-gap-sm' }, topThree.map(item => {
      const timeEst = item.quick15 ? '15\u201320 Min' : (item.fromHome ? '10 Min \u00B7 Home' : '30\u201345 Min');
      const stubEl = el('article', { class: 'ticket-stub-card' });
      stubEl.append(
        el('div', { class: 'ticket-stub-left' }, [
          el('strong', { class: 'ticket-stub-mins', text: timeEst }),
          el('span', { class: 'ticket-stub-tier', text: item.fromHome ? 'From Home' : (item.requiresDriving ? 'Driver Check' : 'Porch Drop') })
        ]),
        el('div', { class: 'ticket-stub-right' }, [
          el('strong', { text: item.title }),
          el('p', { class: 'muted', text: item.window_label + (item.kidFriendly ? ' \u00B7 Family-Friendly' : '') }),
          el('div', { class: 'stack-row block-gap-sm' }, [
            el('button', {
              type: 'button',
              class: 'btn btn-amber btn-sm',
              text: 'Cover This Stop \u2192',
              onClick: () => {
                stubEl.classList.add("is-claiming");
                try { if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") navigator.vibrate([12, 22, 12]); } catch {}
                setTimeout(() => {
                  claimNeighborStopAtomic(item, { surfaceType: "favor", alternates: available, onChanged });
                }, 140);
              }
            })
          ])
        ])
      );
      return stubEl;
    }))
  ]));
}

function syncCareTideDayToCarePages(dayIndex, isCovered) {
  try {
    const raw = localStorage.getItem("splice_v184_care_pages");
    if (!raw) return;
    const pages = JSON.parse(raw);
    const cp = Array.isArray(pages) ? pages.find(p => p.shareToken === "peterson-recovery" || p.id === "cp1") : null;
    if (cp && Array.isArray(cp.slots) && cp.slots[dayIndex % cp.slots.length]) {
      const slot = cp.slots[dayIndex % cp.slots.length];
      slot.status = isCovered ? "claimed" : "open";
      slot.claimedBy = isCovered ? "You (Care Tide)" : "";
      localStorage.setItem("splice_v184_care_pages", JSON.stringify(pages));
    }
  } catch {}
}

export function renderTogetherCareTideZone(container, { onOpenFullCarePage = null } = {}) {
  if (!container) return;
  const DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const baseStates = ["covered", "covered", "covered", "open", "covered", "freezer_full", "covered", "open", "open", "covered", "open", "freezer_full", "open", "covered"];
  const ribbonWrap = el('section', { class: 'card card-emerald card-spaced', role: 'region', 'aria-label': '14-Day Care Tide Overview' });
  const drawRibbon = () => {
    clear(ribbonWrap); const latestSaved = idbGet(CARE_TIDE_CLAIMS_KEY, {}); const cells = []; let week2OpenCount = 0;
    for (let i = 0; i < 14; i++) {
      const d = new Date(Date.now() + i * 86400000), dayKey = "cp1_day_" + i, status = latestSaved[dayKey] || baseStates[i];
      if (i >= 7 && status === "open") week2OpenCount += 1;
      const symbol = status === "covered" ? "\u2713" : (status === "freezer_full" ? "\u{1F372}" : "\u25CB");
      const statusWord = status === "covered" ? "Covered" : (status === "freezer_full" ? "Freezer Full" : "Open");
      cells.push(el('button', {
        type: 'button',
        class: 'care-tide-cell tide-' + status + (i >= 7 && status === 'open' ? ' tide-week2-dip' : ''),
        'aria-label': DAY_SHORT[d.getDay()] + ' ' + (d.getMonth() + 1) + '/' + d.getDate() + ': ' + statusWord,
        onClick: () => {
          if (status === "freezer_full") { showToast("Freezer is stocked that day \u2014 a quick encouragement card or pharmacy errand is most helpful!"); return; }
          if (status === "covered" && latestSaved[dayKey] !== "covered") { showToast("Already covered by a neighbor \u2014 tap any amber \u25CB Open day to step in!"); return; }
          if (latestSaved[dayKey] === "covered") { const next = { ...latestSaved }; delete next[dayKey]; idbSet(CARE_TIDE_CLAIMS_KEY, next); syncCareTideDayToCarePages(i, false); apiReleaseCareSeat({ tenantId: getTenant().id, seatId: dayKey, completed: false }).catch(() => {}); drawRibbon(); showToast("Released meal day so another household can cover it."); return; }
          const next = { ...latestSaved, [dayKey]: "covered" }; idbSet(CARE_TIDE_CLAIMS_KEY, next); syncCareTideDayToCarePages(i, true);
          apiClaimCareSeat({ tenantId: getTenant().id, seatId: dayKey, surfaceType: "care_tide", claimedByLabel: "A Church Neighbor" }).catch(() => {});
          recordReversibleAction({ id: "tide_" + dayKey, label: "Claimed Care Tide meal (" + DAY_SHORT[d.getDay()] + " " + (d.getMonth() + 1) + "/" + d.getDate() + ")", onUndo: () => { const cur = idbGet(CARE_TIDE_CLAIMS_KEY, {}); delete cur[dayKey]; idbSet(CARE_TIDE_CLAIMS_KEY, cur); drawRibbon(); } });
          drawRibbon(); showToast("Covered " + DAY_SHORT[d.getDay()] + " " + (d.getMonth() + 1) + "/" + d.getDate() + " \u2014 nut-free porch cooler drop \u2713");
        }
      }, [el('span', { class: 'tide-day-lbl', text: DAY_SHORT[d.getDay()] }), el('strong', { class: 'tide-sym', text: symbol }), el('span', { class: 'tide-date-lbl', text: (d.getMonth() + 1) + '/' + d.getDate() })]));
    }
    ribbonWrap.append(
      el('div', { class: 'wp-hero-top' }, [
        el('div', {}, [
          el('h2', { text: ((FIVE_CARE_TIDE_SEASONS.find(s => s.id === idbGet('splice_v2401_care_tide_season', 'recovery_14d')) || FIVE_CARE_TIDE_SEASONS[0]).badge) + ' \u2014 Peterson Family Care Tide' }),
          el('p', { class: 'muted', text: 'Tap any amber \u25CB Open day to cover a nut-free porch meal (\u2713 Covered \u00B7 \u25CB Open \u00B7 \u{1F372} Freezer Stocked).' })
        ]),
        week2OpenCount > 0 ? el('span', { class: 'badge badge-amber', text: 'Week-2 Dip: ' + week2OpenCount + ' Open Days' }) : el('span', { class: 'badge badge-emerald', text: 'All 14 Days Covered \u2713' })
      ]),
      el('div', { class: 'care-tide-week-stack block-gap-sm' }, [
        el('div', { class: 'care-tide-week-group' }, [
          el('span', { class: 'tide-week-heading', text: 'Week 1 \u00B7 First 7 Days Home' }),
          el('div', { class: 'care-tide-ribbon' }, cells.slice(0, 7))
        ]),
        el('div', { class: 'care-tide-week-group' }, [
          el('span', { class: 'tide-week-heading', text: 'Week 2 \u00B7 Steady Follow-Through' }),
          el('div', { class: 'care-tide-ribbon' }, cells.slice(7, 14))
        ])
      ])
    );
    const multiSeasonHost = el("div", { class: "block-gap-sm" });
    renderMultiSeasonCareTideControls(multiSeasonHost, { onSeasonChanged: () => drawRibbon() });
    ribbonWrap.appendChild(multiSeasonHost);
    if (typeof onOpenFullCarePage === 'function') ribbonWrap.appendChild(el('div', { class: 'stack-row block-gap-sm' }, [el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Open Full Family Care Page \u2192', onClick: () => onOpenFullCarePage('peterson-recovery') })]));
  };
  drawRibbon(); container.appendChild(ribbonWrap);
}

export function renderCareDeskInboxZeroCard(container) {
  if (!container) return;
  const careLeadTerm = getTerm("careLead", "Care Lead"), queue = Array.isArray(state.careQueue) ? state.careQueue : [];
  const openItems = queue.filter(q => q.status === "open" || q.status === "triage_hold"), coveredItems = queue.filter(q => q.status === "covered" || q.status === "assigned");
  const warmIntros = readWarmIntros(), pendingIntros = warmIntros.filter(w => w.status === "pending"), acceptedIntros = warmIntros.filter(w => w.status === "accepted");
  const card = el('section', { class: 'card card-emerald card-spaced' }, [
    el('div', { class: 'wp-hero-top' }, [
      el('div', {}, [el('h2', { text: careLeadTerm + ' Inbox-Zero Action Stack' }), el('p', { class: 'muted', text: 'Clear open requests and check warm Ask-First replies in under 2 minutes.' })]),
      openItems.length === 0 ? el('span', { class: 'badge badge-emerald', text: 'Inbox Zero \u2713' }) : el('span', { class: 'badge badge-amber', text: openItems.length + ' Need Action' })
    ]),
    el('div', { class: 'snapshot-grid block-gap-sm' }, [
      el('div', { class: 'snapshot-tile' }, [el('span', { class: 'muted', text: 'Needs Action Now' }), el('strong', { class: 'snapshot-val', text: String(openItems.length) })]),
      el('div', { class: 'snapshot-tile' }, [el('span', { class: 'muted', text: 'Ask-First Intros' }), el('strong', { class: 'snapshot-val', text: acceptedIntros.length + ' Ready \u00B7 ' + pendingIntros.length + ' Waiting' })]),
      el('div', { class: 'snapshot-tile' }, [el('span', { class: 'muted', text: 'Covered Today' }), el('strong', { class: 'snapshot-val', text: String(coveredItems.length) })])
    ])
  ]);
  if (openItems.length === 0 && pendingIntros.length === 0) {
    card.appendChild(el('div', { class: 'notice-bar notice-emerald block-gap-sm' }, [el('strong', { text: '\u2713 All Clear \u2014 Every Open Household Request Is Covered Right Now.' })]));
  } else {
    const rows = el('div', { class: 'data-list block-gap-sm' });
    for (const item of openItems.slice(0, 3)) {
      rows.appendChild(el('div', { class: 'data-row wp-check-row' }, [
        el('div', {}, [el('strong', { text: item.label }), el('p', { class: 'muted', text: (item.tier || 'Care Team') + ' \u00B7 Waiting ' + Number(item.waitingMins || 0) + 'm' })]),
        el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Mark Covered \u2713', onClick: () => { const prev = item.status; updateCareQueueStatus(item.id, 'covered'); recordReversibleAction({ id: 'desk_cov_' + item.id, label: 'Marked covered: ' + item.label, onUndo: () => updateCareQueueStatus(item.id, prev) }); showToast('Marked covered \u2713'); } })
      ]));
    }
    for (const wi of warmIntros.slice(0, 2)) {
      rows.appendChild(el('div', { class: 'data-row wp-check-row' }, [
        el('div', {}, [el('strong', { text: 'Ask-First Intro: ' + wi.targetDisplayLabel + ' (' + wi.skillLabel + ')' }), el('p', { class: 'muted', text: wi.contextNote })]),
        el('span', { class: wi.status === 'accepted' ? 'badge badge-emerald' : 'badge badge-harbor', text: wi.status === 'accepted' ? '\u2713 Accepted \u2014 Ready to Connect' : (wi.status === 'declined_gracefully' ? 'Declined Kindly' : 'Waiting on Reply') })
      ]));
    }
    card.appendChild(rows);
  }
  const churchIdeas = (idbGet("splice_v231_church_feedback", []) || []).filter(f => f.status !== "archived");
  if (churchIdeas.length > 0) {
    card.appendChild(el('div', { class: 'data-list block-gap-sm' }, churchIdeas.slice(0, 2).map(fb =>
      el('div', { class: 'data-row wp-check-row' }, [
        el('div', {}, [el('strong', { text: '\u{1F4A1} Member Idea (' + fb.senderLabel + '): ' + fb.messageText }), el('p', { class: 'muted', text: fb.category + ' \u00B7 ' + fb.createdAt })]),
        el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Noted \u2713', onClick: () => { const all = idbGet('splice_v231_church_feedback', []) || []; const hit = all.find(x => x.feedbackId === fb.feedbackId); if (hit) hit.status = 'archived'; idbSet('splice_v231_church_feedback', all); notify(); showToast('Idea archived \u2713'); } })
      ])
    )));
  }
  container.appendChild(card);
}

export function renderPastorMorningCoffeeBrief(container, { onThankQuietHero = null } = {}) {
  if (!container) return;
  const pastorTerm = getTerm("pastor", "Pastor");
  const favorsDelegated = resolveLaneInvolvement("practicalFavors") === "delegated_off_desk";
  const openQueue = (state.careQueue || []).filter(q => q.status === "open" && (!favorsDelegated || q.category === "crisis"));
  const urgentTouch = openQueue.find(q => q.category === "crisis" || q.isProxy) || openQueue[0] || null;
  container.appendChild(el('section', { class: 'card card-amber card-spaced' }, [
    el('div', { class: 'wp-hero-top' }, [
      el('div', {}, [el('span', { class: 'greeting-kicker', text: '3-Minute Morning Brief \u00B7 Zero Burnout Rhythm' }), el('h2', { text: pastorTerm + '\u2019s Morning Coffee Shortlist' }), el('p', { class: 'muted', text: 'Three high-trust human touches for today \u2014 everything else is covered by your Care Team.' })]),
      el('span', { class: 'badge badge-emerald', text: openQueue.length + ' Open in Queue' })
    ]),
    el('div', { class: 'morning-brief-grid block-gap-sm' }, [
      el('div', { class: 'card' }, [
        el('span', { class: 'badge badge-rose', text: '1 \u00B7 Pastoral Touch' }),
        el('strong', { class: 'block-gap-sm', text: urgentTouch ? urgentTouch.label : 'No urgent pastoral escalations waiting' }),
        el('p', { class: 'muted', text: urgentTouch ? ('Queued ' + Number(urgentTouch.waitingMins || 14) + 'm ago \u00B7 ' + urgentTouch.tier) : 'All urgent care touches are steady right now.' }),
        urgentTouch ? el('button', { type: 'button', class: 'btn btn-harbor btn-sm block-gap-sm', text: 'Open Care Desk \u2192', onClick: () => setSpace('desk', { deskLayer: 'l2', deskTab: 'active' }) }) : null
      ]),
      el('div', { class: 'card' }, [
        el('span', { class: 'badge badge-amber', text: '2 \u00B7 Steady Helper to Thank' }),
        el('strong', { class: 'block-gap-sm', text: getBespokeDemoSeeds(getChurchDNA()).quietHeroContribution }),
        el('p', { class: 'muted', text: 'Send a 15-second personal thank-you note \u2014 zero public leaderboards.' }),
        typeof onThankQuietHero === 'function' ? el('button', { type: 'button', class: 'btn btn-amber btn-sm block-gap-sm', text: 'Send 15-Sec Thank-You', onClick: onThankQuietHero }) : null
      ]),
      el('div', { class: 'card' }, [
        el('span', { class: 'badge badge-harbor', text: '3 \u00B7 New Household (0 Ties)' }),
        el('strong', { class: 'block-gap-sm', text: 'Caleb & Jenna S. (Visited 3 Sundays)' }),
        el('p', { class: 'muted', text: 'No small-group or dinner table connection yet \u2014 great Friday Shared Table invite.' }),
        el('button', { type: 'button', class: 'btn btn-emerald btn-sm block-gap-sm', text: 'Queue Dinner Invite \u2713', onClick: () => { pushCareQueueItem({ label: 'Warm Shared Dinner Invite \u2014 Caleb & Jenna S.', tier: 'Hospitality Host', category: 'tables' }); showToast('Queued warm Friday dinner table invite for Caleb & Jenna S. \u2713'); } })
      ])
    ])
  ]));
}
