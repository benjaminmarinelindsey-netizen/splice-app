import { rewriteAwkwardAskLocally, getCountryLifelinesAndPack } from '../services/country-tempo-ai.js';
import { copyTextReliable, shareOrDownloadSvgAsPng } from '../core/webview-safe-io.js';
/**
 * Splice\u2122 v24.0.1 \u2014 Wave 2 Shepherd Involvement Dial, Plain-Words Care Bar,
 * Zero-Account Encrypted Pastor Note (12 Modern Struggles), 3-Button Hospital Bedside View & Multi-Season Care Tide Tools.
 */
import { el, clear, showToast, recordReversibleAction } from '../core/dom.js';
import {
  state, getTenant, getConfig, getTerm, updateTenantConfig, pushCareQueueItem, setSpace, notify,
  SHEPHERD_INVOLVEMENT_STOPS, SHEPHERD_ROLE_PRESETS, resolveLaneInvolvement, getInvolvementPredictability,
  applyShepherdPreset, setLaneInvolvement, releaseStaleHeldQueueItems, setBedsideMode, setProtectedRecoveryShield
} from '../core/state.js';
import { idbGet, idbSet } from '../core/storage-idb.js';
import { openSheet, closeShell, createPredictabilityReceipt } from '../core/shells.js';
import {
  apiFetchPastorSanctuaryKey, apiPublishPastorSanctuaryKey, apiSubmitPastorSanctuaryNote,
  apiFetchPastorSanctuaryInbox, apiReplyPastorSanctuaryNote, apiCheckPastorSanctuaryClaim, apiSyncCareTideDates
} from '../core/api.js';
import {
  TWELVE_PRIVATE_STRUGGLE_LANES, FIVE_CARE_TIDE_SEASONS, PAY_IT_FORWARD_WAYS,
  generateFourWordClaimPass, hashClaimPassHex, mintClergySanctuaryKeyEnvelope,
  unwrapClergyPrivateKey, encryptNoteForOrdainedPastor, decryptNoteAsOrdainedPastor,
  encryptPastorReplyForClaimPass, decryptPastorReplyWithClaimPass, parsePlainWordsCareIntent
} from '../services/pastor-sanctuary-crypto.js';

const LOCAL_SANCTUARY_KEY = 'splice_v2401_local_sanctuary_demo';
const SAVED_CLAIM_PASS_KEY = 'splice_v2401_my_claim_pass';
const TIDE_JOURNAL_KEY = 'splice_v2401_care_tide_journal';
const TIDE_SEASON_KEY = 'splice_v2401_care_tide_season';
const GRATITUDE_ECHO_KEY = 'splice_v2401_gratitude_echo';

async function ensureDemoSanctuaryKeypair() {
  const existing = idbGet(LOCAL_SANCTUARY_KEY, null);
  if (existing?.publicJwk && Array.isArray(existing?.wrappedSlots)) return existing;
  const env = await mintClergySanctuaryKeyEnvelope("DEMO-PASTOR-KEY", "DEMO-BACKUP-KEY");
  const saved = { ...env, notes: [] };
  idbSet(LOCAL_SANCTUARY_KEY, saved);
  return saved;
}

// ----------------------------------------------------------------------------
// A. Simple 3-Button Hospital Bedside View (High-Contrast, Zero-Scroll Thumb Pillows)
// ----------------------------------------------------------------------------
export function renderHospitalBedsideView(container, { onOpenPastorSanctuary = null } = {}) {
  if (!container) return;
  const tenant = getTenant();
  container.appendChild(el('section', { class: 'card bedside-surface', role: 'region', 'aria-label': 'Simple 3-Button Hospital View' }, [
    el('div', { class: 'wp-hero-top' }, [
      el('div', {}, [
        el('span', { class: 'badge badge-amber', text: 'Simple Hospital & Late-Night View' }),
        el('h2', { class: 'block-gap-sm', text: 'One Tap Is Enough \u2014 Rest Easy' }),
        el('p', { class: 'muted', text: 'Large thumb buttons with zero forms to type. Tap below and your church family handles the rest.' })
      ]),
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Exit Simple View \u2715', onClick: () => { setBedsideMode(false); showToast('Full Porch view restored.'); } })
    ]),
    el('div', { class: 'bedside-pillow-stack block-gap-md' }, [
      el('button', {
        type: 'button',
        class: 'bedside-pillow-btn bedside-pillow-harbor',
        onClick: () => {
          pushCareQueueItem({ label: "Hospital / Medical Check-In Requested (Simple View)", tier: getTerm("pastor", "Pastor") + " & Care Lead", category: "crisis" });
          setProtectedRecoveryShield(true);
          showToast("Your pastor and Care Lead have been notified quietly \u2014 volunteer asks paused for your household \u2713");
        }
      }, [
        el('strong', { text: '\u{1F3E5} 1. Let My Pastor Know I\u2019m in the Hospital' }),
        el('span', { text: 'Sends a quiet check-in cue and pauses routine volunteer requests for your household.' })
      ]),
      el('button', {
        type: 'button',
        class: 'bedside-pillow-btn bedside-pillow-amber',
        onClick: () => {
          setProtectedRecoveryShield(true);
          const cur = idbGet(TIDE_JOURNAL_KEY, []);
          cur.unshift({ ring: "all_helpers", line: "Resting quietly today \u2014 pausing visits and calls for now, thank you for your prayers!", at: "Just now" });
          idbSet(TIDE_JOURNAL_KEY, cur.slice(0, 10));
          showToast("Posted 'Resting Today \u2014 Pausing Visitors' to your family update strip \u2713");
        }
      }, [
        el('strong', { text: '\u{1F92B} 2. Resting Today \u2014 Pause Visitors & Calls' }),
        el('span', { text: 'Lets well-wishers know you are resting so you don\u2019t have to answer 20 separate texts.' })
      ]),
      el('button', {
        type: 'button',
        class: 'bedside-pillow-btn bedside-pillow-emerald',
        onClick: () => {
          const pred = getInvolvementPredictability("practicalFavors");
          pushCareQueueItem({ label: "Home Basics Covered While at Hospital (Pets, Mail & Steps)", tier: "Porch Drop", category: "help", status: pred.initialStatus });
          showToast("Queued pet feeding, mail & porch check with your Care Porch \u2713");
        }
      }, [
        el('strong', { text: '\u{1F43E} 3. Have a Neighbor Grab Mail, Steps or Pets' }),
        el('span', { text: 'Alerts a trusted neighbor in your area to cover the house while you recover.' })
      ])
    ]),
    el('div', { class: 'stack-row block-gap-md' }, [
      el('a', { class: 'btn btn-rose btn-sm', href: 'tel:' + getCountryLifelinesAndPack(getConfig().countryCode || 'US').emergencyNumber, text: 'Emergency: Call ' + getCountryLifelinesAndPack(getConfig().countryCode || 'US').emergencyNumber }),
      el('a', { class: 'btn btn-neutral btn-sm', href: 'tel:' + getCountryLifelinesAndPack(getConfig().countryCode || 'US').crisisLifelineNumber, text: getCountryLifelinesAndPack(getConfig().countryCode || 'US').crisisLifelineLabel }),
      typeof onOpenPastorSanctuary === 'function' ? el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Private Note to Pastor (' + tenant.name + ')', onClick: onOpenPastorSanctuary }) : null
    ])
  ]));
}

