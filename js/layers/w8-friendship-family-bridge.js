/**
 * Splice\u2122 v23.1.1 \u2014 Whole-Life Common-Ground Friendship Matcher, 30-Min Micro-Hangouts &
 * "My Kid Met a Friend Today!" Sunday School / Youth Parent-to-Parent Class Bridge
 * Zero innerHTML, zero inline style attributes, 100% Apr-2026 child-privacy & Safety-Separation guarded.
 */
import { el, clear, showToast, recordReversibleAction } from '../core/dom.js';
import { state, getTenant, getConfig, getAreaLabel, pushCareQueueItem } from '../core/state.js';
import { idbGet, idbSet } from '../core/storage-idb.js';
import {
  apiCreateParentClassBridge,
  apiFetchParentClassBridges,
  apiRespondParentClassBridge
} from '../core/api.js';
import { openSheet, closeShell } from '../core/shells.js';
import { filterSafePairs, detectPeerOvershare } from '../services/safety.js';
import { createDoubleBlindWarmIntro, claimNeighborStopAtomic } from './w1-signature-cards.js';

const PARENT_CIRCLES_OPTIN_KEY = 'splice_v2311_my_parent_circles';
const LOCAL_PARENT_RELAYS_KEY = 'splice_v2311_parent_bridge_relays';
const MICRO_HANGOUTS_KEY = 'splice_v2311_micro_hangouts';

export const KIDS_CLASS_CIRCLES = Object.freeze([
  { id: 'nursery_prek', label: '\u{1F9F8} Nursery & Preschool (Ages 0\u20134)' },
  { id: 'kids_k_2', label: '\u{1F58D}\uFE0F Kindergarten \u2013 2nd Grade' },
  { id: 'elem_3_5', label: '\u26BD 3rd \u2013 5th Grade Sunday Class' },
  { id: 'middle_school', label: '\u{1F355} Middle School Youth (Grades 6\u20138)' },
  { id: 'high_school', label: '\u{1F3B8} High School Youth (Grades 9\u201312)' },
  { id: 'choir_vbs', label: '\u{1F3B6} Kids Choir, VBS & Sports Camp' }
]);

export const MICRO_HANGOUT_TEMPLATES = Object.freeze([
  { id: 'mh_coffee', title: '20-Min Coffee Right After Sunday Service', when: 'This Sunday \u00B7 10:45 AM (Lobby Coffee Table)', tags: ['Newcomer-Friendly', 'Zero Hosting'] },
  { id: 'mh_park', title: 'Saturday 10 AM Playground & Coffee Thermos Meetup', when: 'Saturday \u00B7 10:00 AM (Public Park Pavilion)', tags: ['Elementary & Preschool Families', 'Drop-In'] },
  { id: 'mh_trail', title: 'Early-Evening Dog & Trail Walk (35 Minutes)', when: 'Thu \u00B7 5:45 PM (Paved Park Trailhead)', tags: ['Easy Conversation', 'All Ages'] },
  { id: 'mh_shop', title: 'Saturday Garage Project, Fishing & Coffee Bench', when: 'Saturday \u00B7 8:30 AM (Church Porch / Local Diner)', tags: ['Veterans, Trades & DIY', 'Low-Key'] }
]);

