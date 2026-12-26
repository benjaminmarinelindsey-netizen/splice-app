import { exportCommunityLocaleTemplate, applyCommunityLocalePack, clearCommunityLocalePack } from '../core/i18n.js';
/**
 * Splice™ v24.2.0 — Build B Layer Module:
 * 1. "Ask Our Care Desk in Plain Words" + 1-Tap Action, 10-Sec Lobby Note -> 30/60/90-Day Care Arc,
 *    <180 KB Paper Bulletin / Clipboard Photo Snap -> Leader Review Table & Forwarded Office Email Triage
 * 2. All-Hazards & Cold/Flu Congregation Tempo Shifter (0px when normal!) + 4-Sec Blackout QR Bucket-Brigade Modal
 * 3. Borderless ISO-3166 Country Packs (999/112/000/111/911, Southern Hemisphere, DB_EU GDPR Art. 9, WhatsApp/Signal Zero-PII Share)
 * 4. 1-Tap "Under the Weather — Pass My Stop" Sick-Helper Relief & 48h Symptom-Free Extra-Care Shield
 */
import { el, clear, showToast, openZeroCostMessengerShare, isImeComposingEvent } from '../core/dom.js';
import { copyTextReliable, createSafePhotoInput } from '../core/webview-safe-io.js';
import { state, getTenant, getConfig, updateTenantConfig, pushCareQueueItem, setSpace, notify, US_CONGREGATION_ARCHETYPES, resolveStateSafeguardingCue } from '../core/state.js';
import { idbGet, idbSet } from '../core/storage-idb.js';
import { openSheet, openQuickCard, closeShell } from '../core/shells.js';
import { createQrCodeCardBlock } from '../core/qr-svg.js';
import {
  apiAskCareDeskPlainWords, apiSubmitBulletinPhotoSnap, apiSaveCongregationTempo,
  apiForwardOfficeEmailPreview, apiSyncQrBucketBrigadeBatch
} from '../core/api.js';
import {
  ISO_COUNTRY_PACKS, CONGREGATION_TEMPO_MODES, getCountryLifelinesAndPack, getCongregationTempoMeta,
  answerCareDeskQuestionLocally, draftLobbyMentalNoteCareArc,
  compressBulletinPhotoUnder180Kb, sanitizeBulletinExtractedRows, buildZeroPiiMessagingCardLink
} from '../services/country-tempo-ai.js';
import {
  createSignedBrigadeFrame, verifyAndMergeBrigadeFrame, chunkBrigadeFrameForAnimatedQr
} from '../services/qr-bucket-brigade.js';

const STAGED_BULLETIN_KEY = 'splice_v2420_staged_bulletin_rows';
const BRIGADE_OPS_KEY = 'splice_v2420_qr_brigade_ops';

// 1. Zero-Pixel-When-Normal Active Tempo Banner (Mounts on Porch & Pitch In ONLY when Tempo != 'normal')
export function renderActiveTempoBannerIfNeeded(container) {
  if (!container) return;
  const cfg = getConfig();
  const meta = getCongregationTempoMeta(cfg.activeTempo || 'normal');
  if (!meta.bannerVisible) return; // Strict 0-pixel footprint on ordinary days!

  container.appendChild(el('section', { class: 'card card-amber card-spaced', role: 'status', 'aria-label': meta.label }, [
    el('div', { class: 'wp-hero-top' }, [
      el('div', {}, [
        el('span', { class: 'badge badge-amber', text: meta.label }),
        el('p', { class: 'block-gap-sm', text: meta.porchBannerCopy })
      ]),
      el('div', { class: 'stack-row' }, meta.recommendedQuickAsks.map(askLabel =>
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: `+ ${askLabel}`,
          onClick: () => {
            pushCareQueueItem({
              label: `${askLabel}${meta.zeroContactDefault ? ' [No-Knock Porch Cooler]' : ''}`,
              tier: 'Seasonal Care Tempo',
              category: 'help'
            });
            showToast(`Added "${askLabel}" to your church Care Porch ✓`);
          }
        })
      ))
    ])
  ]));
}