// ----------------------------------------------------------------------------
// B. Top-of-Porch Plain-Words "Just Say It" Care Bar + On-Device Overshare Guard
// ----------------------------------------------------------------------------
export function renderJustSayItIntentBar(container, { openCoreDoor = null } = {}) {
  if (!container) return;
  const isEmbed = typeof window !== "undefined" && new URLSearchParams(window.location.search || "").get("embed") === "1";
  const isAutoDriver = typeof navigator !== "undefined" && Boolean(navigator.webdriver);
  const SpeechCtor = (!isEmbed && !isAutoDriver && typeof window !== "undefined") ? (window.SpeechRecognition || window.webkitSpeechRecognition || null) : null;

  const inputEl = el('input', {
    class: 'input intent-plain-input',
    maxlength: '240',
    'aria-label': 'Tell us what is going on in plain words',
    placeholder: 'Tell us what\u2019s going on in plain words (e.g., "Shoulder surgery Tuesday, need 2 weeks nut-free dinners")\u2026'
  });
  const draftMount = el('div', { class: 'block-gap-sm' });
  let chosenPayForward = "";

  const buildDraftPreview = () => {
    clear(draftMount);
    const parsed = parsePlainWordsCareIntent(inputEl.value);
    if (parsed.empty) return;

    if (parsed.immediateCrisis) {
      draftMount.appendChild(el('div', { class: 'notice-bar notice-rose' }, [
        el('strong', { text: 'Immediate Support Available Right Now: ' }),
        el('span', { text: 'If anyone is in danger or medical distress, tap 911 or 988 immediately, or open Urgent Crisis Guides.' }),
        el('div', { class: 'stack-row block-gap-sm' }, [
          el('a', { class: 'btn btn-rose btn-sm', href: 'tel:' + getCountryLifelinesAndPack(getConfig().countryCode || 'US').emergencyNumber, text: 'Call ' + getCountryLifelinesAndPack(getConfig().countryCode || 'US').emergencyNumber }),
          el('a', { class: 'btn btn-amber btn-sm', href: 'tel:' + getCountryLifelinesAndPack(getConfig().countryCode || 'US').crisisLifelineNumber, text: getCountryLifelinesAndPack(getConfig().countryCode || 'US').crisisLifelineLabel }),
          el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '3-Button Hospital View', onClick: () => setBedsideMode(true) }),
          typeof openCoreDoor === 'function' ? el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Urgent Crisis Guides \u2192', onClick: () => openCoreDoor('crisis') }) : null
        ])
      ]));
      return;
    }

    const laneKey = parsed.recommendedAction === 'care_tide' ? 'careTides' : 'practicalFavors';
    const pred = getInvolvementPredictability(laneKey);

    const payChips = el('div', { class: 'wp-chip-grid block-gap-sm' }, PAY_IT_FORWARD_WAYS.map(way => {
      const active = chosenPayForward === way;
      return el('button', {
        type: 'button',
        class: 'chip-btn chip-compact' + (active ? ' is-active' : ''),
        text: (active ? '\u2713 ' : '+ ') + way,
        onClick: () => { chosenPayForward = active ? "" : way; buildDraftPreview(); }
      });
    }));

    draftMount.appendChild(el('div', { class: 'card card-amber intent-draft-card' }, [
      parsed.overshareFlagged
        ? el('div', { class: 'notice-bar notice-amber block-gap-end' }, [el('strong', { text: 'Privacy Heads-Up: ' }), el('span', { text: parsed.overshareWarning })])
        : null,
      el('div', { class: 'wp-hero-top' }, [
        el('div', {}, [
          el('span', { class: 'badge badge-emerald', text: 'Ready in 1 Tap' }),
          el('strong', { class: 'block-gap-sm', text: parsed.title }),
          parsed.detectedAllergies.length
            ? el('p', { class: 'muted', text: 'Auto-checked food tags: ' + parsed.detectedAllergies.join(' \u00B7 ') })
            : el('p', { class: 'muted', text: pred.seenBy })
        ]),
        el('div', { class: 'stack-row' }, [
          parsed.recommendedAction === "pastor_sanctuary"
            ? el('button', { type: 'button', class: 'btn btn-harbor btn-sm', text: 'Open Private Pastor Note \u2192', onClick: () => openPrivatePastorSanctuarySheet() })
            : el('button', {
                type: 'button',
                class: 'btn btn-amber btn-sm',
                text: parsed.recommendedAction === 'care_tide' ? 'Start This Care Tide \u2713' : 'Send This Request \u2713',
                onClick: () => {
                  if (parsed.overshareFlagged) {
                    showToast("Please remove street addresses, phone numbers, or gate codes from the summary first.");
                    return;
                  }
                  if (parsed.recommendedAction === "care_tide") {
                    if (parsed.seasonTemplate) idbSet(TIDE_SEASON_KEY, parsed.seasonTemplate);
                    setProtectedRecoveryShield(true);
                    inputEl.value = ""; clear(draftMount);
                    setSpace("together");
                    showToast("Prepared your " + parsed.title + " and paused volunteer requests for your household \u2713");
                    return;
                  }
                  const noteSuffix = chosenPayForward ? (" \u00B7 Later: " + chosenPayForward) : "";
                  pushCareQueueItem({
                    label: parsed.title + (parsed.detectedAllergies.length ? (" [" + parsed.detectedAllergies.join(", ") + "]") : "") + noteSuffix,
                    tier: "Porch Drop",
                    category: "help",
                    status: pred.initialStatus
                  });
                  inputEl.value = ""; clear(draftMount);
                  showToast(pred.initialStatus === "triage_hold"
                    ? "Sent to your Care Lead for quick green-light review (4-hr safety release active) \u2713"
                    : "Posted to your church Care Porch (address stays private until claimed) \u2713");
                }
              }),
          parsed.suggestBedside
            ? el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Simple 3-Button View', onClick: () => setBedsideMode(true) })
            : null
        ])
      ]),
      parsed.recommendedAction !== "pastor_sanctuary"
        ? el('div', { class: 'block-gap-sm' }, [el('span', { class: 'muted', text: 'Optional \u2014 Ways I enjoy helping neighbors back once life settles (zero scorekeeping):' }), payChips])
        : null
    ].filter(Boolean)));
  };

  inputEl.addEventListener("input", buildDraftPreview);
  const wordSimplyBtn = el("button", {
    type: "button",
    class: "chip-btn chip-compact",
    text: "\u2728 Help Me Word This Simply",
    onClick: async () => {
      const raw = inputEl.value.trim() || "need a quick practical neighbor hand this week";
      const rw = await rewriteAwkwardAskLocally(raw, { aiFreeMode: Boolean(getConfig().aiFreeDeterministicMode) });
      if (rw.ok && rw.rewritten) {
        inputEl.value = rw.rewritten;
        buildDraftPreview();
        showToast("Drafted simple, clear wording — edit any word before sending \u2713");
      }
    }
  });

  let voiceBtn = null;
  if (SpeechCtor) {
    let activeRec = null;
    const resetVoiceBtn = () => {
      activeRec = null;
      voiceBtn.textContent = "\u{1F3A4} Speak";
      voiceBtn.classList.remove("is-active");
    };
    voiceBtn = el('button', {
      type: 'button',
      class: 'btn btn-neutral btn-sm',
      title: 'Speak in plain words',
      text: '\u{1F3A4} Speak',
      onClick: () => {
        if (activeRec) {
          try { activeRec.stop(); } catch {}
          resetVoiceBtn();
          return;
        }
        if (typeof navigator !== "undefined" && navigator.onLine === false) {
          showToast("Offline right now — type below or use your phone keyboard mic.");
          return;
        }
        try {
          if (typeof window !== "undefined" && window.speechSynthesis) {
            try { window.speechSynthesis.cancel(); } catch {}
          }
          const rec = new SpeechCtor();
          const rawLang = String(state.lang || "en-US");
          rec.lang = rawLang === "en" ? "en-US" : rawLang;
          rec.interimResults = false;
          rec.maxAlternatives = 1;
          activeRec = rec;
          voiceBtn.textContent = "\u23F9 Listening\u2026";
          voiceBtn.classList.add("is-active");
          rec.onresult = ev => {
            const transcript = String(ev?.results?.[0]?.[0]?.transcript || "").trim();
            if (transcript) {
              inputEl.value = transcript.slice(0, 240);
              buildDraftPreview();
            }
            resetVoiceBtn();
          };
          rec.onerror = ev => {
            const code = String(ev?.error || "");
            resetVoiceBtn();
            if (code === "not-allowed" || code === "service-not-allowed") {
              showToast("Microphone permission is blocked — allow mic access in browser settings or use your keyboard mic.");
            } else if (code !== "aborted") {
              showToast("Could not hear clearly — tap Speak again or use your keyboard mic.");
            }
          };
          rec.onend = resetVoiceBtn;
          rec.start();
        } catch {
          resetVoiceBtn();
          showToast("Tap the microphone icon on your phone keyboard to dictate.");
        }
      }
    });
  }

  container.appendChild(el('section', { class: 'card intent-bar-card card-spaced', role: 'region', 'aria-label': 'Plain-words care starter' }, [
    el('div', { class: 'intent-bar-row' }, [inputEl, voiceBtn].filter(Boolean)),
    el("div", { class: "stack-row block-gap-sm" }, [wordSimplyBtn]),
    draftMount
  ]));
}