const SAMPLE_COMMON_GROUND_HOUSEHOLDS = Object.freeze([
  {
    id: 'cg_1',
    memberHash: 'mbr_nate_k',
    displayLabel: 'Nate & Erin K.',
    corridor: 'Local Meadowbrook / Oakridge / Riverview',
    openDays: ['Sat', 'Sun'],
    tags: ['Military / Veteran Background', 'Garage, Wiring & DIY Projects', 'Middle & High School Parents'],
    hangoutPref: 'Saturday Morning Coffee or Garage Project Help',
    isNewcomer: false
  },
  {
    id: 'cg_2',
    memberHash: 'mbr_caleb_s',
    displayLabel: 'Caleb & Jenna S. (New This Month)',
    corridor: 'East Highway Corridor',
    openDays: ['Sun', 'Sat'],
    tags: ['Elementary & Youth Sports Parents', 'Outdoors & Trail Walks', 'Healthcare / Shift Schedule'],
    hangoutPref: '20-Min Coffee After Service or Saturday Park Meetup',
    isNewcomer: true
  },
  {
    id: 'cg_3',
    memberHash: 'mbr_thomas_w',
    displayLabel: 'Thomas & Ruth W.',
    corridor: 'Local Meadowbrook / Oakridge / Riverview',
    openDays: ['Wed', 'Sat', 'Sun'],
    tags: ['Empty-Nesters & Bonus Grandparents', 'Gardening, Cooking & Fishing', 'Veteran Family'],
    hangoutPref: 'Unhurried Diner Breakfast or Family Porch Supper',
    isNewcomer: false
  },
  {
    id: 'cg_4',
    memberHash: 'mbr_hannah_m',
    displayLabel: 'Marcus & Hannah T.',
    corridor: 'West River Corridor',
    openDays: ['Fri', 'Sun'],
    tags: ['3rd\u20135th Grade & Middle School Kids', 'Teaching & Music', 'Board Games & Backyard Firepit'],
    hangoutPref: 'Friday Backyard Firepit or Kids Park Playdate',
    isNewcomer: false
  }
]);

const TWO_CAPITAL_WORDS_RE = /^[A-Z][a-z]+\s+[A-Z][a-z]+$/;
const CHILD_DOB_OR_ID_RE = /\b(?:dob|born\s+in|\d{1,2}\/\d{1,2}\/\d{2,4}|student\s*id)\b/i;

export function validateParentClassBridgeInput({ circleId = "", childFirstCue = "", senderParentLabel = "" } = {}) {
  const cue = String(childFirstCue || "").trim();
  const parent = String(senderParentLabel || "").trim();
  if (!circleId) return { ok: false, error: "missing_circle" };
  if (!cue) return { ok: false, error: "missing_child_first_name" };
  if (!parent) return { ok: false, error: "missing_parent_name" };
  const leadName = cue.split(/[\u2014,\-()]/)[0].trim();
  if (TWO_CAPITAL_WORDS_RE.test(leadName) || CHILD_DOB_OR_ID_RE.test(cue)) {
    return { ok: false, error: "child_first_name_only" };
  }
  const over = detectPeerOvershare(cue + " " + parent, { maxChars: 140 });
  if (over.flagged) return { ok: false, error: "privacy_overshare" };
  return { ok: true };
}

export function computeFriendshipCompatibility(viewerProfile = {}, candidate = {}, viewerCircles = []) {
  let score = 35;
  const reasons = [];
  const viewerDays = new Set(Array.isArray(viewerProfile.openDays) && viewerProfile.openDays.length ? viewerProfile.openDays : ["Sat", "Sun"]);
  const candDays = Array.isArray(candidate.openDays) ? candidate.openDays : [];
  const sharedDays = candDays.filter(d => viewerDays.has(d));
  if (sharedDays.length > 0) {
    score += 22;
    reasons.push("Free same days (" + sharedDays.join("/") + ")");
  }

  const viewerSkillsBlob = [
    viewerProfile.industry || "",
    ...(viewerProfile.skills || []),
    ...(viewerProfile.customGifts || []),
    ...Object.values(viewerProfile.customByDeck || {}).flat()
  ].join(" ").toLowerCase();

  const candTags = Array.isArray(candidate.tags) ? candidate.tags : [];
  let tagHits = 0;
  for (const tg of candTags) {
    const words = tg.toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length >= 4);
    if (!viewerSkillsBlob || words.some(w => viewerSkillsBlob.includes(w))) {
      tagHits += 1;
      if (reasons.length < 3) reasons.push(tg);
    }
  }
  score += Math.min(28, tagHits * 11 || 14);

  if (viewerCircles.length > 0 && candTags.some(t => /grade|school|kids|parents/i.test(t))) {
    score += 10;
    if (!reasons.some(r => /Parents|Kids/i.test(r))) reasons.push("Same-stage kids at church");
  }
  if (viewerProfile.workCorridor && candidate.corridor && viewerProfile.workCorridor === candidate.corridor) {
    score += 8;
  }
  if (candidate.isNewcomer) {
    score += 10;
    reasons.push("New household \u2014 easy warm hello");
  }
  return {
    score: Math.min(98, Math.max(55, score)),
    reasons: reasons.slice(0, 3)
  };
}