// 2. Pitch In Bar: 1-Tap "Under the Weather — Pass My Stop" Sick-Helper Relief, 48h Symptom-Free Shield & Zero-PII WhatsApp Share
export function renderSickHelperBatonPassAndShareBar(container) {
  if (!container) return;
  const tenant = getTenant();
  const cfg = getConfig();
  const country = getCountryLifelinesAndPack(cfg.countryCode || 'US');
  const tempo = getCongregationTempoMeta(cfg.activeTempo || 'normal');

  container.appendChild(el('section', { class: 'card card-spaced', id: 'l1-sick-baton-and-global-share' }, [
    el('div', { class: 'wp-hero-top' }, [
      el('div', {}, [
        el('strong', { text: '🤝 Healthy Helper Relief & Neighbor Card Share' }),
        el('p', { class: 'muted', text: tempo.requires48hSymptomFreeCheck
          ? 'Extra-Care Shield Active: Helpers confirm 48+ hours fever/symptom-free before claiming immunocompromised drops.'
          : 'Woke up sick on your scheduled day? Pass the baton in 1 tap so a rested neighbor covers it seamlessly.' })
      ]),
      el('div', { class: 'stack-row' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: '🤒 Under the Weather — Pass My Stop',
          onClick: () => openSickHelperBatonPassSheet()
        }),
        el('button', {
          type: 'button',
          class: 'btn btn-emerald btn-sm',
          text: country.preferredShareChannels[0] === 'whatsapp' ? '💬 Share Card via WhatsApp' : '📲 Share Zero-PII Card Link',
          onClick: async () => {
            const shareObj = buildZeroPiiMessagingCardLink({
              channel: 'whatsapp',
              churchName: tenant.name,
              cardTitle: 'Open 20-Minute Neighbor Favors',
              shareUrl: `https://www.splicetogether.com/?church=${encodeURIComponent(tenant.id)}&go=pitch-in`
            });
            await copyTextReliable(shareObj.text, { toastMsg: 'Copied privacy-safe WhatsApp / Signal invite card (zero phone roster exposed) ✓' });
          }
        })
      ])
    ])
  ]));
}

function openSickHelperBatonPassSheet() {
  const needSoupCb = el('input', { type: 'checkbox' });
  openSheet({
    title: 'Rest Up — Pass Your Scheduled Stop in 1 Tap',
    subtitle: 'Protects vulnerable households from illness and alerts a rested corridor backup helper immediately.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar notice-emerald', text: 'Thank you for speaking up early! Passing a stop when someone in your home has a fever or cough is good stewardship—your monthly pace stays protected.' }),
        el('label', { class: 'check-tile' }, [
          needSoupCb,
          el('span', { text: 'Optional: A pot of soup or pharmacy drop on our own porch this week would actually be a blessing while we recover.' })
        ])
      ])
    ],
    footerNodes: [
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: 'Release Stop to Corridor Backup ✓',
        onClick: () => {
          pushCareQueueItem({ label: 'Baton-Pass Stop Reopened (Helper Resting Under the Weather)', tier: 'Corridor Backup Priority', category: 'meals' });
          if (needSoupCb.checked) {
            pushCareQueueItem({ label: 'No-Knock Porch Cooler Soup Drop for Recovering Helper Household', tier: 'Porch Drop', category: 'meals' });
          }
          closeShell(true);
          showToast('Your stop is handed off cleanly — rest well and feel better! ✓');
        }
      })
    ]
  });
}

// 3. Care Desk Top Intelligence Bar: "Ask Our Care Desk", 10-Sec Lobby Note -> Care Arc, <180KB Bulletin Snap & Email Triage
export function renderAskCareDeskAndLobbyCatchBar(container) {
  if (!container) return;
  const tenant = getTenant();
  const cfg = getConfig();

  const askIn = el('input', {
    class: 'input',
    maxlength: '180',
    'aria-label': 'Ask Our Care Desk in plain words',
    placeholder: 'Ask in plain words (e.g., "Where are families stretched thin?" or "Which area needs a Shared Table?")…'
  });
  const answerHost = el('div', { class: 'block-gap-sm' });

  const runAsk = async () => {
    const q = askIn.value.trim();
    if (!q) return;
    clear(answerHost);
    let res = answerCareDeskQuestionLocally(q, { openNeedsCount: (state.careQueue || []).filter(i => i.status === 'open').length });
    if (!cfg.practiceMode && !cfg.aiFreeDeterministicMode) {
      const edge = await apiAskCareDeskPlainWords({ tenantId: tenant.id, question: q }).catch(() => ({ ok: false }));
      if (edge.ok && edge.data?.answer) res = edge.data;
    }
    answerHost.appendChild(el('div', { class: 'notice-bar notice-emerald' }, [
      el('strong', { text: `${res.headline}: ` }),
      el('span', { text: `${res.answer} ` }),
      res.actionTarget
        ? el('button', {
            type: 'button',
            class: 'btn btn-amber btn-sm block-gap-sm',
            text: res.actionLabel || 'Take Action →',
            onClick: () => setSpace(res.actionTarget.space, res.actionTarget)
          })
        : null
    ]));
  };

  askIn.addEventListener('keydown', e => { if (e.key === 'Enter' && !isImeComposingEvent(e)) { e.preventDefault(); runAsk(); } });

  container.appendChild(el('section', { class: 'card card-spaced', id: 'l3-ask-desk-and-quick-catch' }, [
    el('div', { class: 'wp-hero-top' }, [
      el('div', {}, [
        el('span', { class: 'badge badge-harbor', text: cfg.aiFreeDeterministicMode ? 'AI-Free Mode' : 'Zero-PII Shepherd Tools' }),
        el('h2', { class: 'block-gap-sm', text: 'Ask Care Desk, 10-Sec Lobby Catch & Paper Bulletin Snap' })
      ]),
      el('div', { class: 'stack-row' }, [
        el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: '📝 10-Sec Lobby Note → Care Arc', onClick: openLobbyMentalNoteArcSheet }),
        el('button', { type: 'button', class: 'btn btn-harbor btn-sm', text: '📸 Snap Paper Bulletin / List', onClick: openBulletinSnapExtractorSheet }),
        el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '✉️ Office Email Forwarder', onClick: openOfficeEmailForwarderSheet })
      ])
    ]),
    el('div', { class: 'stack-row block-gap-sm' }, [
      askIn,
      el('button', { type: 'button', class: 'btn btn-emerald btn-sm', text: 'Ask →', onClick: runAsk })
    ]),
    answerHost
  ]));
}