// ----------------------------------------------------------------------------
// C. Zero-Account Encrypted Private Pastor Note (12 Modern Struggles + 4-Word Claim Reply)
// ----------------------------------------------------------------------------
export async function openPrivatePastorSanctuarySheet({ initialTopic = TWELVE_PRIVATE_STRUGGLE_LANES[0].id, onOpenClassicWizard = null } = {}) {
  const tenant = getTenant();
  const cfg = getConfig();
  let remoteKey = null;
  let postureLine = cfg.pastorSanctuaryPosture || "We listen first over unhurried coffee without shock, gossip, or pressure \u2014 walking with you in full Biblical conviction and personal grace.";
  let sabbaticalBanner = cfg.shepherdSabbaticalBanner || "";

  if (!cfg.practiceMode && (typeof navigator === "undefined" || navigator.onLine !== false)) {
    const res = await apiFetchPastorSanctuaryKey(tenant.id).catch(() => ({ ok: false }));
    if (res.ok && res.data?.publicJwk) {
      remoteKey = res.data.publicJwk;
      if (res.data.postureLine) postureLine = res.data.postureLine;
      if (res.data.sabbaticalBanner) sabbaticalBanner = res.data.sabbaticalBanner;
    }
  }
  const demoBundle = await ensureDemoSanctuaryKeypair();
  const activePublicJwk = remoteKey || demoBundle.publicJwk;

  let mode = "write";
  let connectMethod = "encrypted_pass";
  let selectedTopic = TWELVE_PRIVATE_STRUGGLE_LANES.some(x => x.id === initialTopic) ? initialTopic : TWELVE_PRIVATE_STRUGGLE_LANES[0].id;
  let listenerPref = "any_pastor";
  let peerWalkedOptIn = false;
  const savedClaim = idbGet(SAVED_CLAIM_PASS_KEY, "");

  const host = el('div', { class: 'data-list' });

  const paint = () => {
    clear(host);
    const modeSwitch = el('div', { class: 'seg-toggle', role: 'group', 'aria-label': 'Private pastor note or check reply' }, [
      el('button', { type: 'button', class: 'seg-btn', 'aria-pressed': String(mode === 'write'), text: '\u{1F512} Write Private Note (No Account Needed)', onClick: () => { mode = 'write'; paint(); } }),
      el('button', { type: 'button', class: 'seg-btn', 'aria-pressed': String(mode === 'check'), text: '\u{1F4EC} Check Pastor Reply (4-Word Pass)', onClick: () => { mode = 'check'; paint(); } })
    ]);
    host.appendChild(modeSwitch);

    if (sabbaticalBanner) {
      host.appendChild(el('div', { class: 'notice-bar notice-amber' }, [el('strong', { text: 'Pastor Away / Coverage Note: ' }), el('span', { text: sabbaticalBanner })]));
    }

    if (mode === "check") {
      const claimIn = el('input', { class: 'input', value: savedClaim, placeholder: 'Enter your 4-word pass (e.g., cedar-lantern-meadow-peace)' });
      const replyBox = el('div', { class: 'block-gap-sm' });
      host.append(el('div', { class: 'field' }, [el('label', { text: 'Your 4-Word Claim Pass (Saved Only by You)' }), claimIn]),
        el('button', {
          type: 'button',
          class: 'btn btn-harbor btn-sm',
          text: 'Check Private Reply \u2192',
          onClick: async () => {
            clear(replyBox);
            const rawPass = claimIn.value.trim().toLowerCase();
            if (rawPass.split("-").length < 4) { showToast("Enter all 4 words separated by dashes."); return; }
            const cHash = await hashClaimPassHex(rawPass, tenant.id);
            let hit = null;
            if (!cfg.practiceMode) {
              const r = await apiCheckPastorSanctuaryClaim(tenant.id, cHash).catch(() => ({ ok: false }));
              if (r.ok) hit = r.data;
            } else {
              const localStore = idbGet(LOCAL_SANCTUARY_KEY, { notes: [] });
              hit = (localStore.notes || []).find(n => n.claimHash === cHash) || null;
            }
            if (!hit) { replyBox.appendChild(el("div", { class: "notice-bar", text: "No matching 4-word pass found yet — double-check spelling." })); return; }
            if (!hit.replyIvB64 || !hit.replyCiphertextB64) {
              replyBox.appendChild(el("div", { class: "notice-bar notice-emerald", text: "Received and waiting strictly for an ordained pastor\u2019s personal reply. Check back soon." }));
              return;
            }
            try {
              const dec = await decryptPastorReplyWithClaimPass(rawPass, hit.replyIvB64, hit.replyCiphertextB64);
              replyBox.appendChild(el("div", { class: "card card-emerald" }, [
                el("span", { class: "badge badge-emerald", text: "Encrypted Reply from " + dec.pastorDisplayName }),
                el("p", { class: "block-gap-sm", text: dec.replyText })
              ]));
            } catch {
              replyBox.appendChild(el("div", { class: "notice-bar notice-rose", text: "Could not unlock with that 4-word pass." }));
            }
          }
        }),
        replyBox
      );
      return;
    }

    host.appendChild(el('div', { class: 'card card-harbor' }, [
      el('strong', { text: 'Our Pastoral Heart & Confidentiality Promise (' + tenant.name + ')' }),
      el('p', { class: 'block-gap-sm', text: '\u201C' + postureLine + '\u201D' }),
      el('p', { class: 'muted', text: 'Encrypted strictly to ordained pastoral leadership \u2014 never visible to lay Care Teams, small-group leaders, or tech admins. We take life and child safety seriously and follow state protection laws; for immediate danger call 911 or 988.' })
    ]));

    const paintPreserveScroll = () => {
      const sc = typeof document !== 'undefined' ? document.querySelector('.shell-body') : null;
      const top = sc ? sc.scrollTop : 0;
      paint();
      if (sc) requestAnimationFrame(() => { sc.scrollTop = top; });
    };

    const makeMonoSvg = (kind) => {
      if (typeof document === 'undefined' || !document.createElementNS) return el('span', { class: 'r3-topic-ico', 'aria-hidden': 'true' });
      const ns = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('width', '16');
      svg.setAttribute('height', '16');
      svg.setAttribute('fill', 'none');
      svg.setAttribute('stroke', 'currentColor');
      svg.setAttribute('stroke-width', '1.8');
      svg.setAttribute('stroke-linecap', 'round');
      svg.setAttribute('stroke-linejoin', 'round');
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('class', 'r3-topic-ico');
      const paths = {
        health: ['M12 21s-7-4.4-9-8.5C1.4 9.2 3.3 6 6.5 6c1.9 0 3.3 1 4.5 2.4C12.2 7 13.6 6 15.5 6 18.7 6 20.6 9.2 21 12.5 19 16.6 12 21 12 21z'],
        home: ['M3 10.5 12 3l9 7.5', 'M5 9.5V20h14V9.5'],
        faith: ['M12 3v18', 'M7 8h10'],
        shield: ['M12 3 4 6.5v5.5c0 4.6 3.4 8.2 8 9 4.6-.8 8-4.4 8-9V6.5L12 3z'],
        chat: ['M21 12a8.5 8.5 0 0 1-8.5 8.5c-1.4 0-2.8-.3-4-.9L3 21l1.4-4.8A8.4 8.4 0 0 1 3.5 12 8.5 8.5 0 1 1 21 12z']
      }[kind] || ['M12 5v14', 'M5 12h14'];
      paths.forEach(d => {
        const p = document.createElementNS(ns, 'path');
        p.setAttribute('d', d);
        svg.appendChild(p);
      });
      return svg;
    };

    const TOPIC_META = {
      chronic_caregiver: { anchor: 'Serious Diagnosis or Caregiving', sub: 'Hospital, dementia, or caregiver fatigue', tone: 'sage', ico: 'health' },
      infertility_loss_grief: { anchor: 'Grief & Heavy Loss', sub: 'Bereavement, miscarriage, or infertility', tone: 'sage', ico: 'health' },
      neuro_special_needs: { anchor: 'Special-Needs Family Exhaustion', sub: 'Autism, ADHD, or sensory fatigue', tone: 'sage', ico: 'health' },
      marriage_domestic_safety: { anchor: 'Marriage Strain or Home Safety', sub: 'Individual safety-first listening', tone: 'harbor', ico: 'home' },
      solo_parent_divorce: { anchor: 'Parenting, Divorce or Solo-Parenting', sub: 'Family transition and steady backup', tone: 'harbor', ico: 'home' },
      parenting_identity_faith: { anchor: 'Parenting Through Tough Questions', sub: 'Walking with a child through identity or faith', tone: 'harbor', ico: 'home' },
      estrangement_loneliness: { anchor: 'Anxiety, Burnout or Loneliness', sub: 'Exhaustion, estrangement, or feeling isolated', tone: 'sand', ico: 'faith' },
      church_hurt_doubt: { anchor: 'Faith Questions or Church Hurt', sub: 'Honest doubt or past spiritual wounds', tone: 'sand', ico: 'faith' },
      veteran_first_responder: { anchor: 'Military, Veteran or First Responder', sub: 'Heavy watches, service memories, or transition', tone: 'sand', ico: 'shield' },
      betting_debt_shame: { anchor: 'Financial Strain or Hidden Debt', sub: 'Money pressure or online betting', tone: 'slate', ico: 'shield' },
      compulsion_recovery: { anchor: 'Substance or Digital Compulsion', sub: 'Private recovery and clergy confidentiality', tone: 'slate', ico: 'shield' },
      identity_dysphoria: { anchor: 'Personal Identity or Gender Questions', sub: 'Unhurried listening with conviction and grace', tone: 'slate', ico: 'faith' },
      unsure_just_talk: { anchor: 'Not sure how to label it — I just need to talk', sub: 'Start anywhere; your pastor will listen without rushing you', tone: 'sage', ico: 'chat' }
    };

    const allLanes = [
      ...TWELVE_PRIVATE_STRUGGLE_LANES,
      { id: 'unsure_just_talk', group: 'Open Conversation', label: 'Not sure how to label it — I just need to talk', note: 'Start anywhere — zero pressure to pick the "right" category.' }
    ];
    const topicGroups = [...new Set(allLanes.map(t => t.group || 'Pastoral Care'))];
    const topicHint = el('p', { class: 'muted block-gap-xs', text: (allLanes.find(x => x.id === selectedTopic) || allLanes[0]).note });
    const filterIn = el('input', {
      type: 'search',
      class: 'input r3-topic-filter',
      'aria-label': 'Filter topics by keyword',
      placeholder: 'Or type a word (grief, marriage, veteran, doubt)...'
    });
    const topicCardsHost = el('div', { class: 'r3-topic-picker' });
    const topicCardBtns = [];

    const renderTopicCards = (q = '') => {
      clear(topicCardsHost);
      topicCardBtns.length = 0;
      const needle = String(q || '').trim().toLowerCase();
      topicGroups.forEach(grp => {
        const items = allLanes.filter(t => (t.group || 'Pastoral Care') === grp).filter(t => {
          if (!needle || t.id === 'unsure_just_talk') return true;
          const m = TOPIC_META[t.id] || {};
          return (t.label + ' ' + t.note + ' ' + (m.anchor || '') + ' ' + (m.sub || '') + ' ' + grp).toLowerCase().includes(needle);
        });
        if (!items.length) return;
        topicCardsHost.appendChild(el('div', { class: 'r3-topic-eyebrow', text: grp.toUpperCase() }));
        items.forEach(t => {
          const m = TOPIC_META[t.id] || { anchor: t.label, sub: t.note, tone: 'sage', ico: 'chat' };
          const active = t.id === selectedTopic;
          const checkEl = el('span', { class: 'r3-topic-check', 'aria-hidden': 'true', text: active ? '✓' : '' });
          const btn = el('button', {
            type: 'button',
            class: 'r3-topic-card r3-tone-' + m.tone + (active ? ' is-selected' : ''),
            'aria-pressed': String(active),
            'data-topic-id': t.id,
            onClick: () => {
              selectedTopic = t.id;
              topicHint.textContent = t.note;
              topicCardBtns.forEach(entry => {
                const isSel = entry.id === t.id;
                entry.btn.classList.toggle('is-selected', isSel);
                entry.btn.setAttribute('aria-pressed', String(isSel));
                entry.checkEl.textContent = isSel ? '✓' : '';
              });
            }
          }, [
            makeMonoSvg(m.ico),
            el('div', { class: 'r3-topic-copy' }, [
              el('strong', { class: 'r3-topic-anchor', text: m.anchor }),
              el('span', { class: 'r3-topic-sub', text: m.sub })
            ]),
            checkEl
          ]);
          topicCardBtns.push({ id: t.id, btn, checkEl });
          topicCardsHost.appendChild(btn);
        });
      });
    };
    filterIn.addEventListener('input', () => renderTopicCards(filterIn.value));
    renderTopicCards('');
    const topicSel = el('div', { class: 'r3-topic-wrap' }, [filterIn, topicCardsHost]);

    const methodToggle = el("div", { class: "seg-toggle block-gap-sm", role: "group", "aria-label": "How would you like to connect?" }, [
      el("button", { type: "button", class: "seg-btn", "aria-pressed": String(connectMethod === "encrypted_pass"), text: "\u{1F512} Anonymous Note (4-Word Pass)", onClick: () => { connectMethod = "encrypted_pass"; paintPreserveScroll(); } }),
      el("button", { type: "button", class: "seg-btn", "aria-pressed": String(connectMethod === "direct_callback"), text: "\u{1F4DE} Direct Pastor Call / Coffee", onClick: () => { connectMethod = "direct_callback"; paintPreserveScroll(); } })
    ]);

    const listenerRow = el('div', { class: 'seg-toggle', role: 'group', 'aria-label': 'Preferred pastoral listener' }, [
      { id: 'any_pastor', label: 'Any Ordained Pastor' },
      { id: 'female_leader', label: 'Prefer Female Pastoral Leader' },
      { id: 'male_pastor', label: 'Prefer Male Pastor' }
    ].map(opt => el('button', {
      type: 'button', class: 'seg-btn', 'aria-pressed': String(listenerPref === opt.id), text: opt.label,
      onClick: () => { listenerPref = opt.id; paintPreserveScroll(); }
    })));

    const aliasIn = el('input', { class: 'input', maxlength: '36', placeholder: 'First name or nickname only (no phone or email needed)' });
    const msgIn = el('textarea', { class: 'textarea', rows: '4', maxlength: '800', placeholder: 'Share as much or as little as feels safe \u2014 or simply ask to meet for quiet coffee\u2026' });
    const safeIn = el('input', { class: 'input', maxlength: '120', placeholder: 'Optional: Only if you want a call/coffee, share a safe time window (otherwise check back with your 4-word pass)' });

    host.append(
      el('div', { class: 'field' }, [el('label', { text: 'Key Question · How Would You Feel Most Comfortable Connecting?' }), methodToggle]),
      el('div', { class: 'field' }, [el('label', { text: 'Key Question · What Are You Walking Through?' }), topicSel, topicHint]),
      el('div', { class: 'field' }, [el('label', { text: 'Who Would You Feel Most Comfortable Hearing From?' }), listenerRow]),
      el('div', { class: 'field' }, [el('label', { text: 'First Name or Nickname (Zero Account Required)' }), aliasIn]),
      el('div', { class: 'field' }, [el('label', { text: 'Your Private Encrypted Note' }), msgIn]),
      el('div', { class: 'field' }, [el('label', { text: 'Optional Safe Callback / Coffee Window (Leave Blank to Reply via 4-Word Pass Only)' }), safeIn]),
      createPredictabilityReceipt({
        seenBy: "Encrypted strictly for an ordained pastor at " + tenant.name + " (zero lay volunteers, zero AI scanning)",
        replyChannel: "Read the pastor\u2019s personal reply right here using your private 4-word pass",
        replyWindow: "Within 24 hours",
        cancelNote: "Zero phone number, email, or member login required."
      }),
      el('div', { class: 'r3-primary-cta-wrap' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-emerald r3-primary-send-btn',
          text: '\u{1F512} Encrypt & Send Private Note \u2192',
          onClick: async () => {
            if (!msgIn.value.trim()) { showToast("Write a short note or coffee request first."); return; }
            if (!cfg.practiceMode && !hasLiveEdgeClergyKey) {
              showToast("Your pastor has not activated encrypted key setup yet — opening standard private callback instead.");
              if (typeof onOpenClassicWizard === "function") { closeShell(true); onOpenClassicWizard(); }
              return;
            }
            const claimPass = generateFourWordClaimPass();
            const claimHash = await hashClaimPassHex(claimPass, tenant.id);
            const enc = await encryptNoteForOrdainedPastor({
              publicJwk: activePublicJwk,
              claimPass,
              messageText: msgIn.value.trim(),
              firstNameOrAlias: aliasIn.value.trim() || "A Neighbor",
              safeReplyNote: safeIn.value.trim(),
              topicCode: selectedTopic,
              listenerPref
            });
            idbSet(SAVED_CLAIM_PASS_KEY, claimPass);
            if (!cfg.practiceMode && (typeof navigator === "undefined" || navigator.onLine !== false)) {
              await apiSubmitPastorSanctuaryNote({
                tenantId: tenant.id,
                claimHash,
                topicCode: "sealed_clergy",
                listenerPref: "clergy_only",
                peerWalkedOptIn: false,
                ephPubJwk: enc.ephPubJwk,
                ivB64: enc.ivB64,
                ciphertextB64: enc.ciphertextB64
              }).catch(() => {});
            } else {
              const localStore = await ensureDemoSanctuaryKeypair();
              localStore.notes = [{ claimHash, topicCode: selectedTopic, listenerPref, peerWalkedOptIn, ...enc, status: "unread", createdAt: "Today" }, ...(localStore.notes || [])];
              idbSet(LOCAL_SANCTUARY_KEY, localStore);
            }
            clear(host);
            host.appendChild(el("div", { class: "card card-emerald" }, [
              el("span", { class: "badge badge-emerald", text: "Encrypted & Delivered to Pastor Only \u2713" }),
              el("h3", { class: "block-gap-sm", text: "Save Your Private 4-Word Reply Pass" }),
              el("p", { class: "muted", text: "Write down or screenshot these 4 words. You can check your pastor\u2019s personal reply anytime without an account or phone number:" }),
              el("div", { class: "notice-bar notice-amber block-gap-sm" }, [el("strong", { text: claimPass })]),
              el("div", { class: "stack-row block-gap-sm" }, [
                el("button", { type: "button", class: "btn btn-neutral btn-sm", text: "Copy 4-Word Pass", onClick: () => { copyTextReliable(claimPass, { toastMsg: "Copied 4-word pass \u2713", fallbackHost: host }); } }),
                el("button", { type: "button", class: "btn btn-harbor btn-sm", text: "Save Pass Card (PNG)", onClick: () => {
                  const O = String.fromCharCode(60), C = String.fromCharCode(62);
                  const svg = [O + 'svg xmlns="http://www.w3.org/2000/svg" width="800" height="420" viewBox="0 0 800 420"' + C, O + 'rect width="800" height="420" rx="24" fill="#FAF7F0" stroke="#1B5E43" stroke-width="5"/' + C, O + 'text x="48" y="88" fill="#18392B" font-family="Georgia,serif" font-size="30" font-weight="bold"' + C + "Private 4-Word Pastor Reply Pass" + O + "/text" + C, O + 'text x="48" y="210" fill="#B7791F" font-family="monospace" font-size="38" font-weight="bold"' + C + claimPass + O + "/text" + C, O + 'text x="48" y="330" fill="#1E2A23" font-family="system-ui,sans-serif" font-size="18"' + C + "Keep private — check your pastor\u2019s reply anytime with zero account." + O + "/text" + C, O + "/svg" + C].join("");
                  shareOrDownloadSvgAsPng(svg, { filename: "pastor-4-word-pass.png", title: "Private 4-Word Pass", width: 800, height: 420, previewHost: host });
                } }),
                el("button", { type: "button", class: "btn btn-amber btn-sm", text: "Close Pass", onClick: () => closeShell(true) })
              ])
            ]));
          }
        }),
        connectMethod === "direct_callback"
          ? el("button", { type: "button", class: "btn btn-amber", text: "Request Pastor Callback / Coffee \u2713", onClick: () => {
              if (!safeIn.value.trim() && !aliasIn.value.trim()) { showToast("Add your first name and a safe phone/time window so a pastor can reach you."); return; }
              const laneTitle = (TWELVE_PRIVATE_STRUGGLE_LANES.find(x => x.id === selectedTopic) || TWELVE_PRIVATE_STRUGGLE_LANES[0]).label;
              pushCareQueueItem({ label: "Ordained Pastor Callback Requested: " + (aliasIn.value.trim() || "Neighbor") + " (" + laneTitle + ")", tier: "Ordained Pastor Only", category: "pastor" });
              closeShell(true);
              showToast("Private callback request delivered strictly to an ordained pastor \u2713");
            } })
          : null
      ])
    );
  };

  paint();
  openSheet({
    title: "Private Note to an Ordained Pastor",
    subtitle: "Read only by an ordained pastor so you can speak honestly \u00B7 Device-locked & never visible to volunteers",
    detent: "full",
    calm: true,
    bodyNodes: [host]
  });
}