export function openParentClassFriendBridgeSheet(onSaved) {
  const myCircles = new Set(idbGet(PARENT_CIRCLES_OPTIN_KEY, ["elem_3_5", "middle_school"]) || []);
  const circleSel = el('select', { class: 'select', 'aria-label': 'Which Sunday class or youth group?' },
    KIDS_CLASS_CIRCLES.map(c => el("option", { value: c.id, text: c.label, selected: myCircles.has(c.id) }))
  );
  const cueIn = el('input', { class: 'input', maxlength: '85', placeholder: 'Classmate FIRST name + friendly context (e.g., "Caleb \u2014 talked baseball at table 2")' });
  const ideaSel = el('select', { class: 'select', 'aria-label': 'Low-pressure connection idea' }, [
    el('option', { value: 'Swap parent texts so the kids can hang out', text: 'Swap parent texts so the kids can hang out' }),
    el('option', { value: '15-min coffee or lobby hello next Sunday', text: '15-min coffee or lobby hello next Sunday' }),
    el('option', { value: 'Saturday playground / park meetup', text: 'Saturday playground / park meetup' }),
    el('option', { value: 'Youth night carpool buddy check', text: 'Youth night carpool buddy check' })
  ]);
  const parentIn = el('input', { class: 'input', maxlength: '36', placeholder: 'Your adult first name & last initial (e.g., Ben & Alyssa L.)' });

  openSheet({
    title: '\u{1F44B} "My Kid Met a Friend Today!" \u2014 Parent Hello Bridge',
    subtitle: 'Connect with a classmate\u2019s mom or dad when you only know the child\u2019s first name \u2014 zero public child rosters and phone numbers stay private until the other parent accepts.',
    detent: 'full',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar notice-emerald' }, [
          el('span', { text: 'Child-Privacy Promise: Enter the classmate\u2019s FIRST name only (never full last names, birthdates, or street addresses). Only opted-in parents in that age circle and your screened Kids/Youth Lead see this hello.' })
        ]),
        el('div', { class: 'field' }, [el('label', { text: '1. Which Class or Youth Group Did They Meet In?' }), circleSel]),
        el('div', { class: 'field' }, [el('label', { text: '2. Classmate First Name & Helpful Cue (First Name Only)' }), cueIn]),
        el('div', { class: 'field' }, [el('label', { text: '3. Easy Next Step' }), ideaSel]),
        el('div', { class: 'field' }, [el('label', { text: '4. Your Adult Name' }), parentIn])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: 'Send Parent-to-Parent Hello \u2192',
        onClick: async () => {
          const check = validateParentClassBridgeInput({
            circleId: circleSel.value,
            childFirstCue: cueIn.value,
            senderParentLabel: parentIn.value
          });
          if (!check.ok) {
            const msg = check.error === "child_first_name_only"
              ? "For child privacy, enter the classmate\u2019s FIRST name only (omit last names and birthdates)."
              : "Please fill in the class, child\u2019s first name, and your adult name (without phone or street address).";
            showToast(msg);
            return;
          }
          const circleObj = KIDS_CLASS_CIRCLES.find(c => c.id === circleSel.value) || KIDS_CLASS_CIRCLES[0];
          myCircles.add(circleObj.id);
          idbSet(PARENT_CIRCLES_OPTIN_KEY, [...myCircles]);
          const relay = {
            relayId: "pbr_" + Date.now(),
            tenantId: getTenant().id,
            circleId: circleObj.id,
            circleLabel: circleObj.label,
            childFirstCue: cueIn.value.trim(),
            meetupIdea: ideaSel.value,
            senderParentLabel: parentIn.value.trim(),
            status: "open",
            createdAt: "Just now"
          };
          const list = idbGet(LOCAL_PARENT_RELAYS_KEY, null) || getDefaultSampleRelays();
          list.unshift(relay);
          idbSet(LOCAL_PARENT_RELAYS_KEY, list.slice(0, 25));
          if (!getConfig().practiceMode) apiCreateParentClassBridge(relay).catch(() => {});
          pushCareQueueItem({
            label: "Kids/Youth Parent Intro Check (" + circleObj.label + ") \u2014 from " + relay.senderParentLabel,
            tier: "Kids & Youth Parent Bridge",
            category: "tables"
          });
          closeShell(true);
          if (typeof onSaved === "function") onSaved();
          showToast("Parent hello posted to " + circleObj.label + " \u2014 contact info shares only when the other parent accepts \u2713");
        }
      })
    ]
  });
}