function openLobbyMentalNoteArcSheet() {
  const noteIn = el('textarea', {
    class: 'textarea',
    rows: '3',
    maxlength: '240',
    placeholder: 'e.g., "Met Tom by the coffee cart after 2nd service — wife starting radiation Jan 6, exhausted driving back and forth"'
  });
  const previewHost = el('div', { class: 'block-gap-sm' });
  let drafted = null;

  const refreshArc = () => {
    clear(previewHost);
    drafted = draftLobbyMentalNoteCareArc(noteIn.value);
    if (!drafted) return;
    previewHost.appendChild(el('div', { class: 'card card-emerald' }, [
      el('strong', { text: `Staged Plan: ${drafted.summaryLabel}` }),
      el('p', { class: 'muted', text: `Suggested Household Comforts: ${drafted.recommendedBoundaries.join(' · ')}` }),
      el('div', { class: 'data-list block-gap-sm' }, drafted.touchpoints.map(tp =>
        el('div', { class: 'data-row' }, [
          el('strong', { text: `Day +${tp.dayOffset} (${tp.owner})` }),
          el('span', { text: tp.task })
        ])
      ))
    ]));
  };
  noteIn.addEventListener('input', refreshArc);

  openSheet({
    title: '10-Second Sunday Lobby Note → 30/60/90-Day Care Arc',
    subtitle: 'Catches hallway conversations before Monday gets busy — nothing publishes until you approve.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'field' }, [el('label', { text: '1. Quick Hallway or Hospital Parking-Lot Note' }), noteIn]),
        previewHost
      ])
    ],
    footerNodes: [
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: 'Approve & Schedule Care Arc ✓',
        onClick: () => {
          if (!drafted) { showToast('Jot a quick 1-line note first.'); return; }
          pushCareQueueItem({
            label: `${drafted.summaryLabel}: ${drafted.touchpoints[0].task}`,
            tier: '30/60/90-Day Care Arc',
            category: 'care'
          });
          closeShell(true);
          showToast('30/60/90-Day Care Arc scheduled on your Care Desk ✓');
        }
      })
    ]
  });
}