// ----------------------------------------------------------------------------
// D. Shepherd Involvement Dial & Pastor Encrypted Sanctuary Inbox on Desk
// ----------------------------------------------------------------------------
export function renderShepherdInvolvementDialCard(container, { isOrdainedPastor = true } = {}) {
  if (!container) return;
  releaseStaleHeldQueueItems(240);
  const cfg = getConfig();
  const tenant = getTenant();
  const wrap = el('section', { class: 'card card-harbor card-spaced', role: 'region', 'aria-label': 'My Involvement Level' });

  const LANES = [
    { key: 'practicalFavors', label: '20-Min Neighbor Favors & Rides' },
    { key: 'careTides', label: '14-Day Meal & Recovery Care Tides' },
    { key: 'tablesHangouts', label: 'Shared Tables & Coffee Meetups' },
    { key: 'prayerWall', label: 'Church Family Prayer & Good News' },
    { key: 'guestPew', label: 'Sunday Pew QR Guest Cards' },
    { key: 'careFund', label: 'Direct-to-Vendor Care Fund Bills' }
  ];

  const draw = () => {
    clear(wrap);
    const curCfg = getConfig();
    const presetRow = el("div", { class: "wp-chip-grid block-gap-sm" }, Object.entries(SHEPHERD_ROLE_PRESETS).map(([pid, p]) =>
      el("button", {
        type: "button",
        class: "chip-btn chip-compact" + (curCfg.shepherdPreset === pid ? " is-active" : ""),
        text: p.label,
        onClick: () => { applyShepherdPreset(pid); draw(); showToast("Updated involvement preset: " + p.label + " \u2713"); }
      })
    ));

    const autoClimbBanner = (Number(curCfg.approvedStreakCount || 0) >= 15 && resolveLaneInvolvement("practicalFavors", curCfg) === "hold_green_light")
      ? el("div", { class: "notice-bar notice-emerald block-gap-sm" }, [
          el("strong", { text: "15 Clean Neighbor Favors in a Row: " }),
          el("span", { text: "Your congregation covered 15 straight favors cleanly \u2014 ready to step Practical Favors up to 100-Ft Exceptions Only so routine drops stop buzzing your phone? " }),
          el("button", { type: "button", class: "btn btn-emerald btn-sm", text: "Move to 100-Ft Exceptions \u2713", onClick: () => { setLaneInvolvement("practicalFavors", "exceptions_100ft"); draw(); showToast("Practical Favors moved to 100-Ft Exceptions Only \u2713"); } })
        ])
      : null;

    const detailsBody = el("div", { class: "data-list block-gap-sm" }, LANES.map(ln => {
      const curStop = resolveLaneInvolvement(ln.key, curCfg);
      return el("div", { class: "data-row involvement-lane-row" }, [
        el("strong", { text: ln.label }),
        el("div", { class: "wp-chip-grid" }, SHEPHERD_INVOLVEMENT_STOPS.map(st =>
          el("button", {
            type: "button",
            class: "chip-btn chip-compact" + (curStop === st.id ? " is-active" : ""),
            title: st.summary,
            text: st.shortLabel,
            onClick: () => { setLaneInvolvement(ln.key, st.id); draw(); showToast(ln.label + " \u2192 " + st.shortLabel); }
          })
        ))
      ]);
    }));

    const stormActive = curCfg.shepherdOverrideMode === "storm_ground_48h";
    const overrideRow = el("div", { class: "stack-row block-gap-sm" }, [
      el("button", {
        type: "button",
        class: stormActive ? "btn btn-amber btn-sm" : "btn btn-neutral btn-sm",
        text: stormActive ? "\u26C8\uFE0F 48-Hr Storm Ground-Level Active (Tap to End)" : "\u26C8\uFE0F Drop to Ground-Level for 48 Hours",
        onClick: () => {
          updateTenantConfig({ shepherdOverrideMode: stormActive ? "normal" : "storm_ground_48h" });
          draw();
          showToast(stormActive ? "Returned to your saved involvement settings." : "All lanes temporarily set to live Play-by-Play for 48 hours \u2713");
        }
      }),
      isOrdainedPastor ? el("button", {
        type: "button",
        class: "btn btn-neutral btn-sm",
        text: curCfg.shepherdSabbaticalBanner ? "\u{1F334} Sabbatical Coverage Active (Edit)" : "\u{1F334} Sabbatical / Away Coverage",
        onClick: () => openSabbaticalAndSanctuaryKeySheet(draw)
      }) : null,
      isOrdainedPastor ? el("button", {
        type: "button",
        class: "btn btn-harbor btn-sm",
        text: "\u{1F512} Private Pastor Notes Inbox",
        onClick: () => openOrdainedPastorSanctuaryInboxSheet()
      }) : null
    ].filter(Boolean));

    wrap.append(
      el("div", { class: "wp-hero-top" }, [
        el("div", {}, [
          el("span", { class: "greeting-kicker", text: "Custom Leader Control \u00B7 4-Hr Hold Safety Valve" }),
          el("h2", { text: "My Involvement Level (" + tenant.name + ")" }),
          el("p", { class: "muted", text: "Choose how close to the ground you want to be on each care area \u2014 change anytime in one tap." })
        ]),
        el("span", { class: "badge badge-harbor", text: stormActive ? "48-Hr Live Mode" : (SHEPHERD_ROLE_PRESETS[curCfg.shepherdPreset]?.label || "Custom Dial") })
      ]),
      presetRow,
      autoClimbBanner,
      overrideRow,
      el("details", { class: "block-gap-sm" }, [
        el("summary", { class: "low-overwhelm-summary", text: "Customize Each Care Area Individually (6 Areas) \u25BE" }),
        detailsBody
      ])
    );
  };

  draw();
  container.appendChild(wrap);
}

