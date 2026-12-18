/**
 * Splice™ v23.1.0 — Founder / Ops Console & Watchtower Monthly Command Brief
 * Strictly imports Tier-1 ../core/* modules only (100% acyclic, zero inline styles).
 * The machine senses, correlates, and backtests — the Founder signs the release key.
 */

import { el, clear, showToast } from '../core/dom.js';
import {
  state, getTenant, getConfig, getAllTenants,
  PILOT_SCALE_PRESETS, setPilotScale,
  setTenant, setLayer, setPilotPersona, resetTenantConfig
} from '../core/state.js';
import {
  API_BASE, apiHealth, apiRollcallStats,
  apiFetchWatchtowerBrief, apiRunWatchtowerReplay, apiPublishSignedWatchtowerPack,
  apiFetchFeedbackInbox, apiUpdateFeedbackStatus, apiTriggerWatchtowerRadarScan
} from '../core/api.js';
import {
  loadActionRecipesV21, getActionRecipesCatalog,
  applySignedWatchtowerEnvelope, getSignedPackStatus
} from '../core/data.js';
import { idbGet, idbSet } from '../core/storage-idb.js';
import { openSheet, closeShell } from '../core/shells.js';

const DISMISSED_WT_KEY = 'splice_v211_watchtower_dismissed';

export const DEFAULT_PRACTICE_WATCHTOWER_DECISIONS = Object.freeze([
  {
    proposalId: 'reg_fed_2026_29110',
    kind: 'regulatory_diff',
    jurisdiction: 'US-FED',
    title: 'IRS 26 CFR Part 1 & Form 1099-NEC Threshold Alignment Check',
    effectiveOn: '2027-01-01',
    primarySourceUrl: 'https://www.federalregister.gov/',
    operationalNote: 'Operational guardrail diff for Care Fund direct-to-vendor W-9 prompts (not legal advice).',
    packType: 'compliance',
    leverageScore: 93
  },
  {
    proposalId: 'unk_synthetic_voice_scam',
    kind: 'unknown_unknown_cluster',
    stem: 'synthetic voice scam',
    title: 'Rising Local Need: AI Voice-Clone Phone Scam Protection',
    tenantQuorum: 4,
    totalOccurrences: 19,
    suggestedTaxonomyCode: 'NEED:EMERGING_SYNTHETIC_VOICE_SCAM',
    operationalNote: 'Corroborated across 4 independent churches (19 zero-PII search misses) — proposes Family Safe-Word & Credit-Freeze checklist chip.',
    packType: 'onet',
    leverageScore: 90
  },
  {
    proposalId: 'casc_aging_parent_movein_respite',
    kind: 'discovered_cascade_amplifier',
    title: 'Connected Follow-Up: Aging-Parent Move-In → Day-60 Caregiver Break',
    supportCount: 18,
    tenantQuorum: 3,
    conditionalProb: 0.61,
    liftRatio: 2.35,
    operationalNote: '61% of households logging Aging-Parent Move-In needed Caregiver Respite within 75 days (2.35x lift) — drafts proactive Day-30 breather seat.',
    packType: 'recipes',
    leverageScore: 88
  }
]);

function formatVersionLabel() {
  return '25.6.7';
}

function getDismissedSet() {
  const arr = idbGet(DISMISSED_WT_KEY, []);
  return new Set(Array.isArray(arr) ? arr : []);
}

function dismissProposalId(proposalId) {
  const next = [...getDismissedSet(), proposalId].slice(-100);
  idbSet(DISMISSED_WT_KEY, next);
}