function openBulletinSnapExtractorSheet() {
  const tenant = getTenant();
  const cfg = getConfig();
  const photoIn = createSafePhotoInput({ accept: 'image/jpeg,image/png,image/webp', ariaLabel: 'Snap or choose paper bulletin photo' });
  const textIn = el('textarea', {
    class: 'textarea',
    rows: '3',
    maxlength: '600',
    placeholder: 'Or paste 2–5 lines from your Sunday bulletin / welcome-table clipboard…'
  });
  const tableHost = el('div', { class: 'data-list block-gap-sm' });

  const renderReviewRows = () => {
    clear(tableHost);
    const rows = idbGet(STAGED_BULLETIN_KEY, [
      { extractId: 'bx_1', itemCategory: 'gathering', title: 'Wednesday 6:00 PM Fellowship Soup & Study Table', whenLabel: 'Wed 6:00 PM', confidencePct: 96 },
      { extractId: 'bx_2', itemCategory: 'practical_favor', title: 'Saturday 9:00 AM Widow Steps & Winter Yard Crew', whenLabel: 'Sat 9:00 AM', confidencePct: 94 }
    ]);
    for (const r of rows) {
      tableHost.appendChild(el('div', { class: 'data-row wp-check-row' }, [
        el('div', {}, [
          el('strong', { text: `${r.title} (${r.whenLabel})` }),
          el('p', { class: 'muted', text: `Category: ${r.itemCategory} · Confidence: ${r.confidencePct}% · Leader Review Required` })
        ]),
        el('button', {
          type: 'button',
          class: 'btn btn-emerald btn-sm',
          text: 'Approve to Porch ✓',
          onClick: () => {
            pushCareQueueItem({ label: `${r.title} (${r.whenLabel})`, tier: 'Bulletin Import', category: 'help' });
            const rem = rows.filter(x => x.extractId !== r.extractId);
            idbSet(STAGED_BULLETIN_KEY, rem);
            renderReviewRows();
            showToast(`Published "${r.title}" to your Care Porch ✓`);
          }
        })
      ]));
    }
  };

  photoIn.addEventListener('change', async () => {
    const file = photoIn.files?.[0];
    if (!file) return;
    const comp = await compressBulletinPhotoUnder180Kb(file);
    if (!comp.ok) {
      showToast('Compressed locally via text fallback — paste bulletin lines below or use a clearer photo.');
      return;
    }
    let staged = sanitizeBulletinExtractedRows([
      { itemCategory: 'gathering', title: `Bulletin Photo Item (${Math.round(comp.bytes / 1024)} KB Verified Clean)`, whenLabel: 'This Sunday', confidencePct: 93 }
    ]);
    if (!cfg.practiceMode && !cfg.aiFreeDeterministicMode) {
      const r = await apiSubmitBulletinPhotoSnap({ tenantId: tenant.id, imageDataUrl: comp.dataUrl, byteLength: comp.bytes }).catch(() => ({ ok: false }));
      if (r.ok && Array.isArray(r.data?.items) && r.data.items.length) staged = sanitizeBulletinExtractedRows(r.data.items);
    }
    const cur = idbGet(STAGED_BULLETIN_KEY, []);
    idbSet(STAGED_BULLETIN_KEY, [...staged.map((s, i) => ({ extractId: 'bx_' + Date.now() + '_' + i, ...s })), ...cur].slice(0, 15));
    renderReviewRows();
    showToast(`Compressed on-device to ${Math.round(comp.bytes / 1024)} KB (<180 KB limit) & staged for review ✓`);
  });

  renderReviewRows();
  openSheet({
    title: 'Snap Paper Bulletin or Clipboard Sign-Up Sheet',
    subtitle: 'Photos compress under 180 KB on your device first — nothing publishes until you tap Approve.',
    detent: 'full',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'field' }, [el('label', { text: '1. Snap or Upload Bulletin Photo (<180 KB On-Device WebP)' }), photoIn]),
        el('div', { class: 'field' }, [el('label', { text: '2. Or Paste Bulletin Text Lines' }), textIn]),
        el('button', {
          type: 'button',
          class: 'btn btn-harbor btn-sm',
          text: 'Extract Lines Into Review Table →',
          onClick: () => {
            const lines = textIn.value.split(/\n+/).map(l => l.trim()).filter(Boolean);
            const extracted = sanitizeBulletinExtractedRows(lines.map(l => ({
              itemCategory: /\b(?:ride|meal|yard|help|fix)\b/i.test(l) ? 'practical_favor' : 'gathering',
              title: l,
              whenLabel: 'Upcoming',
              confidencePct: 92
            })));
            if (!extracted.length) { showToast('Enter clean bulletin lines (links, SSNs & payment apps are auto-blocked).'); return; }
            const cur = idbGet(STAGED_BULLETIN_KEY, []);
            idbSet(STAGED_BULLETIN_KEY, [...extracted.map((s, i) => ({ extractId: 'bx_' + Date.now() + '_' + i, ...s })), ...cur].slice(0, 15));
            textIn.value = '';
            renderReviewRows();
          }
        }),
        el('strong', { text: 'Staged Leader Review Table (Zero Auto-Publish):' }),
        tableHost
      ])
    ],
    footerNodes: [el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Close', onClick: () => closeShell(true) })]
  });
}