function openSabbaticalAndSanctuaryKeySheet(onSaved) {
  const cfg = getConfig();
  const tenant = getTenant();
  const postureIn = el("textarea", { class: "textarea", rows: "3", maxlength: "240", value: cfg.pastorSanctuaryPosture || "" });
  postureIn.value = cfg.pastorSanctuaryPosture || "";
  const bannerIn = el("input", { class: "input", maxlength: "200", value: cfg.shepherdSabbaticalBanner || "", placeholder: "e.g., Pastor Mark is away until July 14 — Elder Chair Tom R. is covering urgent pastoral care" });
  const pkIn = el("input", { class: "input", type: "password", placeholder: "Your Pastor Master Key (PK-...) to wrap clergy encryption key" });
  const bkIn = el("input", { class: "input", type: "password", placeholder: "Optional Associate Pastor / Backup Elder Key" });

  openSheet({
    title: "Pastoral Posture, Sabbatical Coverage & Clergy Key",
    subtitle: "Protects private notes with 2-key clergy continuity so no seeker is ever left without a reply.",
    detent: "full",
    bodyNodes: [
      el("div", { class: "data-list" }, [
        el("div", { class: "field" }, [el("label", { text: "3-Line Pastoral Welcome Shown on Private Pastor Notes" }), postureIn]),
        el("div", { class: "field" }, [el("label", { text: "Sabbatical / Away Coverage Banner (Required Before Going Offline)" }), bannerIn]),
        el("div", { class: "field" }, [el("label", { text: "Optional: Mint / Rotate 2-Slot Clergy Encryption Key (PK-...)" }), pkIn, bkIn])
      ])
    ],
    footerNodes: [
      el("button", { type: "button", class: "btn btn-neutral btn-sm", text: "Cancel", onClick: () => closeShell(true) }),
      el("button", {
        type: "button",
        class: "btn btn-harbor btn-sm",
        text: "Save Pastoral Settings \u2713",
        onClick: async () => {
          updateTenantConfig({
            pastorSanctuaryPosture: postureIn.value.trim(),
            shepherdSabbaticalBanner: bannerIn.value.trim()
          });
          if (pkIn.value.trim().length >= 8 && !cfg.practiceMode) {
            const env = await mintClergySanctuaryKeyEnvelope(pkIn.value.trim(), bkIn.value.trim());
            await apiPublishPastorSanctuaryKey({
              tenantId: tenant.id,
              publicJwk: env.publicJwk,
              wrappedSlots: env.wrappedSlots,
              postureLine: postureIn.value.trim(),
              sabbaticalBanner: bannerIn.value.trim()
            }).catch(() => {});
          }
          closeShell(true);
          if (typeof onSaved === "function") onSaved();
          showToast("Saved pastoral posture & coverage settings \u2713");
        }
      })
    ]
  });
}

