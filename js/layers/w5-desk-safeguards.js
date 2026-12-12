/**
 * Splice\u2122 v23.0.0 \u2014 Wave 5 Standalone Background-Check Disclosure Guard (FCRA & MN 13C.02) & Squad Capacity Balancer
 */
import { el, clear, showToast, recordReversibleAction } from '../core/dom.js';
import { getTenant, getTerm, getActiveStateCode, addAuditEntry } from '../core/state.js';
import { idbGet, idbSet } from '../core/storage-idb.js';
import { openSheet, closeShell } from '../core/shells.js';

const STANDALONE_CLEARANCES_KEY = 'splice_v230_standalone_clearances';
const SQUAD_BREATHERS_KEY = 'splice_v230_squad_breathers';

const EXTRANEOUS_WAIVER_RE = /\b(?:release\s+(?:from|of)\s+liability|hold\s+harmless|indemnif(?:y|ication)|waive\s+all\s+claims|arbitration\s+agreement)\b/i;

export const STANDALONE_FCRA_DISCLOSURE_TEXT =
  "STANDALONE BACKGROUND REPORT DISCLOSURE: Solely for the purpose of evaluating your eligibility to serve in a safety-sensitive volunteer role (children, youth, vulnerable adults, or church driving), the church may obtain a consumer report / background check from a background screening agency.";

export function validateStandaloneScreeningPacket({
  disclosureText = STANDALONE_FCRA_DISCLOSURE_TEXT,
  docADisclosureRead = false,
  docBSeparateAuthSigned = false,
  stateCode = "MN",
  mnFreeCopyOffered = true
} = {}) {
  if (EXTRANEOUS_WAIVER_RE.test(String(disclosureText || ""))) {
    return { ok: false, error: "waiver_pollutes_standalone_disclosure" };
  }
  if (!docADisclosureRead) return { ok: false, error: "standalone_disclosure_unconfirmed" };
  if (!docBSeparateAuthSigned) return { ok: false, error: "separate_authorization_required" };
  const st = String(stateCode || "MN").toUpperCase();
  if (["MN", "CA", "OK"].includes(st) && !mnFreeCopyOffered) {
    return { ok: false, error: "state_free_report_copy_box_required" };
  }
  return { ok: true };
}

export function openStandaloneScreeningPacketSheet(onRecorded) {
  const stCode = getActiveStateCode();
  const needsStateCopyBox = ["MN", "CA", "OK"].includes(stCode);
  const nameIn = el('input', { class: 'input', placeholder: 'Volunteer First Name & Last Initial (Zero SSN or DOB stored in Splice)' });
  const roleSel = el('select', { class: 'select', 'aria-label': 'Screened ministry lane' }, [
    el('option', { value: 'Kids & Youth (Two-Adult Rule)', text: 'Kids & Youth (Two-Adult Rule)' }),
    el('option', { value: 'Homebound & Vulnerable-Adult Visits', text: 'Homebound & Vulnerable-Adult Visits' }),
    el('option', { value: 'Vetted Church Driver', text: 'Vetted Church Driver' })
  ]);
  const docACb = el('input', { type: 'checkbox' });
  const mnCopyCb = el('input', { type: 'checkbox' });
  const docBCb = el('input', { type: 'checkbox' });

  openSheet({
    title: 'Two-Step Standalone Volunteer Screening Check',
    subtitle: 'Keeps Document A (Standalone Disclosure) strictly separate from Document B (Authorization & Conduct Pledge).',
    detent: 'full',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'cols-2 card-grid' }, [
          el('div', { class: 'field' }, [el('label', { text: 'Volunteer Name (No SSN / DOB)' }), nameIn]),
          el('div', { class: 'field' }, [el('label', { text: 'Screened Role Tier' }), roleSel])
        ]),
        el('div', { class: 'card' }, [
          el('span', { class: 'badge badge-harbor', text: 'Document A \u00B7 Standalone Disclosure Only (Zero Waivers)' }),
          el('p', { class: 'block-gap-sm', text: STANDALONE_FCRA_DISCLOSURE_TEXT }),
          el('label', { class: 'check-tile block-gap-sm' }, [docACb, el('span', { text: 'Document A presented as a standalone disclosure with zero liability waivers attached.' })]),
          needsStateCopyBox
            ? el('label', { class: 'check-tile block-gap-sm' }, [mnCopyCb, el('span', { text: stCode + ' Statutory Right (Minn. Stat. \u00A7 13C.02 / State Equivalent): Check here if volunteer requests a free copy of their background report directly from the screening agency.' })])
            : null
        ]),
        el('div', { class: 'card' }, [
          el('span', { class: 'badge badge-emerald', text: 'Document B \u00B7 Separate Written Authorization & Two-Adult Pledge' }),
          el('label', { class: 'check-tile block-gap-sm' }, [docBCb, el('span', { text: 'Separate written authorization completed via accredited screening provider + Two-Adult youth/vulnerable-adult rule confirmed.' })])
        ])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: 'Record Verified Clearance Badge \u2713',
        onClick: () => {
          const nm = nameIn.value.trim();
          if (!nm) { showToast("Enter the volunteer name first."); return; }
          const check = validateStandaloneScreeningPacket({
            docADisclosureRead: docACb.checked,
            docBSeparateAuthSigned: docBCb.checked,
            stateCode: stCode,
            mnFreeCopyOffered: true
          });
          if (!check.ok) { showToast("Please confirm both separate Document A and Document B checkboxes."); return; }
          const now = new Date();
          const exp = new Date(now.getTime() + 365 * 86400000 * 3).toISOString().slice(0, 10);
          const rec = {
            id: "clr_" + Date.now(),
            name: nm,
            role: roleSel.value,
            stateCode: stCode,
            freeCopyRequested: Boolean(mnCopyCb.checked),
            verifiedBy: getTenant().name,
            verifiedAt: now.toISOString().slice(0, 10),
            expiresAt: exp
          };
          const list = idbGet(STANDALONE_CLEARANCES_KEY, []) || [];
          list.unshift(rec);
          idbSet(STANDALONE_CLEARANCES_KEY, list.slice(0, 40));
          addAuditEntry(getTerm("careLead", "Care Lead"), "Recorded standalone two-document screening badge for " + nm + " (" + roleSel.value + ", expires " + exp + ")");
          closeShell(true);
          if (typeof onRecorded === "function") onRecorded();
          showToast("Recorded Church-Verified badge through " + exp + " (zero SSN stored) \u2713");
        }
      })
    ]
  });
}