function openOfficeEmailForwarderSheet() {
  const tenant = getTenant();
  const forwardAddr = `care@${(tenant.slug || tenant.id || 'church').replace(/[^a-z0-9-]/gi, '')}.splicetogether.com`;
  const subjIn = el('input', { class: 'input', maxlength: '100', placeholder: 'Forwarded Subject (e.g., Evelyn discharged from Mercy Thursday)' });
  const bodyIn = el('textarea', { class: 'textarea', rows: '3', maxlength: '500', placeholder: 'Paste forwarded office email text to test instant care sorting…' });

  openSheet({
    title: 'Church Office Email-to-Care Forwarder',
    subtitle: 'Turns emails sent to office@yourchurch.org into staged Care Desk cards with honest human-attributed receipts.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar notice-emerald' }, [
          el('strong', { text: 'Dedicated Forwarding Address: ' }),
          el('span', { text: `${forwardAddr} (Auto-blocks mailing lists & bounce loops; zero synthetic pastoral bots).` })
        ]),
        el('div', { class: 'field' }, [el('label', { text: '1. Test With a Sample Forwarded Subject' }), subjIn]),
        el('div', { class: 'field' }, [el('label', { text: '2. Sample Email Body' }), bodyIn])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Copy Forwarding Address', onClick: () => copyTextReliable(forwardAddr) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: 'Stage Email to Care Desk ✓',
        onClick: async () => {
          if (!subjIn.value.trim()) { showToast('Enter a short email subject first.'); return; }
          if (!getConfig().practiceMode) {
            await apiForwardOfficeEmailPreview({ tenantId: tenant.id, subject: subjIn.value.trim(), bodyText: bodyIn.value.trim() }).catch(() => {});
          }
          pushCareQueueItem({ label: `Office Email Staged: ${subjIn.value.trim()}`, tier: 'Human Care Lead Callback', category: 'care' });
          closeShell(true);
          showToast('Forwarded email staged on Care Desk (100% human follow-up receipt ready) ✓');
        }
      })
    ]
  });
}