function getDefaultSampleRelays() {
  return [
    {
      relayId: 'pbr_sample_1',
      circleId: 'elem_3_5',
      circleLabel: '\u26BD 3rd \u2013 5th Grade Sunday Class',
      childFirstCue: 'Liam \u2014 built the Lego bridge at table 3 & talked soccer',
      meetupIdea: 'Saturday playground / park meetup',
      senderParentLabel: ' Claire & David P.',
      status: 'open',
      createdAt: 'This Sunday'
    }
  ];
}

export function openPostMicroHangoutSheet(onPosted) {
  const titleIn = el('input', { class: 'input', maxlength: '75', placeholder: 'e.g., 25-Min Coffee After 9:30 Service or Saturday Morning Park Walk' });
  const whenIn = el('input', { class: 'input', maxlength: '60', placeholder: 'e.g., Sunday 10:45 AM \u00B7 Church Lobby Coffee Cart (Public Spot)' });
  const hostIn = el('input', { class: 'input', maxlength: '36', placeholder: 'Your first name (e.g., Jordan M.)' });
  openSheet({
    title: 'Post an Easy 30-Minute Micro-Hangout',
    subtitle: 'Public spots only (church lobby, park, trailhead, or coffee shop) \u2014 zero house-cleaning or 6-course dinner required.',
    detent: 'peek',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'field' }, [el('label', { text: 'Activity (30\u201360 Min Low-Key Hangout)' }), titleIn]),
        el('div', { class: 'field' }, [el('label', { text: 'When & Public Meeting Spot' }), whenIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Hosted By' }), hostIn])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: 'Post Micro-Hangout \u2713',
        onClick: () => {
          const t = titleIn.value.trim(), w = whenIn.value.trim();
          if (!t || !w) { showToast("Enter a short activity title and public meeting spot."); return; }
          if (detectPeerOvershare(t + " " + w, { maxChars: 140 }).flagged) {
            showToast("Use a public meeting spot (omit private home street addresses and phone numbers).");
            return;
          }
          const custom = idbGet(MICRO_HANGOUTS_KEY, []) || [];
          custom.unshift({ id: "mh_" + Date.now(), title: t, when: w + (hostIn.value.trim() ? (" \u00B7 With " + hostIn.value.trim()) : ""), tags: ["2-Household Hangout", "Public Spot"], status: "open" });
          idbSet(MICRO_HANGOUTS_KEY, custom.slice(0, 12));
          closeShell(true);
          if (typeof onPosted === "function") onPosted();
          showToast("Easy hangout posted \u2713");
        }
      })
    ]
  });
}