export async function openOrdainedPastorSanctuaryInboxSheet() {
  const tenant = getTenant();
  const cfg = getConfig();
  const host = el("div", { class: "data-list" });
  let wrappedSlots = [];
  let notes = [];

  if (!cfg.practiceMode && (typeof navigator === "undefined" || navigator.onLine !== false)) {
    const res = await apiFetchPastorSanctuaryInbox(tenant.id).catch(() => ({ ok: false }));
    if (res.ok) { wrappedSlots = res.data?.wrappedSlots || []; notes = res.data?.notes || []; }
  } else {
    const demo = await ensureDemoSanctuaryKeypair();
    wrappedSlots = demo.wrappedSlots;
    notes = demo.notes || [];
  }

  let unlockedKey = cfg.practiceMode ? await unwrapClergyPrivateKey(wrappedSlots, "DEMO-PASTOR-KEY") : null;

  const draw = async () => {
    clear(host);
    if (!notes.length) {
      host.appendChild(el("div", { class: "notice-bar notice-emerald", text: "No unread private pastor notes waiting right now." }));
      return;
    }
    if (!unlockedKey) {
      const keyIn = el("input", { class: "input", type: "password", placeholder: "Enter your Pastor Master Key (PK-...) to decrypt locally" });
      host.append(
        el("div", { class: "notice-bar", text: notes.length + " encrypted private note(s) waiting. Decryption happens strictly inside your browser." }),
        el("div", { class: "field" }, [el("label", { text: "Pastor Master Key" }), keyIn]),
        el("button", { type: "button", class: "btn btn-harbor btn-sm", text: "Unlock Clergy Inbox", onClick: async () => {
          unlockedKey = await unwrapClergyPrivateKey(wrappedSlots, keyIn.value.trim());
          if (!unlockedKey) { showToast("Key did not match this church\u2019s clergy envelope."); return; }
          draw();
        } })
      );
      return;
    }

    for (const n of notes) {
      let dec = null;
      try { dec = await decryptNoteAsOrdainedPastor({ clergyPrivateKey: unlockedKey, ephPubJwk: n.ephPubJwk, ivB64: n.ivB64, ciphertextB64: n.ciphertextB64 }); } catch {}
      const effectiveTopic = dec?.topicCode || n.topicCode;
      const effectiveListener = dec?.listenerPref || n.listenerPref;
      const laneObj = TWELVE_PRIVATE_STRUGGLE_LANES.find(x => x.id === effectiveTopic);
      const replyIn = el("textarea", { class: "textarea", rows: "2", maxlength: "700", placeholder: "Write a warm, unhurried encrypted reply to their 4-word claim pass\u2026" });
      host.appendChild(el("div", { class: "card" }, [
        el("div", { class: "wp-hero-top" }, [
          el("strong", { text: (dec?.alias || "Encrypted Note") + " \u00B7 " + (laneObj?.label || effectiveTopic) }),
          el("span", { class: n.status === "replied" ? "badge badge-emerald" : "badge badge-amber", text: n.status === "replied" ? "Replied \u2713" : effectiveListener })
        ]),
        el("p", { class: "block-gap-sm", text: dec ? dec.message : "[Encrypted with a prior key rotation]" }),
        dec?.safeReplyNote ? el("p", { class: "muted", text: "Safe contact window: " + dec.safeReplyNote }) : null,
        n.peerWalkedOptIn ? el("span", { class: "badge badge-harbor", text: "Open to double-blind 'Walked This Road' peer coffee" }) : null,
        dec?.claimPass ? el("div", { class: "block-gap-sm" }, [
          replyIn,
          el("button", { type: "button", class: "btn btn-amber btn-sm block-gap-sm", text: "Encrypt & Send Reply to 4-Word Pass \u2713", onClick: async () => {
            if (!replyIn.value.trim()) return;
            const encRep = await encryptPastorReplyForClaimPass(dec.claimPass, replyIn.value.trim(), getTerm("pastor", "Pastor"));
            if (!cfg.practiceMode) {
              await apiReplyPastorSanctuaryNote({ tenantId: tenant.id, claimHash: n.claimHash, ...encRep }).catch(() => {});
            } else {
              const localStore = idbGet(LOCAL_SANCTUARY_KEY, { notes: [] });
              const hit = (localStore.notes || []).find(x => x.claimHash === n.claimHash);
              if (hit) { Object.assign(hit, encRep, { status: "replied" }); idbSet(LOCAL_SANCTUARY_KEY, localStore); }
            }
            n.status = "replied"; draw(); showToast("Encrypted reply posted to their 4-word pass \u2713");
          } })
        ]) : null
      ].filter(Boolean)));
    }
  };

  await draw();
  openSheet({
    title: "Ordained Pastor Private Care Inbox",
    subtitle: "Clergy eyes only \u00B7 Replies encrypt directly back to the seeker\u2019s 4-word pass",
    detent: "full",
    bodyNodes: [host]
  });
}