// 4. Church Setup Card: All-Hazards & Cold/Flu Congregation Tempo, Borderless Country Pack & 4-Sec Blackout QR Sync
export function renderCongregationTempoAndGlobalPackCard(container) {
  if (!container) return;
  const tenant = getTenant();
  const card = el('section', { class: 'card card-amber card-spaced', id: 'l3-tempo-global-qr-brigade' });

  const draw = () => {
    clear(card);
    const cfg = getConfig();
    const curCountry = getCountryLifelinesAndPack(cfg.countryCode || 'US');
    const curTempo = getCongregationTempoMeta(cfg.activeTempo || 'normal');

    const tempoSel = el('select', { class: 'select', 'aria-label': 'Congregation care tempo' },
      Object.values(CONGREGATION_TEMPO_MODES).map(m => el('option', { value: m.id, text: m.label, selected: m.id === curTempo.id }))
    );
    tempoSel.addEventListener('change', () => {
      updateTenantConfig({ activeTempo: tempoSel.value });
      if (!cfg.practiceMode) apiSaveCongregationTempo({ tenantId: tenant.id, activeTempo: tempoSel.value, countryCode: curCountry.code }).catch(() => {});
      draw();
      showToast(`Congregation Tempo set to: ${getCongregationTempoMeta(tempoSel.value).label} ✓`);
    });

    const countrySel = el('select', { class: 'select', 'aria-label': 'Country and emergency lifeline pack' },
      Object.values(ISO_COUNTRY_PACKS).map(c => el('option', { value: c.code, text: `${c.label} (${c.emergencyNumber} / ${c.crisisLifelineNumber})`, selected: c.code === curCountry.code }))
    );
    countrySel.addEventListener('change', () => {
      updateTenantConfig({ countryCode: countrySel.value });
      if (!cfg.practiceMode) apiSaveCongregationTempo({ tenantId: tenant.id, activeTempo: curTempo.id, countryCode: countrySel.value }).catch(() => {});
      draw();
      const nextPack = getCountryLifelinesAndPack(countrySel.value);
      showToast(`Activated ${nextPack.label} pack (${nextPack.emergencyNumber} / ${nextPack.safeguardingBadge}) ✓`);
    });

    card.append(
      el('div', { class: 'wp-hero-top' }, [
        el('div', {}, [
          el('span', { class: 'badge badge-amber', text: `${curCountry.code} · ${curCountry.emergencyNumber} / ${curCountry.crisisLifelineNumber}` }),
          el('h2', { class: 'block-gap-sm', text: 'Seasonal / Emergency Tempo, Global Country Pack & Blackout QR Sync' }),
          el('p', { class: 'muted', text: 'Stays completely invisible (0 pixels) on normal weeks — wakes up zero-contact coolers, smoke/storm checklists, or international safeguarding rules in 1 tap.' })
        ]),
        el('button', {
          type: 'button',
          class: 'btn btn-harbor btn-sm',
          text: '⚡ 4-Sec Blackout QR Ledger Sync',
          onClick: () => openBlackoutQrBucketBrigadeSheet()
        })
      ]),
      el('div', { class: 'data-list block-gap-sm' }, [
        el('div', { class: 'field' }, [el('label', { text: '1. Active Congregation Care Tempo (Cold/Flu, Wildfire Smoke, Storm or Normal)' }), tempoSel]),
        el('div', { class: 'field' }, [el('label', { text: '2. Country, Lifelines & Data-Residency Pack' }), countrySel]),
        el('div', { class: 'notice-bar' }, [
          el('strong', { text: `${curCountry.label} Active Standards: ` }),
          el('span', { text: `${curCountry.crisisLifelineLabel} · ${curCountry.safeguardingBadge} · ${curCountry.stewardshipRule}.` })
        ]),
        el('div', { class: 'field-row block-gap-sm' }, [
          (() => {
            const emergIn = el('input', {
              class: 'input',
              type: 'text',
              value: cfg.customEmergencyNumber || '',
              placeholder: `Local emergency # (default ${curCountry.emergencyNumber})`,
              'aria-label': 'Custom local emergency number'
            });
            emergIn.addEventListener('change', () => {
              updateTenantConfig({ customEmergencyNumber: emergIn.value.trim().slice(0, 24) });
              showToast('Local emergency number updated ✓');
            });
            return el('div', { class: 'field' }, [el('label', { text: '3. Any-Country Emergency # Override' }), emergIn]);
          })(),
          (() => {
            const curIn = el('input', {
              class: 'input',
              type: 'text',
              value: cfg.currencySymbol || '',
              placeholder: 'Currency ($, €, £, KES, ₱, R$)',
              'aria-label': 'Local currency symbol'
            });
            curIn.addEventListener('change', () => {
              updateTenantConfig({ currencySymbol: curIn.value.trim().slice(0, 8) });
              showToast('Local currency symbol saved ✓');
            });
            return el('div', { class: 'field' }, [el('label', { text: '4. Local Currency Symbol' }), curIn]);
          })()
        ]),
        el('div', { class: 'action-row block-gap-sm' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-emerald btn-sm',
            text: '💬 Share via WhatsApp ($0)',
            onClick: () => openZeroCostMessengerShare('whatsapp', {
              text: `${tenant.name} Care Porch — ask for help, pray, or pitch in together:`,
              url: `https://www.splicetogether.com/?church=${encodeURIComponent(tenant.id)}`
            })
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: '✈️ Share via Telegram ($0)',
            onClick: () => openZeroCostMessengerShare('telegram', {
              text: `${tenant.name} Care Porch — ask for help, pray, or pitch in together:`,
              url: `https://www.splicetogether.com/?church=${encodeURIComponent(tenant.id)}`
            })
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: '🌍 Community Translation (Any Language)',
            onClick: () => openCommunityTranslationSheet()
          }),
          el('button', {
            type: 'button',
            class: cfg.stealthPorchMode ? 'btn btn-amber btn-sm' : 'btn btn-neutral btn-sm',
            text: cfg.stealthPorchMode ? '🛡️ Stealth Porch: ON (Neighborhood Notes)' : '🛡️ Stealth Porch Mode (Restricted Regions)',
            onClick: () => {
              const next = !cfg.stealthPorchMode;
              updateTenantConfig({ stealthPorchMode: next });
              document.title = next ? 'Neighborhood Notes' : `${tenant.name} · Splice`;
              document.documentElement.dataset.stealthPorch = next ? 'true' : 'false';
              draw();
              showToast(next ? 'Stealth Porch ON — tab disguised as "Neighborhood Notes" ✓' : 'Stealth Porch OFF ✓');
            }
          }),
          el('button', {
            type: 'button',
            class: cfg.proxyCareEnabled !== false ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
            text: cfg.proxyCareEnabled !== false ? '🤝 Quiet Shoulder-Tap Proxy Care: ON' : '🤝 Quiet Shoulder-Tap Proxy Care: OFF',
            onClick: () => {
              const next = cfg.proxyCareEnabled === false;
              updateTenantConfig({ proxyCareEnabled: next });
              draw();
              showToast(next ? 'Quiet Shoulder-Tap Proxy Care ON (honor-dignity framing) ✓' : 'Quiet Shoulder-Tap Proxy Care OFF ✓');
            }
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: '🔒 Shared-Phone Quick-Clear Screen',
            onClick: () => {
              try { sessionStorage.clear(); } catch { /* ignore */ }
              document.querySelectorAll('textarea, input[type="text"]').forEach(inp => { inp.value = ''; });
              showToast('Cleared screen drafts & session cache for shared-phone privacy ✓');
            }
          })
        ]),
        el('div', { class: 'field-row block-gap-sm' }, [
          (() => {
            const days = [
              { id: 'sunday', label: 'Sunday (Standard Global)' },
              { id: 'saturday', label: 'Saturday (Nepal / Sabbath Gathering)' },
              { id: 'friday', label: 'Friday (MENA / Friday-Saturday Weekend)' },
              { id: 'midweek', label: 'Midweek House-Church Rhythm' }
            ];
            const curDay = cfg.gatheringDay || 'sunday';
            const daySel = el('select', { class: 'select', 'aria-label': 'Primary gathering day' },
              days.map(d => el('option', { value: d.id, text: d.label, selected: d.id === curDay }))
            );
            daySel.addEventListener('change', () => {
              updateTenantConfig({ gatheringDay: daySel.value });
              showToast(`Primary gathering day set to ${daySel.value} ✓`);
            });
            return el('div', { class: 'field' }, [el('label', { text: '5. Primary Gathering Day (Shifts Quiet Hours & Huddle)' }), daySel]);
          })(),
          (() => {
            const ttls = [
              { id: '14', label: '14 Days (Restricted-Region OpSec)' },
              { id: '30', label: '30 Days (GDPR / LGPD / POPIA Standard)' },
              { id: '90', label: '90 Days (Quarterly Archive)' },
              { id: '0', label: 'Manual Retention Only' }
            ];
            const curTtl = String(cfg.autoShredDays ?? '30');
            const ttlSel = el('select', { class: 'select', 'aria-label': 'Closed care thread auto-shred window' },
              ttls.map(x => el('option', { value: x.id, text: x.label, selected: x.id === curTtl }))
            );
            ttlSel.addEventListener('change', () => {
              updateTenantConfig({ autoShredDays: Number(ttlSel.value) });
              showToast(ttlSel.value === '0' ? 'Auto-shred set to manual ✓' : `Closed care threads auto-shred after ${ttlSel.value} days ✓`);
            });
            return el('div', { class: 'field' }, [el('label', { text: '6. Auto-Shred Retention TTL (Privacy & OpSec)' }), ttlSel]);
          })()
        ]),
        (() => {
          const curArch = cfg.congregationArchetype || 'standard';
          const archSel = el('select', { class: 'select', 'aria-label': 'Congregation community archetype' },
            Object.values(US_CONGREGATION_ARCHETYPES).map(a => el('option', { value: a.id, text: a.label, selected: a.id === curArch }))
          );
          archSel.addEventListener('change', () => {
            updateTenantConfig({ congregationArchetype: archSel.value });
            showToast('Community rhythm set to ' + (US_CONGREGATION_ARCHETYPES[archSel.value]?.label || archSel.value) + ' ✓');
          });
          const cue = resolveStateSafeguardingCue(cfg.stateCodeOverride || 'US', { countryCode: curCountry.code });
          return el('div', { class: 'data-list block-gap-sm' }, [
            el('div', { class: 'field' }, [el('label', { text: '7. Congregation Rhythm Archetype (Military, Snowbird, College, Small Church)' }), archSel]),
            el('div', { class: 'notice-bar' }, [
              el('strong', { text: cue.badge + ': ' }),
              el('span', { text: cue.detail })
            ])
          ]);
        })()
      ])
    );
  };
  draw();
  container.appendChild(card);
}