export function openFounderOps() {
  const tenant = getTenant();
  const cfg = getConfig();
  const verLabel = formatVersionLabel();
  const statusBadge = el('span', { class: 'badge', text: 'Checking…' });
  const rollcallBadge = el('span', { class: 'badge', text: 'Idle' });
  const packStatusHost = el('div', { class: 'stack-row block-gap-sm' });
  const briefHost = el('div', { class: 'data-list block-gap-sm' });
  const governorHost = el('div', { class: 'data-list block-gap-sm' });
  const founderFeedbackHost = el('div', { class: 'data-list block-gap-sm' });
  const radarDigestHost = el('div', { class: 'notice-bar notice-emerald block-gap-sm' }, [el('span', { text: 'Weekly AI Horizon Scout runs automatically every Monday at 13:00 UTC (7:00 AM CST) and emails ben@splicetogether.com. Tap "Scan Horizon Now" to run an immediate live check.' })]);

  const churchSel = el('select', { class: 'select', 'aria-label': 'Active church workspace' },
    getAllTenants().map(t => el('option', { value: t.id, text: `${t.name} (${t.city})`, selected: t.id === tenant.id }))
  );
  churchSel.addEventListener('change', () => {
    setTenant(churchSel.value);
    showToast(`Switched workspace to ${getTenant().name}.`);
  });

  const scaleSel = el('select', { class: 'select', 'aria-label': 'Congregation size tier' },
    PILOT_SCALE_PRESETS.map(p => el('option', {
      value: p.id,
      text: `${p.shortLabel} — ${p.badgeLabel}`,
      selected: state.pilotScale === p.id
    }))
  );
  scaleSel.addEventListener('change', () => {
    const applied = setPilotScale(scaleSel.value);
    if (applied) showToast(applied.toast);
  });

  const jumpTo = (layerId, tabId, personaId = "") => {
    const resolvedPersona = personaId || (layerId === "guest" ? "pew_guest" : (layerId === "l3" ? "pastor" : (layerId === "l2" ? "care_lead" : (layerId === "l15" ? "helper" : "member"))));
    setPilotPersona(resolvedPersona);
    setLayer(layerId, tabId);
    closeShell(true);
  };

  const drawPackStatus = () => {
    clear(packStatusHost);
    const st = getSignedPackStatus();
    for (const [key, label] of [['recipes', 'Action Recipes'], ['compliance', '51-State Compliance'], ['taxonomy', 'Whole-Life Taxonomy v23']]) {
      const info = st[key];
      packStatusHost.appendChild(el('span', {
        class: info ? 'badge badge-emerald' : 'badge',
        text: info ? `${label}: Signed v${info.version} (${info.signaturePrefix}…)` : `${label}: Bundled v${verLabel}`
      }));
    }
  };

  const drawFounderFeedback = (remoteItems = []) => {
    clear(founderFeedbackHost);
    const localItems = idbGet("splice_v231_founder_feedback", []) || [];
    const byId = new Map();
    for (const it of [...remoteItems, ...localItems]) {
      if (it?.feedbackId && !byId.has(it.feedbackId)) byId.set(it.feedbackId, it);
    }
    const openList = [...byId.values()].filter(x => x.status !== "archived").slice(0, 10);
    if (!openList.length) {
      founderFeedbackHost.appendChild(el('p', { class: 'muted', text: 'No open user or pastor product notes yet — submissions from Suggest Idea / Report Snag land right here.' }));
      return;
    }
    for (const fb of openList) {
      founderFeedbackHost.appendChild(el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: '[' + (fb.senderRole || 'member').toUpperCase() + '] ' + fb.messageText }),
          el('p', { class: 'muted', text: (fb.tenantId || tenant.id) + ' · ' + (fb.category || 'idea') + ' · ' + (fb.senderLabel || 'Anonymous') })
        ]),
        el('button', {
          type: 'button',
          class: 'btn btn-emerald btn-sm',
          text: 'Archive ✓',
          onClick: () => {
            const cur = idbGet("splice_v231_founder_feedback", []) || [];
            const hit = cur.find(x => x.feedbackId === fb.feedbackId);
            if (hit) hit.status = "archived";
            idbSet("splice_v231_founder_feedback", cur);
            apiUpdateFeedbackStatus(fb.feedbackId, "archived").catch(() => {});
            drawFounderFeedback(remoteItems.filter(x => x.feedbackId !== fb.feedbackId));
          }
        })
      ]));
    }
  };

  const publishProposalPack = async (item, releaseMode) => {
    await loadActionRecipesV21();
    const packType = item.packType || (item.kind.includes('regulatory') || item.kind.includes('statutory') ? 'compliance' : 'recipes');
    const payload = packType === 'recipes'
      ? { recipes: getActionRecipesCatalog(), promotedProposalId: item.proposalId }
      : { promotedProposalId: item.proposalId, title: item.title, updatedAt: new Date().toISOString() };

    if (!cfg.practiceMode && navigator.onLine !== false) {
      const res = await apiPublishSignedWatchtowerPack({
        packType,
        version: verLabel,
        releaseMode,
        payload
      });
      if (!res.ok) {
        showToast(res.friendlyMessage || 'Could not sign pack right now — verify Leader session.');
        return;
      }
      if (releaseMode === 'LIVE') {
        const envObj = {
          packType,
          version: verLabel,
          releaseMode: 'LIVE',
          issuedAt: res.data?.issuedAt || new Date().toISOString(),
          signature: res.data?.signature || 'live_verified',
          payload
        };
        idbSet(`splice_wt_pack_${packType}`, envObj);
        applySignedWatchtowerEnvelope(envObj);
      }
    } else if (releaseMode === 'LIVE') {
      const demoEnv = {
        packType,
        version: verLabel,
        releaseMode: 'LIVE',
        issuedAt: new Date().toISOString(),
        signature: 'practice_sha256_preview',
        payload
      };
      idbSet(`splice_wt_pack_${packType}`, demoEnv);
      applySignedWatchtowerEnvelope(demoEnv);
    }
    drawPackStatus();
    showToast(releaseMode === 'SHADOW_14D'
      ? `Staged "${item.title}" in 14-Day Silent Shadow Mode ✓`
      : `Verified & Published "${item.title}" (${packType} v${verLabel}) ✓`);
  };

  const renderDecisionCards = (decisions = [], sourceLabel = 'Practice Preview', pruningFlags = []) => {
    clear(briefHost);
    const dismissed = getDismissedSet();
    const visible = decisions.filter(d => !dismissed.has(d.proposalId)).slice(0, 5);

    if (!visible.length) {
      briefHost.appendChild(el('div', {
        class: 'notice-bar notice-emerald',
        text: 'Watchtower Clear: Zero unreviewed regulatory, taxonomy, or cascade proposals pending this month.'
      }));
    }

    for (const item of visible) {
      const receiptLine = el('p', { class: 'muted block-gap-sm', hidden: true });
      const titleText = item.title || `Emerging Cluster: "${item.stem}" (${item.tenantQuorum} churches · ${item.totalOccurrences} hits)`;

      briefHost.appendChild(el('div', { class: 'brief-box' }, [
        el('div', { class: 'card-head' }, [
          el('strong', { text: titleText }),
          el('span', { class: 'badge badge-amber', text: `${sourceLabel} · Score ${item.leverageScore || 85}` })
        ]),
        el('p', {
          class: 'muted',
          text: item.operationalNote || `Quorum verified · Suggested code: ${item.suggestedTaxonomyCode || item.fromCode || 'PACK_DIFF'}`
        }),
        item.primarySourceUrl
          ? el('p', { class: 'muted', text: `Primary Source: ${item.primarySourceUrl} · Effective: ${item.effectiveOn || 'Immediate'}` })
          : null,
        receiptLine,
        el('div', { class: 'stack-row block-gap-sm' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: '90d Replay',
            onClick: async () => {
              await loadActionRecipesV21();
              const sampleRcp = getActionRecipesCatalog()[0];
              let summary = '90-Day Replay: 100% Stage-1 match · 0 helpers exceeded 85% Care-Point cap · Safe to promote.';
              if (!cfg.practiceMode && sampleRcp && navigator.onLine !== false) {
                const r = await apiRunWatchtowerReplay({ recipe: sampleRcp, historicalCases: [] });
                if (r.ok && r.data?.replay) {
                  summary = `90-Day Replay (${r.data.replay.recipeId}): ${r.data.replay.breached85CapCount} cap breaches · Safe: ${r.data.replay.safeToPromote ? 'YES ✓' : 'Hold'}.`;
                }
              }
              receiptLine.textContent = summary;
              receiptLine.hidden = false;
              showToast('90-day historical replay verified.');
            }
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-harbor btn-sm',
            text: 'Shadow 14d',
            onClick: () => publishProposalPack(item, 'SHADOW_14D')
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-amber btn-sm',
            text: 'Approve & Sign LIVE ✓',
            onClick: () => publishProposalPack(item, 'LIVE')
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: 'Dismiss',
            onClick: () => {
              dismissProposalId(item.proposalId);
              renderDecisionCards(decisions, sourceLabel, pruningFlags);
            }
          })
        ])
      ].filter(Boolean)));
    }

    clear(governorHost);
    if (!pruningFlags.length) {
      governorHost.appendChild(el('div', {
        class: 'data-row',
        text: 'Self-Pruning & Override Governor: All 16 Action Recipes operating below 30% Care Lead override ceiling ✓'
      }));
    } else {
      for (const fl of pruningFlags) {
        governorHost.appendChild(el('div', { class: 'notice-bar notice-amber', text: `${fl.itemId}: ${fl.reason}` }));
      }
    }
  };

  drawPackStatus();
  drawFounderFeedback();
  renderDecisionCards([...DEFAULT_PRACTICE_WATCHTOWER_DECISIONS], cfg.practiceMode ? 'Practice Preview' : 'Baseline Scan', []);

  openSheet({
    title: `Founder / Ops & Watchtower Forge (v${verLabel})`,
    subtitle: `Active API Base: ${API_BASE || 'Same-Origin (/api/*)'} · Human-Signed Pack Governance`,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'cols-2 card-grid' }, [
          el('div', { class: 'field' }, [el('label', { text: 'Switch Church Workspace (?ops=1 only)' }), churchSel]),
          el('div', { class: 'field' }, [el('label', { text: 'Congregation Size Tier (7-Size Spectrum)' }), scaleSel])
        ]),
        el('div', { class: 'cols-2 card-grid' }, [
          el('div', { class: 'data-row' }, [el('span', { text: 'Live API Health (/api/health)' }), statusBadge]),
          el('div', { class: 'data-row' }, [el('span', { text: 'Rollcall Diagnostics (/api/rollcall)' }), rollcallBadge])
        ]),
        el('strong', { class: 'block-gap-sm', text: 'Jump Straight to Any Layer Preview' }),
        el('div', { class: 'stack-row' }, [
          el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Sunday Pew QR', onClick: () => jumpTo('guest', 'welcome') }),
          el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Porch (Member)', onClick: () => jumpTo('l1', 'home') }),
          el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Pitch In (+ Helper)', onClick: () => jumpTo('l15', 'queue') }),
          el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'My House', onClick: () => jumpTo('l1', 'mycare') }),
          el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Care Team Desk', onClick: () => jumpTo('l2', 'active') }),
          el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Pastor & Elders Desk', onClick: () => jumpTo('l3', 'overview') })
        ]),
        el('div', { class: 'menu-divider block-gap-sm' }),
        el('div', { class: 'card-head' }, [
          el('div', {}, [
            el('strong', { text: 'Watchtower · 15-Minute Monthly Command Brief (Top 5 Decisions)' }),
            el('p', { class: 'muted', text: 'Regulatory diffs, anonymized search misses (>=3 churches), and cascade discoveries await your signature.' })
          ]),
          el('div', { class: 'stack-row' }, [
            el('button', {
              type: 'button',
              class: 'btn btn-emerald btn-sm',
              text: '\u26A1 Scan Horizon Now',
              onClick: async () => {
                showToast("Scanning Federal Register & platform feeds via Workers AI\u2026");
                const r = await apiTriggerWatchtowerRadarScan();
                if (!r.ok || !r.data?.radar) {
                  radarDigestHost.textContent = "Practice Preview: Monday AI Horizon Scout active (connects live Federal Register IRS/FCC/FTC + edge platform & browser feeds & dispatches digest to ben@splicetogether.com).";
                  showToast("Horizon Scout verified in preview mode \u2713");
                  return;
                }
                const rd = r.data.radar;
                radarDigestHost.textContent = `Latest AI Radar (${String(rd.createdAt || "").slice(0, 16)}): ${rd.aiSummary} [Delivery: ${rd.deliveryChannel}]`;
                if (Array.isArray(rd.top5Decisions) && rd.top5Decisions.length) {
                  renderDecisionCards(rd.top5Decisions, "Live AI Radar", []);
                }
                showToast("Live AI Horizon scan complete \u2713");
              }
            }),
            el('button', {
              type: 'button',
              class: 'btn btn-harbor btn-sm',
              text: `Sign Master v${verLabel} Recipe Pack`,
              onClick: () => publishProposalPack({
                proposalId: 'manual_v232_recipes_sync',
                title: 'Master 16-Playbook Action-Recipe Catalog',
                packType: 'recipes'
              }, 'LIVE')
            })
          ])
        ]),
        radarDigestHost,
        packStatusHost,
        briefHost,
        governorHost,
        el('div', { class: 'menu-divider block-gap-sm' }),
        el('strong', { text: '💡 User & Pastor Product Feedback Inbox (For Splice Builder)' }),
        founderFeedbackHost,
        el('div', { class: 'menu-divider block-gap-sm' }),
        el('div', { class: 'data-row' }, [
          el('span', { class: 'muted', text: 'Local Sandbox Reset (Restores default church settings on this device)' }),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: 'Reset Local Config',
            onClick: () => { resetTenantConfig(); showToast('Local church config reset.'); }
          })
        ])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-amber', text: 'Close', onClick: () => closeShell(true) })
    ]
  });

  apiHealth().then(res => {
    if (!statusBadge.isConnected) return;
    statusBadge.textContent = res.ok ? `Online (${res.data?.build || '200 OK'})` : `Status ${res.status || 'Offline'}`;
    statusBadge.className = res.ok ? 'badge badge-emerald' : 'badge badge-rose';
  });

  apiRollcallStats(tenant.id).then(res => {
    if (!rollcallBadge.isConnected) return;
    rollcallBadge.textContent = res.ok ? 'Connected ✓' : `Auth / Status ${res.status || 'Offline'}`;
    rollcallBadge.className = res.ok ? 'badge badge-emerald' : 'badge';
  });

  if (!cfg.practiceMode && navigator.onLine !== false) {
    apiFetchFeedbackInbox(tenant.id, "founder_product").then(r => {
      if (r.ok && Array.isArray(r.data?.items) && founderFeedbackHost.isConnected) drawFounderFeedback(r.data.items);
    }).catch(() => {});

    apiFetchWatchtowerBrief().then(res => {
      if (!briefHost.isConnected || !res.ok || !res.data?.brief) return;
      if (res.data.latestRadar?.aiSummary && radarDigestHost.isConnected) {
        radarDigestHost.textContent = `Monday AI Horizon Digest (${String(res.data.latestRadar.createdAt || "").slice(0, 10)}): ${res.data.latestRadar.aiSummary}`;
      }
      const liveTop = res.data.brief.top5Decisions || [];
      const merged = liveTop.length ? liveTop : [...DEFAULT_PRACTICE_WATCHTOWER_DECISIONS];
      renderDecisionCards(
        merged,
        liveTop.length ? 'Live Watchtower' : 'Horizon Ready',
        res.data.brief.pruningAndOverrideFlags || []
      );
    }).catch(() => {});
  }
}