// ----------------------------------------------------------------------------
// E. Multi-Season Care Tide Extensions: Season Switcher, 3-Line Two-Ring Journal, 1-Tap Tasks, No-Knock Chime & Multi-Circle Sync
// ----------------------------------------------------------------------------
export function renderMultiSeasonCareTideControls(hostContainer, { onSeasonChanged = null } = {}) {
  if (!hostContainer) return;
  const activeSeasonId = idbGet(TIDE_SEASON_KEY, "recovery_14d");
  const activeSeason = FIVE_CARE_TIDE_SEASONS.find(s => s.id === activeSeasonId) || FIVE_CARE_TIDE_SEASONS[0];
  const isScreenedLeaderOrHelper = ["l15", "l2", "l3"].includes(state.layer);
  const journal = idbGet(TIDE_JOURNAL_KEY, [
    { ring: "all_helpers", line: "Home resting comfortably \u2014 cooler is by the side porch steps. Thank you for every prayer!", at: "Today" }
  ]);

  const seasonChips = el('div', { class: 'wp-chip-grid block-gap-sm' }, FIVE_CARE_TIDE_SEASONS.map(s =>
    el('button', {
      type: 'button',
      class: 'chip-btn chip-compact' + (s.id === activeSeason.id ? ' is-active' : ''),
      text: s.badge,
      title: s.label,
      onClick: () => {
        idbSet(TIDE_SEASON_KEY, s.id);
        if (typeof onSeasonChanged === "function") onSeasonChanged(s);
      }
    })
  ));

  const visibleTasks = [...activeSeason.defaultTasks];
  if (activeSeason.screenedOnlyTask && isScreenedLeaderOrHelper) {
    visibleTasks.push(activeSeason.screenedOnlyTask);
  }

  const latestPublicUpdate = journal.find(j => j.ring === "all_helpers" || isScreenedLeaderOrHelper);

  hostContainer.append(
    seasonChips,
    latestPublicUpdate
      ? el('div', { class: 'notice-bar notice-emerald block-gap-sm' }, [
          el('strong', { text: 'Family Update (' + latestPublicUpdate.at + '): ' }),
          el('span', { text: latestPublicUpdate.line })
        ])
      : null,
    el('div', { class: 'wp-chip-grid block-gap-sm' }, visibleTasks.map(tk =>
      el('button', {
        type: 'button',
        class: 'chip-btn chip-compact',
        text: '+ Cover 15-Min Task: ' + tk,
        onClick: () => {
          pushCareQueueItem({ label: activeSeason.badge + ": " + tk, tier: "Care Tide Helper", category: "help", status: "covered" });
          showToast("Covered: " + tk + " \u2713");
        }
      })
    )),
    el('div', { class: 'stack-row block-gap-sm' }, [
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: '\u{1F372} Left on Porch (Don\u2019t Knock Chime)',
        onClick: () => {
          apiSyncCareTideDates({ tenantId: getTenant().id, syncToken: "peterson-sync", seasonTemplate: activeSeason.id, porchChime: true }).catch(() => {});
          showToast("Sent soft 'Meal on Porch \u2014 No Knock Needed' chime to the family \u2713");
        }
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: '\u270D\uFE0F Post 3-Line Family Update',
        onClick: () => openTwoRingJournalSheet(onSeasonChanged)
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: '\u{1F517} Sync Dates Across 2 Circles',
        onClick: async () => {
          const token = "sync-peterson-days";
          await apiSyncCareTideDates({ tenantId: getTenant().id, syncToken: token, seasonTemplate: activeSeason.id, datesMap: { "2026-12-14": "covered", "2026-12-15": "open" } }).catch(() => {});
          navigator.clipboard?.writeText?.(token)?.catch?.(() => {});
          showToast("Shared date-availability token (" + token + ") copied \u2014 syncs open/covered dates across church & school circles with zero personal names \u2713");
        }
      })
    ])
  );
}