export function renderStandaloneScreeningGuardCard(container) {
  if (!container) return;
  const wrap = el('section', { class: 'card card-harbor card-spaced' });
  const draw = () => {
    clear(wrap);
    const stCode = getActiveStateCode();
    const list = idbGet(STANDALONE_CLEARANCES_KEY, []) || [];
    wrap.append(
      el('div', { class: 'wp-hero-top' }, [
        el('div', {}, [
          el('h2', { text: 'Standalone Screening Disclosure Guard (' + stCode + ' Ready)' }),
          el('p', { class: 'muted', text: 'Prevents bundled-waiver mistakes by separating Document A (Standalone Disclosure + free report copy box) from Document B (Authorization) \u2014 storing dates only, never SSNs.' })
        ]),
        el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: '+ Record Screened Volunteer', onClick: () => openStandaloneScreeningPacketSheet(draw) })
      ])
    );
    if (list.length > 0) {
      wrap.appendChild(el('div', { class: 'data-list block-gap-sm' }, list.slice(0, 4).map(c =>
        el('div', { class: 'data-row' }, [
          el('div', {}, [el('strong', { text: c.name + ' \u00B7 ' + c.role }), el('p', { class: 'muted', text: 'Verified ' + c.verifiedAt + ' \u00B7 Renews ' + c.expiresAt + (c.freeCopyRequested ? ' \u00B7 Free Report Copy Requested' : '') })]),
          el('span', { class: 'badge badge-emerald', text: 'Verified \u2713' })
        ])
      )));
    }
  };
  draw();
  container.appendChild(wrap);
}

export function renderLiveSquadBalancerStrip(container) {
  if (!container) return;
  const card = el('section', { class: 'card card-emerald card-spaced' });
  const SQUADS = [
    { id: 'sq_north', label: 'Northside Squad (11/12 Homes)', activeHelpers: 6, resting: 1 },
    { id: 'sq_west', label: 'West Area Squad (12/12 Homes)', activeHelpers: 5, resting: 2 },
    { id: 'sq_corridor', label: 'Outlying Corridor Squad (8/12 Homes)', activeHelpers: 3, resting: 1 }
  ];
  const draw = () => {
    clear(card);
    const breathers = idbGet(SQUAD_BREATHERS_KEY, {}) || {};
    card.append(
      el('div', { class: 'wp-hero-top' }, [
        el('div', {}, [
          el('h2', { text: 'Live Care Squad Pace & Rest Balancer' }),
          el('p', { class: 'muted', text: 'Spot thin-margin circles early and grant a 7-day squad rest breather so neighboring squads cover new requests.' })
        ]),
        el('span', { class: 'badge badge-emerald', text: 'Burnout Shield Active' })
      ]),
      el('div', { class: 'data-list block-gap-sm' }, SQUADS.map(sq => {
        const onBreather = Boolean(breathers[sq.id]);
        const statusBadge = onBreather
          ? el('span', { class: 'badge badge-harbor', text: '7-Day Breather Active' })
          : (sq.activeHelpers <= 3 ? el("span", { class: "badge badge-amber", text: "Thin Margin (" + sq.activeHelpers + " Ready)" }) : el("span", { class: "badge badge-emerald", text: "Healthy (" + sq.activeHelpers + " Ready)" }));
        return el('div', { class: 'data-row wp-check-row' }, [
          el('div', {}, [el('strong', { text: sq.label }), el('p', { class: 'muted', text: sq.activeHelpers + ' ready helpers \u00B7 ' + sq.resting + ' resting this week' })]),
          el('div', { class: 'stack-row' }, [
            statusBadge,
            el('button', {
              type: 'button',
              class: onBreather ? 'btn btn-neutral btn-sm' : 'btn btn-harbor btn-sm',
              text: onBreather ? 'Resume Normal Pace' : 'Grant 7-Day Breather',
              onClick: () => {
                const next = { ...(idbGet(SQUAD_BREATHERS_KEY, {}) || {}) };
                if (onBreather) delete next[sq.id]; else next[sq.id] = new Date().toISOString().slice(0, 10);
                idbSet(SQUAD_BREATHERS_KEY, next);
                recordReversibleAction({ id: "sq_rest_" + sq.id, label: (onBreather ? "Resumed squad: " : "Granted 7-day breather: ") + sq.label, onUndo: () => { const cur = idbGet(SQUAD_BREATHERS_KEY, {}) || {}; if (onBreather) cur[sq.id] = "rest"; else delete cur[sq.id]; idbSet(SQUAD_BREATHERS_KEY, cur); draw(); } });
                draw();
                showToast(onBreather ? "Squad returned to steady rotation." : "7-day squad rest breather active \u2014 neighboring squads covering \u2713");
              }
            })
          ])
        ]);
      }))
    );
  };
  draw();
  container.appendChild(card);
}