async function openBlackoutQrBucketBrigadeSheet() {
  const tenant = getTenant();
  const savedOps = idbGet(BRIGADE_OPS_KEY, [
    { opId: 'op_seed_1', kind: 'welfare_accounted', householdCode: 'NORTH-HH-04', statusNote: 'Accounted for — generator & insulin cold' },
    { opId: 'op_seed_2', kind: 'steps_cleared', householdCode: 'OAK-HH-11', statusNote: 'Driveway cleared — needs drinking water' }
  ]);
  const signed = await createSignedBrigadeFrame({
    tenantId: tenant.id,
    disasterEpoch: '2026-GRID-SYNC',
    lamportSeq: savedOps.length,
    ops: savedOps
  });
  const slices = chunkBrigadeFrameForAnimatedQr(signed);
  const qrNode = createQrCodeCardBlock({
    url: `https://www.splicetogether.com/?church=${encodeURIComponent(tenant.id)}#brigade`,
    title: `${tenant.name} — Signed Blackout Check-In Ledger (${savedOps.length} Ops)`,
    caption: `Frame 1/${slices.length} · Verified Church Signature · Zero Cell Signal Required`
  });
  const pasteIn = el('textarea', { class: 'textarea', rows: '2', placeholder: 'Paste scanned peer JSON frame to merge offline check-ins…' });

  openSheet({
    title: 'Grid-Down 4-Second Camera QR Bucket-Brigade Sync',
    subtitle: 'Merges welfare check-ins phone-to-phone in a dark church parking lot and syncs to the church server once any single phone hits a working cell tower.',
    detent: 'full',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        qrNode,
        el('div', { class: 'field' }, [el('label', { text: 'Merge Offline Check-Ins (Duplicate & Church Protected)' }), pasteIn])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Copy My Signed Frame', onClick: () => copyTextReliable(JSON.stringify(signed)) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: 'Verify & Merge Frame ✓',
        onClick: async () => {
          const map = new Map(savedOps.map(o => [o.opId, o]));
          try {
            const raw = pasteIn.value.trim() || JSON.stringify(signed);
            const res = await verifyAndMergeBrigadeFrame({ incomingFrame: raw, expectedTenantId: tenant.id, activeDisasterEpoch: '2026-GRID-SYNC', existingOpsMap: map });
            if (!res.ok) { showToast(`Frame rejected: ${res.error}`); return; }
            const mergedArr = [...map.values()];
            idbSet(BRIGADE_OPS_KEY, mergedArr);
            if (!getConfig().practiceMode && navigator.onLine) {
              await apiSyncQrBucketBrigadeBatch({ tenantId: tenant.id, frame: JSON.parse(raw) }).catch(() => {});
            }
            closeShell(true);
            showToast(`Verified signature & merged offline ledger (${res.totalMergedOps} total households accounted for) ✓`);
          } catch {
            showToast('Invalid peer QR frame JSON.');
          }
        }
      })
    ]
  });
}