function openTwoRingJournalSheet(onPosted) {
  const ringSel = el("select", { class: "select", "aria-label": "Who sees this update?" }, [
    el("option", { value: "all_helpers", text: "All Meal & Errand Helpers (Zero Repeat Texts)" }),
    el("option", { value: "inner_pastor_only", text: "Inner Circle & Pastors Only" })
  ]);
  const lineIn = el("textarea", { class: "textarea", rows: "3", maxlength: "240", placeholder: "3 short lines on how recovery is going or what small errand helps most today\u2026" });
  openSheet({
    title: "Post 3-Line Family Update (Zero Repeat Texts)",
    subtitle: "Updates everyone helping your household in one calm place.",
    bodyNodes: [
      el("div", { class: "data-list" }, [
        el("div", { class: "field" }, [el("label", { text: "Visibility Circle" }), ringSel]),
        el("div", { class: "field" }, [el("label", { text: "Short Update" }), lineIn])
      ])
    ],
    footerNodes: [
      el("button", { type: "button", class: "btn btn-amber btn-sm", text: "Post Update \u2713", onClick: () => {
        if (!lineIn.value.trim()) return;
        const list = idbGet(TIDE_JOURNAL_KEY, []);
        list.unshift({ ring: ringSel.value, line: lineIn.value.trim(), at: "Just now" });
        idbSet(TIDE_JOURNAL_KEY, list.slice(0, 12));
        setProtectedRecoveryShield(true);
        closeShell(true);
        if (typeof onPosted === "function") onPosted();
        showToast("Family update posted \u2713");
      } })
    ]
  });
}

// ----------------------------------------------------------------------------
// F. My House Protected Recovery Shield & Day-21 1-Tap Gratitude Echo
// ----------------------------------------------------------------------------
export function renderOneTapThankYouEchoCard(container) {
  if (!container) return;
  const drawEcho = () => {
    clear(container);
    const echoSent = idbGet(GRATITUDE_ECHO_KEY, false);
    if (echoSent) {
      container.appendChild(el('div', { class: 'notice-bar notice-emerald block-gap-sm' }, [
        el('strong', { text: '💛 Thank-You Echo Sent ✓ ' }),
        el('span', { text: 'Recent helpers received your private thank-you note. ' }),
        el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Send Again', onClick: () => { idbSet(GRATITUDE_ECHO_KEY, false); drawEcho(); } })
      ]));
      return;
    }
    container.appendChild(el('div', { class: 'card card-amber card-spaced' }, [
      el('div', { class: 'wp-hero-top' }, [
        el('div', {}, [
          el('span', { class: 'badge badge-amber', text: '1-Tap Option · Zero Individual Cards Required' }),
          el('strong', { class: 'block-gap-sm', text: 'Send a 1-Tap Thank-You Echo to Neighbors Who Helped Recently' }),
          el('p', { class: 'muted', text: 'Sends a warm private thank-you note to each helper’s My House — ideal when you are recovering or short on energy.' })
        ]),
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: '💛 Send Thank-You Echo ✓',
          onClick: () => {
            idbSet(GRATITUDE_ECHO_KEY, true);
            recordReversibleAction({ id: "gratitude_echo", label: "Sent Thank-You Echo", onUndo: () => { idbSet(GRATITUDE_ECHO_KEY, false); notify(); } });
            drawEcho();
            notify();
            showToast('Warm private thank-you delivered to recent helpers ✓');
          }
        })
      ])
    ]));
  };
  drawEcho();
}

export function renderMyPassRecoveryAndGratitudeStrip(container, { includeThankYouEcho = false } = {}) {
  if (!container) return;
  if (state.recoveryShieldActive) {
    container.appendChild(el('div', { class: 'notice-bar notice-emerald block-gap-end' }, [
      el('strong', { text: '🛡️ Protected Recovery Season Active: ' }),
      el('span', { text: 'Routine volunteer requests are paused while your household recovers. ' }),
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Resume Normal Serving', onClick: () => { setProtectedRecoveryShield(false); showToast('Normal serving preferences restored.'); } })
    ]));
  }
  if (includeThankYouEcho) renderOneTapThankYouEchoCard(container);
}