export function renderFriendshipAndFamilyBridgeCard(container) {
  if (!container) return;
  let activeMode = "common_ground";
  const section = el('section', { id: 'l1-gather-friendships', class: 'card card-harbor card-spaced' });

  const draw = () => {
    clear(section);
    const myCircles = idbGet(PARENT_CIRCLES_OPTIN_KEY, ["elem_3_5", "middle_school"]) || [];
    const relays = idbGet(LOCAL_PARENT_RELAYS_KEY, null) || getDefaultSampleRelays();
    const openRelays = relays.filter(r => r.status !== "closed");

    section.append(
      el('div', { class: 'wp-hero-top' }, [
        el('div', {}, [
          el('h2', { text: 'Everyday Friendships, Kids Class Bridge & 30-Min Hangouts' }),
          el('p', { class: 'muted', text: 'Meet compatible church neighbors who share your schedule and interests, or connect with the parent of a friend your child met in Sunday School.' })
        ]),
        el('span', { class: 'badge badge-emerald', text: 'Ask-First Privacy' })
      ]),
      el('div', { class: 'wp-chip-grid block-gap-sm', role: 'tablist', 'aria-label': 'Friendship connection tools' }, [
        el('button', { type: 'button', class: 'chip-btn chip-compact' + (activeMode === 'common_ground' ? ' is-active' : ''), text: '\u{1F91D} Common-Ground Matches', onClick: () => { activeMode = 'common_ground'; draw(); } }),
        el('button', { type: 'button', class: 'chip-btn chip-compact' + (activeMode === 'kids_bridge' ? ' is-active' : ''), text: '\u{1F44B} "My Kid Met a Friend" (' + openRelays.length + ')', onClick: () => { activeMode = 'kids_bridge'; draw(); } }),
        el('button', { type: 'button', class: 'chip-btn chip-compact' + (activeMode === 'micro_hangouts' ? ' is-active' : ''), text: '\u2615 30-Min Coffee & Park Meetups', onClick: () => { activeMode = 'micro_hangouts'; draw(); } })
      ])
    );

    if (activeMode === "common_ground") {
      const safeCandidates = filterSafePairs(state.memberHash || "member_local", [...SAMPLE_COMMON_GROUND_HOUSEHOLDS], { idField: "memberHash" });
      const ranked = safeCandidates
        .map(c => ({ ...c, fit: computeFriendshipCompatibility(state.profile || {}, c, myCircles) }))
        .sort((a, b) => b.fit.score - a.fit.score)
        .slice(0, 3);

      section.appendChild(el('div', { class: 'data-list block-gap-sm' }, ranked.map(item =>
        el('div', { class: 'data-row wp-check-row' }, [
          el('div', {}, [
            el('div', { class: 'stack-row' }, [
              el('strong', { text: item.displayLabel }),
              el('span', { class: 'badge badge-emerald', text: item.fit.score + '% Common Ground' })
            ]),
            el('p', { class: 'muted', text: 'Shared: ' + item.fit.reasons.join(' \u00B7 ') + ' \u00B7 Enjoys: ' + item.hangoutPref })
          ]),
          el('button', {
            type: 'button',
            class: 'btn btn-amber btn-sm',
            text: 'Wave Hello (Ask First) \u2192',
            onClick: () => createDoubleBlindWarmIntro({
              skillId: "friendship_common_ground",
              skillLabel: item.fit.reasons[0] || "Shared Church Rhythm",
              targetName: item.displayLabel,
              contextNote: item.hangoutPref
            })
          })
        ])
      )));
    } else if (activeMode === "kids_bridge") {
      const circleToggleRow = el('div', { class: 'wp-chip-grid block-gap-sm' }, KIDS_CLASS_CIRCLES.map(c => {
        const on = myCircles.includes(c.id);
        return el('button', {
          type: 'button',
          class: 'chip-btn chip-compact' + (on ? ' is-active' : ''),
          text: (on ? '\u2713 ' : '') + c.label,
          onClick: () => {
            const next = on ? myCircles.filter(x => x !== c.id) : [...myCircles, c.id];
            idbSet(PARENT_CIRCLES_OPTIN_KEY, next);
            draw();
          }
        });
      }));

      section.append(
        el('div', { class: 'wp-hero-top block-gap-sm' }, [
          el('span', { class: 'muted', text: 'Tap your family\u2019s Sunday School or Youth circles so other parents in that class can send an Ask-First hello:' }),
          el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: '+ Find a Classmate\u2019s Parent', onClick: () => openParentClassFriendBridgeSheet(draw) })
        ]),
        circleToggleRow,
        el('div', { class: 'data-list block-gap-sm' }, openRelays.map(r =>
          el('div', { class: 'data-row wp-check-row' }, [
            el('div', {}, [
              el('strong', { text: r.circleLabel + ' \u00B7 Looking for parent of "' + r.childFirstCue + '"' }),
              el('p', { class: 'muted', text: 'From ' + r.senderParentLabel.trim() + ' \u00B7 Idea: ' + r.meetupIdea + (r.status === 'connected' ? ' \u00B7 \u2713 Parents Connected!' : '') })
            ]),
            r.status === "connected"
              ? el('span', { class: 'badge badge-emerald', text: 'Connected \u2713' })
              : el('button', {
                  type: 'button',
                  class: 'btn btn-emerald btn-sm',
                  text: 'That\u2019s My Kid \u2014 Connect Us \u2713',
                  onClick: () => {
                    const all = idbGet(LOCAL_PARENT_RELAYS_KEY, null) || getDefaultSampleRelays();
                    const hit = all.find(x => x.relayId === r.relayId);
                    if (hit) hit.status = "connected";
                    idbSet(LOCAL_PARENT_RELAYS_KEY, all);
                    if (!getConfig().practiceMode) apiRespondParentClassBridge({ tenantId: getTenant().id, relayId: r.relayId, decision: "connected" }).catch(() => {});
                    recordReversibleAction({ id: "pbr_ok_" + r.relayId, label: "Accepted parent hello (" + r.circleLabel + ")", onUndo: () => { const cur = idbGet(LOCAL_PARENT_RELAYS_KEY, null) || []; const h = cur.find(x => x.relayId === r.relayId); if (h) h.status = "open"; idbSet(LOCAL_PARENT_RELAYS_KEY, cur); draw(); } });
                    draw();
                    showToast("Warm parent-to-parent intro confirmed with " + r.senderParentLabel.trim() + " \u2713");
                  }
                })
          ])
        ))
      );
    } else {
      const customHangouts = idbGet(MICRO_HANGOUTS_KEY, []) || [];
      const hangouts = [...customHangouts, ...MICRO_HANGOUT_TEMPLATES.map(h => ({ ...h, status: "open" }))];
      section.append(
        el('div', { class: 'wp-hero-top block-gap-sm' }, [
          el('span', { class: 'muted', text: 'Low-pressure 2-household meetups at public spots (' + getAreaLabel() + ') \u2014 grab a coffee or let the kids run:' }),
          el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: '+ Post 30-Min Hangout', onClick: () => openPostMicroHangoutSheet(draw) })
        ]),
        el('div', { class: 'data-list block-gap-sm' }, hangouts.slice(0, 5).map(h =>
          el('div', { class: 'data-row wp-check-row' }, [
            el('div', {}, [
              el('strong', { text: h.title }),
              el('p', { class: 'muted', text: h.when + ' \u00B7 ' + (h.tags || []).join(' \u00B7 ') })
            ]),
            el('button', {
              type: 'button',
              class: 'btn btn-harbor btn-sm',
              text: 'Count Us In \u2713',
              onClick: () => claimNeighborStopAtomic({ id: h.id, title: h.title, window_label: h.when, tier: "Micro-Hangout", status: "open" }, { surfaceType: "table", alternates: hangouts, onChanged: draw })
            })
          ])
        ))
      );
    }
  };

  // Hydrate remote parent relays quietly in live mode
  if (!getConfig().practiceMode && (typeof navigator === "undefined" || navigator.onLine !== false)) {
    apiFetchParentClassBridges(getTenant().id).then(res => {
      if (res.ok && Array.isArray(res.data?.relays) && res.data.relays.length) {
        idbSet(LOCAL_PARENT_RELAYS_KEY, res.data.relays);
        if (section.isConnected) draw();
      }
    }).catch(() => {});
  }

  draw();
  container.appendChild(section);
}