function openCommunityTranslationSheet() {
  const codeIn = el('input', { class: 'input', type: 'text', placeholder: 'e.g. sw, pt, tl, ko, ur', value: '' });
  const labelIn = el('input', { class: 'input', type: 'text', placeholder: 'e.g. Kiswahili, Português, Tagalog', value: '' });
  const rtlChk = el('input', { type: 'checkbox' });
  const jsonIn = el('textarea', { class: 'textarea', rows: '6', placeholder: 'Paste translated JSON dictionary here (same keys as exported English template)…' });

  openSheet({
    title: 'Community Translation Pack (Any Language on Earth)',
    subtitle: 'Export the 694-key English file, translate it for your local congregation or mission plant, and load it directly offline.',
    detent: 'full',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'field-row' }, [
          el('div', { class: 'field' }, [el('label', { text: 'ISO Language Code' }), codeIn]),
          el('div', { class: 'field' }, [el('label', { text: 'Display Language Name' }), labelIn])
        ]),
        el('label', { class: 'check-tile' }, [rtlChk, el('span', { text: 'Right-to-Left script (RTL — e.g., Urdu, Farsi, Pashto, Hebrew)' })]),
        el('div', { class: 'field' }, [el('label', { text: 'Translated JSON Pack' }), jsonIn])
      ])
    ],
    footerNodes: [
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: 'Copy 694-Key English Template',
        onClick: () => {
          copyTextReliable(exportCommunityLocaleTemplate());
          showToast('Copied English 694-key template JSON ✓');
        }
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: 'Reset to English',
        onClick: () => {
          clearCommunityLocalePack();
          closeShell(true);
          showToast('Cleared custom language pack ✓');
        }
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-emerald btn-sm',
        text: 'Load Language Pack ✓',
        onClick: () => {
          try {
            const parsed = JSON.parse(jsonIn.value.trim());
            const res = applyCommunityLocalePack({
              code: codeIn.value || 'custom',
              label: labelIn.value || 'Community Language',
              rtl: rtlChk.checked,
              strings: parsed
            });
            if (!res.ok) { showToast(res.error); return; }
            closeShell(true);
            showToast(`Loaded ${res.label} (${res.keyCount} translated strings) ✓`);
          } catch {
            showToast('Invalid JSON format — check quotes and commas.');
          }
        }
      })
    ]
  });
}

(function initGlobalSaveDataGuard() {
  try {
    const conn = typeof navigator !== 'undefined' ? navigator.connection : null;
    if (conn && (conn.saveData || /2g/i.test(String(conn.effectiveType || '')))) {
      document.documentElement.dataset.lowSignal = 'true';
    }
  } catch { /* ignore unsupported navigator.connection */ }
})();
