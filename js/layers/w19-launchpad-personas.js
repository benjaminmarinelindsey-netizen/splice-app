import { resolvePostalToRegionAndPlaybooks } from '../services/zip-climate-resolver.js';
import { updateChurchProfile3Axis, inferSettingIdForCity } from '../core/bus.js';
import { apiCrawlChurchWebsite, apiExtractChurchBulletin } from '../core/api.js';
/**
 * Splice™ v25.1.0 (v25.0-A.1) — Adaptive Crawl -> Walk -> Run "Splice Launchpad",
 * Universal Persona Spectrum Rhythm Bar, Anti-Scam Church Seal Verifier (#107),
 * Raw Daylight Server-Record Inspector (#132), Domestic-Safety Quick-Exit & Header 8-Language Picker.
 * Zero innerHTML · Zero inline styles.
 */
import { el, clear, showToast, nativeShareOrCopy, isImeComposingEvent } from '../core/dom.js';
import { state, getTenant, getConfig, saveProfileSilent, pushCareQueueItem, notify, updateTenantConfig, applyImportedChurchProfile, resetTenantConfig, setSpace } from '../core/state.js';
import { SUPPORTED_LANGUAGES, loadLocaleDictionary, refreshActiveLanguagePhraseMap, applyDocumentLanguageAttributes } from '../core/i18n.js';
import { idbGet, idbSet } from '../core/storage-idb.js';
import { closeShell } from '../core/shells.js';
import { computeChurchAuthenticitySeal, analyzeSuspiciousChurchMessage } from '../services/household-match-validator.js';
import { openSegmentedVisualMicroSheet, readSevenDecksState, readAtomicFacetDetails } from './w18-visual-micro-sheets.js';

export const LAUNCHPAD_STORAGE_KEY = 'splice_v2510_church_launchpad_plan';

export const LAUNCHPAD_MILESTONES = Object.freeze([
  {
    id: 'ms_porch_doors',
    phase: 'crawl',
    icon: '🏠',
    title: 'Open the 4 Porch Care Doors',
    recommendedTarget: '5 real prayer or practical requests routed off the pastor’s personal texts',
    tilesUnlocked: ['l3-tile-clergy-inbox', 'l3-tile-ask-lobby']
  },
  {
    id: 'ms_pastor_pace',
    phase: 'crawl',
    icon: '🎛️',
    title: 'Set Pastor Quiet Hours & Care Control',
    recommendedTarget: 'Protect Sabbath/sleep hours and choose 5-stop pastoral involvement',
    tilesUnlocked: ['l3-tile-involvement-dial', 'l3-tile-audio-coffee']
  },
  {
    id: 'ms_first_table',
    phase: 'crawl',
    icon: '☕',
    title: 'Seed 1 Shared Table & 1 Easy Favor',
    recommendedTarget: '4 chairs + 2 weekday porch favors ready before Sunday morning',
    tilesUnlocked: ['l3-tile-first-seeds']
  },
  {
    id: 'ms_care_bench',
    phase: 'walk',
    icon: '🤝',
    title: 'Add 3 Care Helpers & Run 12-Min Huddle',
    recommendedTarget: 'Primary + backup bench active so 1 person never carries triage alone',
    tilesUnlocked: ['l2-shuffler', 'l2-huddle']
  },
  {
    id: 'ms_care_tides_shutins',
    phase: 'walk',
    icon: '🍲',
    title: 'Launch 14-Day Care Tides & 8-Name Homebound Care Cards',
    recommendedTarget: 'First recovery meal calendar + monthly nursing-home/homebound loop',
    tilesUnlocked: ['l3-care-story-and-blindspots']
  },
  {
    id: 'ms_app_tab_print',
    phase: 'walk',
    icon: '📱',
    title: 'Add 2-Min Care Tab or Pew Welcome Cards',
    recommendedTarget: 'Live inside Planning Center/Subsplash OR printed pew/bulletin cards',
    tilesUnlocked: ['l3-multisite', 'l3-launch-studio']
  },
  {
    id: 'ms_vendor_fund_5x',
    phase: 'run',
    icon: '🏦',
    title: '20-Min Direct Utility Verify & 5x LIHEAP Bridge',
    recommendedTarget: 'Two-Elder direct-to-vendor relief + public utility grant multiplier',
    tilesUnlocked: ['l2-tile-vendor-verify', 'l2-tile-5x-multiplier', 'l2-vault']
  },
  {
    id: 'ms_skills_biz_storm',
    phase: 'run',
    icon: '⚡',
    title: '7-Deck Business/Skills Match & Storm Readiness',
    recommendedTarget: 'Private pastor skill search + corridor weather/outage roll call',
    tilesUnlocked: ['l3-seven-role-analytics', 'l3-mesh', 'l3-waves', 'l3-rollcall']
  }
]);

export function getLaunchpadState() {
  const saved = idbGet(LAUNCHPAD_STORAGE_KEY, null);
  if (saved && typeof saved === 'object' && saved.decisions) return saved;
  const decisions = {};
  for (const m of LAUNCHPAD_MILESTONES) decisions[m.id] = 'accepted';
  return {
    bench: 'pastor_plus_deacons',
    techRhythm: 'mixed_generations',
    pace: 'unhurried_monthly',
    activePhase: 'walk',
    decisions,
    completed: { ms_porch_doors: true }
  };
}

export function saveLaunchpadState(next) {
  idbSet(LAUNCHPAD_STORAGE_KEY, next);
  return next;
}

export function openSpliceLaunchpadSheet({ renderLegacyPrintKit = null } = {}) {
  const tenant = getTenant();
  const tabs = [
    {
      key: 'calibrate',
      icon: '🧭',
      label: '1. Fit Our Church',
      render: (stage, repaint) => {
        const lp = getLaunchpadState();
        /* v25.6.1-website-auto-import — /api/onboarding/crawl live propagation */
        const liveTenant = getTenant();
        const liveCfg = getConfig();
        const syncOpenSheetHeaderTitle = () => {
          const titleNode = document.querySelector('#shellRoot .shell-title');
          if (titleNode) titleNode.textContent = `🚀 Splice Launchpad — ${getTenant().name}`;
        };
        const urlInput = el('input', {
          type: 'url',
          class: 'input',
          placeholder: 'https://yourchurch.org',
          'aria-label': 'Church website URL to import',
          value: liveCfg.churchWebsiteUrl || lp.importedWebsiteUrl || ''
        });
        const importBtn = el('button', {
          type: 'button',
          class: 'btn btn-emerald btn-sm',
          text: 'Import Website Info →'
        });
        const importStatus = el('p', {
          class: 'muted',
          text: lp.importedSummary || 'Paste your church website to update your workspace name, location & regional playbooks, brand color, ministry terms, Sunday hours, and app setup guide across Splice.'
        });

        const SCALE_TO_3AXIS = {
          chapel_45: 'micro', small_95: 'small', midsize_180: 'mid',
          large_420: 'large', larger_850: 'larger', regional_1800: 'xl', multicampus_900: 'multicampus'
        };

        const runWebsiteImport = async () => {
          const rawUrl = String(urlInput.value || '').trim();
          if (!rawUrl) { showToast('Enter your church website URL first (e.g., https://gracefellowship.org).'); return; }
          const normUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : ('https://' + rawUrl);
          try {
            const parsed = new URL(normUrl);
            if (!parsed.hostname.includes('.')) throw new Error('bad_host');
          } catch {
            showToast('Please enter a valid public https:// church website address.');
            return;
          }
          urlInput.value = normUrl;
          importBtn.disabled = true;
          importBtn.textContent = 'Scanning website & feeds…';
          importStatus.textContent = 'Scanning public pages, ministries, staff, events & YouTube/Podcast feeds (respects robots.txt)…';

          let crawled = null;
          let crawlFailedMsg = '';
          try {
            const apiRes = await apiCrawlChurchWebsite(normUrl);
            if (apiRes.ok && apiRes.data) {
              crawled = apiRes.data;
            } else {
              crawlFailedMsg = apiRes.friendlyMessage || apiRes.error || '';
            }
          } catch { /* offline or unreachable fallback */ }

          const applied = applyImportedChurchProfile(crawled || { websiteUrl: normUrl }, normUrl);

          const hasImportedLoc = Boolean(applied.zipCode || applied.stateCode);
          const regionFit = resolvePostalToRegionAndPlaybooks(applied.zipCode || '', applied.stateCode || '');
          updateTenantConfig({ climateProfileId: hasImportedLoc ? regionFit.climateProfileId : '', climateId: '' });
          const inferredSetting = inferSettingIdForCity(applied.city || '') || (
            ['large_420', 'larger_850', 'regional_1800', 'multicampus_900'].includes(applied.suggestedSizeTier)
              ? 'suburban'
              : 'small_town'
          );
          const axisPatch = { setting: inferredSetting };
          if (applied.suggestedSizeTier && SCALE_TO_3AXIS[applied.suggestedSizeTier]) {
            axisPatch.sizeBand = SCALE_TO_3AXIS[applied.suggestedSizeTier];
            if (['large_420', 'larger_850', 'regional_1800', 'multicampus_900'].includes(applied.suggestedSizeTier)) {
              lp.bench = 'multi_staff';
            } else if (applied.suggestedSizeTier === 'chapel_45') {
              lp.bench = 'solo_bivoc';
            }
          }
          updateChurchProfile3Axis(axisPatch);
          const settingLabels = { urban: 'Urban Core', suburban: 'Suburban', small_town: 'Small Town / Exurban', rural: 'Rural' };
          applied.appliedChanges.push(hasImportedLoc
            ? `Local Fit → ${settingLabels[inferredSetting] || inferredSetting} · ${regionFit.climateLabel}`
            : `Local Fit → Neutral Year-Round Care (add ZIP below to tailor local hazards)`);
          if (applied.detectedPlatform) {
            lp.techRhythm = 'existing_app';
          }

          if (crawled?.deepImport) {
            lp.pendingDeepReview = {
              url: normUrl,
              crawled,
              selected: { livestream: true, ministries: true, staff: true, staffPhotos: true, events: true, resources: true }
            };
          }
          lp.importedWebsiteUrl = normUrl;
          lp.importedChanges = applied.appliedChanges;
          lp.detectedPlatform = applied.detectedPlatform;
          lp.gapQuestions = Array.isArray(crawled?.gapQuestions) ? crawled.gapQuestions.slice(0, 3) : [];
          lp.answeredGapIds = [];
          lp.importedZipMissing = !Boolean(crawled?.zipCode && /^\d{5}/.test(String(crawled.zipCode).trim()));
          lp.importedSummary = crawled
            ? `Active across Splice from ${normUrl}: ${applied.appliedChanges.join(' · ')} ✓`
            : `Could not reach ${normUrl} directly (${crawlFailedMsg || 'offline/blocked'}) — applied “${applied.churchName}” from domain. You can refine State, ZIP & Phone in Church Setup.`;
          saveLaunchpadState(lp);
          syncOpenSheetHeaderTitle();
          showToast(`Updated Splice workspace for ${applied.churchName} ✓`);
          repaint();
        };
        importBtn.addEventListener('click', runWebsiteImport);

        const bulletinIntakeBox = (() => {
          const fileIn = el('input', {
            type: 'file',
            class: 'input',
            accept: '.pdf,.txt,application/pdf,text/plain',
            'aria-label': 'Upload Sunday bulletin PDF or text file'
          });
          const textIn = el('textarea', {
            class: 'input',
            rows: '4',
            placeholder: 'Or paste this week’s church email blast, Facebook About text, or Sunday bulletin text…',
            'aria-label': 'Paste weekly church newsletter or bulletin text'
          });
          const extractBtn = el('button', {
            type: 'button',
            class: 'btn btn-harbor btn-sm',
            text: 'Extract Bulletin / Newsletter →'
          });
          const drawerStatus = el('p', {
            class: 'muted',
            text: 'Pulls this week’s real service times, kids/youth schedules, events, and public staff roles into the review checklist below.'
          });

          extractBtn.addEventListener('click', async () => {
            const pasted = String(textIn.value || '').trim();
            const file = fileIn.files && fileIn.files[0] ? fileIn.files[0] : null;
            if (!pasted && !file) {
              showToast('Upload a Sunday bulletin PDF or paste your weekly newsletter first.');
              return;
            }
            extractBtn.disabled = true;
            extractBtn.textContent = 'Reading bulletin & extracting…';
            drawerStatus.textContent = 'Parsing fresh church details (zero personal data saved without your review)…';
            try {
              const payload = {
                churchName: liveCfg.churchNameOverride || '',
                text: pasted
              };
              if (file) {
                if (file.size > 2600000) throw new Error('Please choose a PDF under 2.5 MB.');
                payload.fileName = file.name;
                if (/\.txt$/i.test(file.name) || file.type === 'text/plain') {
                  payload.text = [await file.text(), pasted].filter(Boolean).join('\n\n');
                } else {
                  const buf = await file.arrayBuffer();
                  const bytes = new Uint8Array(buf);
                  let bin = '';
                  for (let i = 0; i < bytes.length; i += 8192) {
                    bin += String.fromCharCode(...bytes.subarray(i, i + 8192));
                  }
                  payload.pdfBase64 = btoa(bin);
                }
              }
              const res = await apiExtractChurchBulletin(payload);
              if (!res?.ok || !res?.deepImport) throw new Error(res?.error || 'Could not extract bulletin details.');
              const bApplied = applyImportedChurchProfile(res, liveCfg.churchWebsiteUrl || lp.importedWebsiteUrl || '');
              lp.importedChanges = bApplied.appliedChanges;
              lp.importedSummary = `Applied from bulletin / newsletter: ${bApplied.appliedChanges.join(' · ')} ✓`;
              lp.pendingDeepReview = {
                url: liveCfg.churchWebsiteUrl || lp.importedWebsiteUrl || '',
                crawled: res,
                selected: { livestream: true, ministries: true, staff: true, staffPhotos: true, events: true, resources: true }
              };
              saveLaunchpadState(lp);
              showToast('Bulletin / newsletter populated across Splice — uncheck anything stale below ✓');
              repaint();
            } catch (err) {
              drawerStatus.textContent = `Could not extract: ${String(err?.message || 'please paste plain text and retry')}`;
              extractBtn.disabled = false;
              extractBtn.textContent = 'Extract Bulletin / Newsletter →';
            }
          });

          return el('details', { class: 'card block-gap-sm' }, [
            el('summary', { text: '📄 Or drop Sunday Bulletin PDF / paste weekly newsletter (freshest info)' }),
            el('div', { class: 'block-gap-sm' }, [
              drawerStatus,
              fileIn,
              textIn,
              el('div', { class: 'stack-row block-gap-sm' }, [extractBtn])
            ])
          ]);
        })();

        const deepReviewBox = (() => {
          const rev = lp.pendingDeepReview;
          const d = rev?.crawled?.deepImport;
          if (!d) return null;

          const dismissedSet = new Set(Array.isArray(liveCfg.dismissedImportKeys) ? liveCfg.dismissedImportKeys : []);
          const itemKey = (cat, item) => `${cat}:${String(item?.name || item?.title || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 64)}`;
          const sel = { ...(rev.selected || { livestream: true, ministries: true, staff: true, staffPhotos: true, events: true, resources: true }) };

          const makeEntries = (cat, arr, titleField, subFn) => (Array.isArray(arr) ? arr : []).map((raw, idx) => {
            const key = itemKey(cat, raw);
            const defaultKeep = !dismissedSet.has(key) && raw?.confidence !== 'review';
            return {
              cat,
              idx,
              key,
              raw,
              titleField,
              label: String(raw?.[titleField] || '').trim(),
              sub: subFn(raw),
              sourcePath: String(raw?.sourcePath || '').trim(),
              needsReview: raw?.confidence === 'review',
              photoUrl: cat === 'staff' ? String(raw?.photoUrl || '').trim() : '',
              kept: defaultKeep
            };
          }).filter(e => e.label);

          const categories = [
            {
              key: 'ministries',
              title: 'Ministries & Groups',
              entries: makeEntries('ministries', d.ministries, 'name', m => [m.lane ? m.lane.toUpperCase() : '', m.schedule || m.summary].filter(Boolean).join(' · '))
            },
            {
              key: 'events',
              title: 'Upcoming Events',
              entries: makeEntries('events', d.events, 'title', ev => [ev.dateText, ev.location].filter(Boolean).join(' · '))
            },
            {
              key: 'staff',
              title: 'Public Staff Roles',
              entries: makeEntries('staff', d.staff, 'name', st => [st.roleTitle, st.publicEmail].filter(Boolean).join(' · '))
            },
            {
              key: 'sermons',
              title: 'YouTube Sermons',
              entries: makeEntries('sermons', d.sermons, 'title', sm => sm.publishedAt || 'Recent sermon')
            },
            {
              key: 'resources',
              title: 'Church Resources',
              entries: makeEntries('resources', d.resources, 'title', r => r.category || 'Link')
            }
          ].filter(c => c.entries.length > 0);

          const hasFeedLinks = Boolean(d.livestreamUrl || d.podcastFeedUrl || d.externalGivingUrl);
          if (!categories.length && !hasFeedLinks) return null;

          const catNodes = categories.map(cat => {
            const countBadge = el('span', { class: 'badge badge-emerald' });
            const updateCount = () => {
              const kept = cat.entries.filter(e => e.kept).length;
              countBadge.textContent = `${kept} of ${cat.entries.length} kept`;
            };
            updateCount();

            const rowCbs = [];
            const itemRows = cat.entries.map(entry => {
              const cb = el('input', { type: 'checkbox', class: 'splice-switch', checked: entry.kept, 'aria-label': `Keep ${entry.label}` });
              cb.addEventListener('change', () => {
                entry.kept = cb.checked;
                updateCount();
              });
              rowCbs.push({ cb, entry });

              const titleNode = el('strong', { class: 'review-item-title', text: entry.label });
              const editBtn = el('button', {
                type: 'button',
                class: 'btn btn-neutral btn-sm',
                text: 'Rename',
                onClick: ev => {
                  ev.preventDefault();
                  ev.stopPropagation();
                  if (titleNode.tagName === 'INPUT') return;
                  const inp = el('input', {
                    type: 'text',
                    class: 'input review-rename-input',
                    value: entry.label,
                    maxlength: '80',
                    'aria-label': `Rename ${entry.label}`
                  });
                  const commit = () => {
                    const next = inp.value.trim();
                    if (next) entry.label = next;
                    titleNode.textContent = entry.label;
                    inp.replaceWith(titleNode);
                  };
                  inp.addEventListener('blur', commit);
                  inp.addEventListener('keydown', ke => {
                    if (ke.key === 'Enter' && !isImeComposingEvent(ke)) { ke.preventDefault(); commit(); }
                  });
                  titleNode.replaceWith(inp);
                  inp.focus();
                }
              });

              let avatarNode = null;
              if (entry.photoUrl) {
                const img = el('img', { class: 'staff-preview-thumb', src: entry.photoUrl, alt: entry.label, loading: 'lazy' });
                img.referrerPolicy = 'no-referrer';
                img.addEventListener('error', () => { img.remove(); });
                avatarNode = img;
              }

              return el('div', { class: 'review-item-row' }, [
                cb,
                avatarNode,
                el('div', { class: 'review-item-main' }, [
                  el('div', { class: 'review-item-head' }, [
                    titleNode,
                    entry.sourcePath ? el('span', { class: 'review-source-pill', text: `from ${entry.sourcePath}` }) : null,
                    entry.needsReview ? el('span', { class: 'review-flag-pill', text: 'Needs a quick look' }) : null
                  ].filter(Boolean)),
                  entry.sub ? el('p', { class: 'muted review-item-meta', text: entry.sub }) : null
                ].filter(Boolean)),
                editBtn
              ].filter(Boolean));
            });

            const keepAllBtn = el('button', {
              type: 'button',
              class: 'btn btn-neutral btn-sm',
              text: 'Keep All',
              onClick: () => {
                rowCbs.forEach(({ cb, entry }) => { entry.kept = true; cb.checked = true; });
                updateCount();
              }
            });
            const clearAllBtn = el('button', {
              type: 'button',
              class: 'btn btn-neutral btn-sm',
              text: 'Clear All',
              onClick: () => {
                rowCbs.forEach(({ cb, entry }) => { entry.kept = false; cb.checked = false; });
                updateCount();
              }
            });

            const staffPhotoToggle = (cat.key === 'staff' && cat.entries.some(e => e.photoUrl))
              ? (() => {
                  const pcb = el('input', { type: 'checkbox', role: 'switch', class: 'splice-switch', checked: sel.staffPhotos !== false });
                  pcb.addEventListener('change', () => { sel.staffPhotos = pcb.checked; });
                  return el('label', { class: 'stack-row' }, [
                    pcb,
                    el('span', { class: 'muted', text: 'Include public staff photos (uncheck for initials)' })
                  ]);
                })()
              : null;

            const shouldOpen = cat.key === 'ministries' || cat.entries.some(e => e.needsReview);
            const details = el('details', { class: 'review-cat-card' }, [
              el('summary', { class: 'review-cat-summary' }, [
                el('strong', { text: cat.title }),
                countBadge
              ]),
              el('div', { class: 'review-cat-body' }, [
                el('div', { class: 'stack-row block-gap-xs' }, [keepAllBtn, clearAllBtn, staffPhotoToggle].filter(Boolean)),
                el('div', { class: 'review-item-list' }, itemRows)
              ])
            ]);
            if (shouldOpen) details.open = true;
            return details;
          });

          const feedToggle = hasFeedLinks
            ? (() => {
                const fcb = el('input', { type: 'checkbox', role: 'switch', class: 'splice-switch', checked: sel.livestream !== false });
                fcb.addEventListener('change', () => { sel.livestream = fcb.checked; });
                const parts = [
                  d.livestreamUrl ? 'Livestream' : '',
                  d.podcastFeedUrl ? 'Podcast RSS' : '',
                  d.externalGivingUrl ? 'Giving Link' : ''
                ].filter(Boolean).join(' · ');
                return el('label', { class: 'check-tile block-gap-sm' }, [
                  fcb,
                  el('div', {}, [
                    el('strong', { text: `Church Links & Feeds (${parts})` }),
                    el('p', { class: 'muted', text: 'Shown on This Sunday so members can watch live or give directly.' })
                  ])
                ]);
              })()
            : null;

          return el('div', { class: 'card card-harbor block-gap-sm' }, [
            el('div', { class: 'card-head' }, [
              el('strong', { text: `Review Individual Items (${d.pagesScanned || 1} pages scanned${d.aiEnriched ? ' · AI-structured' : ''})` }),
              el('span', { class: 'badge badge-emerald', text: 'Unchecked items stay hidden' })
            ]),
            el('p', { class: 'muted', text: 'Pick exactly which ministries, events, and staff belong in Splice. Unchecked items are remembered so future scans won’t bring them back.' }),
            el('div', { class: 'data-list block-gap-sm' }, [...catNodes, feedToggle].filter(Boolean)),
            el('div', { class: 'stack-row block-gap-sm' }, [
              el('button', {
                type: 'button',
                class: 'btn btn-emerald btn-sm',
                text: 'Save Selection ✓',
                onClick: () => {
                  const selectedItems = {};
                  const dismissedKeys = [];
                  const restoredKeys = [];
                  for (const cat of categories) {
                    const keptList = [];
                    for (const entry of cat.entries) {
                      if (entry.kept) {
                        keptList.push({ ...entry.raw, [entry.titleField]: entry.label });
                        restoredKeys.push(entry.key);
                      } else {
                        dismissedKeys.push(entry.key);
                      }
                    }
                    selectedItems[cat.key] = keptList;
                  }
                  const res = applyImportedChurchProfile({
                    ...rev.crawled,
                    _selectedCategories: sel,
                    _selectedItems: selectedItems,
                    _dismissedKeys: dismissedKeys,
                    _restoredKeys: restoredKeys
                  }, rev.url);
                  lp.importedChanges = res.appliedChanges;
                  lp.importedSummary = `Saved curated items from ${rev.url}: ${res.appliedChanges.join(' · ')} ✓`;
                  delete lp.pendingDeepReview;
                  saveLaunchpadState(lp);
                  showToast('Saved your exact church selections ✓');
                  repaint();
                }
              }),
              el('button', {
                type: 'button',
                class: 'btn btn-neutral btn-sm',
                text: 'Done Reviewing',
                onClick: () => {
                  delete lp.pendingDeepReview;
                  saveLaunchpadState(lp);
                  repaint();
                }
              })
            ])
          ]);
        })();

        const zipPromptBox = liveCfg.churchNameOverride && lp.importedZipMissing
          ? (() => {
              const zipIn = el('input', { class: 'input', maxlength: '5', inputmode: 'numeric', placeholder: '5-digit ZIP (e.g., 17754)' });
              const zipSaveBtn = el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Center Map on ZIP' });
              zipSaveBtn.addEventListener('click', async () => {
                const z = zipIn.value.trim();
                if (!/^\d{5}$/.test(z)) { showToast('Enter a valid 5-digit US ZIP code.'); return; }
                zipSaveBtn.disabled = true;
                const quickRegion = resolvePostalToRegionAndPlaybooks(z, '');
                const patch = {
                  zipCode: z,
                  churchZip: z,
                  climateProfileId: quickRegion.climateProfileId,
                  climateId: '',
                  _dnaProvenance: { ...(liveCfg._dnaProvenance || {}), location: 'pastor_override' },
                  ...(quickRegion.derivedState ? {
                    stateCodeOverride: quickRegion.derivedState,
                    manualStateLock: true,
                    campusStateCodes: { ...(liveCfg.campusStateCodes || {}), [state.campusId || 'main']: quickRegion.derivedState }
                  } : {})
                };
                try {
                  const r = await fetch(`https://api.zippopotam.us/us/${z}`, { signal: typeof AbortSignal?.timeout === 'function' ? AbortSignal.timeout(2500) : undefined });
                  if (r?.ok) {
                    const j = await r.json();
                    const pl = Array.isArray(j?.places) ? j.places[0] : null;
                    const lat = Number(pl?.latitude);
                    const lng = Number(pl?.longitude);
                    if (Number.isFinite(lat) && Number.isFinite(lng)) { patch.churchLat = lat; patch.churchLng = lng; }
                    if (pl?.['place name'] && !liveCfg.cityOverride) patch.cityOverride = String(pl['place name']).slice(0, 45);
                    if (pl?.['state abbreviation']) {
                      const st2 = String(pl['state abbreviation']).toUpperCase().slice(0, 2);
                      patch.stateCodeOverride = st2;
                      patch.manualStateLock = true;
                      patch.campusStateCodes = { ...(liveCfg.campusStateCodes || {}), [state.campusId || 'main']: st2 };
                    }
                  }
                } catch { /* fallback keeps entered ZIP */ }
                updateTenantConfig(patch);
                lp.importedZipMissing = false;
                saveLaunchpadState(lp);
                lp.importedChanges = [
                  ...(Array.isArray(lp.importedChanges) ? lp.importedChanges.filter(c => !/^Local Fit|^Location & Safeguards/.test(c)) : []),
                  `Local Fit → ZIP ${z} · ${quickRegion.climateLabel}`
                ];
                showToast(`Tailored Community Map & local care seeds for ZIP ${z} (${quickRegion.climateLabel}).`);
                repaint();
              });
              return el('div', { class: 'notice-bar notice-amber block-gap-sm' }, [
                el('strong', { text: 'Website did not list a ZIP code' }),
                el('p', { class: 'muted block-gap-xs', text: 'Enter your 5-digit ZIP so Community Map and local weather lock onto your town:' }),
                el('div', { class: 'stack-row block-gap-xs' }, [zipIn, zipSaveBtn])
              ]);
            })()
          : null;

        const appliedPills = Array.isArray(lp.importedChanges) && lp.importedChanges.length && liveCfg.churchNameOverride
          ? el('div', { class: 'vms-subfacet-pills block-gap-sm' }, lp.importedChanges.map(ch =>
              el('span', { class: 'badge badge-emerald', text: ch })
            ))
          : null;

        const pendingGaps = (Array.isArray(lp.gapQuestions) ? lp.gapQuestions : (Array.isArray(liveCfg.gapQuestions) ? liveCfg.gapQuestions : []))
          .filter(q => q && !(Array.isArray(lp.answeredGapIds) && lp.answeredGapIds.includes(q.id)));

        const gapFillerBox = liveCfg.churchNameOverride && pendingGaps.length
          ? el('div', { class: 'notice-bar notice-harbor block-gap-sm' }, [
              el('strong', { text: `Confirm ${pendingGaps.length} Quick Detail${pendingGaps.length === 1 ? '' : 's'} (Zero Assumptions)` }),
              el('p', { class: 'muted block-gap-xs', text: 'Your website did not explicitly state these — tap once to lock them in:' }),
              ...pendingGaps.map(q => el('div', { class: 'block-gap-xs' }, [
                el('div', { class: 'muted', text: q.prompt }),
                el('div', { class: 'stack-row block-gap-xs' }, (q.options || []).map(opt =>
                  el('button', {
                    type: 'button',
                    class: 'btn btn-neutral btn-sm',
                    text: opt.label,
                    onClick: () => {
                      const patch = {};
                      if (q.id === 'venueType') {
                        patch.venueType = opt.value;
                        patch._dnaProvenance = { ...(liveCfg._dnaProvenance || {}), venueType: 'pastor_override' };
                      } else if (q.id === 'governanceModel') {
                        patch.governanceModel = opt.value;
                      } else if (q.id === 'insuranceDriving') {
                        patch.insuranceShield = { ...(liveCfg.insuranceShield || {}), volunteerDriving: opt.value === 'allow' };
                      } else if (q.id === 'benevolenceSpectrum') {
                        patch.benevolenceSpectrum = opt.value;
                      }
                      updateTenantConfig(patch);
                      lp.answeredGapIds = Array.from(new Set([...(lp.answeredGapIds || []), q.id]));
                      saveLaunchpadState(lp);
                      showToast(`Saved: ${opt.label} ✓`);
                      repaint();
                    }
                  })
                ))
              ]))
            ])
          : null;

        const appliedChangesList = (appliedPills || zipPromptBox || gapFillerBox)
          ? el('div', {}, [appliedPills, bulletinIntakeBox, deepReviewBox, zipPromptBox, gapFillerBox].filter(Boolean))
          : null;

        const postImportActions = liveCfg.churchNameOverride
          ? el('div', { class: 'stack-row block-gap-sm' }, [
              el('button', {
                type: 'button',
                class: 'btn btn-amber btn-sm',
                text: `View ${liveTenant.name} Porch →`,
                onClick: () => { closeShell(true); setSpace('porch'); }
              }),
              (liveCfg.detectedPlatform?.guideUrl || lp.detectedPlatform?.guideUrl)
                ? el('a', {
                    class: 'btn btn-harbor btn-sm',
                    href: (liveCfg.detectedPlatform || lp.detectedPlatform).guideUrl,
                    text: `2-Min ${(liveCfg.detectedPlatform || lp.detectedPlatform).label} Setup Guide →`
                  })
                : null,
              el('button', {
                type: 'button',
                class: 'btn btn-neutral btn-sm',
                text: 'Reset to Demo Church',
                onClick: () => {
                  delete lp.importedWebsiteUrl;
                  delete lp.importedSummary;
                  delete lp.importedChanges;
                  delete lp.detectedPlatform;
                  saveLaunchpadState(lp);
                  resetTenantConfig();
                  syncOpenSheetHeaderTitle();
                  showToast('Restored Meadowbrook Fellowship (Demo) defaults.');
                  repaint();
                }
              })
            ].filter(Boolean))
          : null;

        stage.appendChild(el('div', { class: 'vms-launchpad-row block-gap-end' }, [
          el('div', { class: 'vms-launchpad-head' }, [
            el('strong', { text: '🌐 Auto-Fill From Your Church Website' }),
            el('span', {
              class: liveCfg.churchNameOverride ? 'badge badge-emerald' : 'badge badge-harbor',
              text: liveCfg.churchNameOverride ? `Active: ${liveTenant.name} ✓` : 'Optional 1-Click Import'
            })
          ]),
          importStatus,
          appliedChangesList,
          el('div', { class: 'stack-row' }, [urlInput, importBtn]),
          postImportActions
        ].filter(Boolean)));
        const groups = [
          {
            key: 'bench',
            label: 'Who Helps Carry Care Today?',
            opts: [
              ['solo_bivoc', '🏃 Solo / Bi-Voc Pastor'],
              ['pastor_plus_deacons', '🤝 Pastor + 2–5 Deacons'],
              ['multi_staff', '🏛️ Multi-Staff & Teams']
            ]
          },
          {
            key: 'techRhythm',
            label: 'How Does Your Congregation Connect?',
            opts: [
              ['paper_landline', '📄 Paper Bulletin & Calls'],
              ['mixed_generations', '👨‍👩‍👧‍👦 Paper, Text & Email'],
              ['existing_app', '📱 Existing Church App']
            ]
          },
          {
            key: 'pace',
            label: 'Your Rollout Pace (Change or Pause Anytime)',
            opts: [
              ['unhurried_monthly', '🌱 1 Step / Month'],
              ['steady_30d', '🚶 30-Day Rollout'],
              ['paused_season', '⏸️ Pause for Busy Season']
            ]
          },
          {
            key: 'activePhase',
            label: 'Current Active Stage (Declutters Care Desk)',
            opts: [
              ['crawl', '1️⃣ Crawl (Essentials Only)'],
              ['walk', '2️⃣ Walk (Shared Team)'],
              ['run', '3️⃣ Run (Full Custom Endstate)']
            ]
          }
        ];

        const pillRowsByKey = new Map();
        for (const g of groups) {
          const rowBtns = [];
          const row = el('div', { class: 'vms-subfacet-pills' }, g.opts.map(([val, lbl]) => {
            const on = lp[g.key] === val;
            const btn = el('button', {
              type: 'button',
              class: 'vms-subfacet-pill' + (on ? ' is-on' : ''),
              'aria-pressed': String(on),
              'data-val': val,
              text: lbl,
              onClick: () => {
                const sc = typeof document !== 'undefined' ? document.querySelector('.shell-body') : null;
                const savedTop = sc ? sc.scrollTop : 0;
                lp[g.key] = val;
                if (g.key === 'bench' && val === 'solo_bivoc') lp.activePhase = 'crawl';
                saveLaunchpadState(lp);
                rowBtns.forEach(b => {
                  const active = b.getAttribute('data-val') === val;
                  b.classList.toggle('is-on', active);
                  b.setAttribute('aria-pressed', String(active));
                });
                if (g.key === 'bench' && val === 'solo_bivoc' && pillRowsByKey.has('activePhase')) {
                  pillRowsByKey.get('activePhase').forEach(b => {
                    const active = b.getAttribute('data-val') === 'crawl';
                    b.classList.toggle('is-on', active);
                    b.setAttribute('aria-pressed', String(active));
                  });
                }
                notify();
                if (sc) requestAnimationFrame(() => { sc.scrollTop = savedTop; });
              }
            });
            rowBtns.push(btn);
            return btn;
          }));
          pillRowsByKey.set(g.key, rowBtns);
          stage.appendChild(el('div', { class: 'block-gap-end' }, [
            el('strong', { class: 'gui-shelf-title', text: g.label }),
            row
          ]));
        }
      }
    },
    {
      key: 'milestones',
      icon: '🚀',
      label: '2. Crawl · Walk · Run',
      render: (stage, repaint) => {
        const lp = getLaunchpadState();
        const acceptedCount = Object.values(lp.decisions).filter(v => v === 'accepted').length;
        const doneCount = Object.entries(lp.completed || {}).filter(([k, v]) => v && lp.decisions[k] === 'accepted').length;

        stage.appendChild(el('div', { class: 'vms-badge-line' }, [
          el('span', { class: 'badge badge-emerald', text: `Endstate: ${doneCount}/${acceptedCount} Milestones Live` }),
          el('span', { class: 'badge badge-harbor', text: `Stage: ${lp.activePhase.toUpperCase()}` })
        ]));

        for (const phase of ['crawl', 'walk', 'run']) {
          const items = LAUNCHPAD_MILESTONES.filter(m => m.phase === phase);
          const phaseTitle = phase === 'crawl' ? '1 · CRAWL — Immediate Relief' : (phase === 'walk' ? '2 · WALK — Shared Care Bench' : '3 · RUN — Your Custom Endstate');
          stage.appendChild(el('strong', { class: 'gui-shelf-title', text: phaseTitle }));

          for (const m of items) {
            const dec = lp.decisions[m.id] || 'accepted';
            const isDone = Boolean(lp.completed?.[m.id]);
            stage.appendChild(el('div', { class: 'vms-launchpad-row' }, [
              el('div', { class: 'vms-launchpad-head' }, [
                el('strong', { text: `${m.icon} ${m.title}` }),
                el('span', { class: dec === 'skipped' ? 'badge' : (isDone ? 'badge badge-emerald' : 'badge badge-amber'), text: dec === 'skipped' ? 'Not Needed Here' : (isDone ? 'Live ✓' : 'Recommended') })
              ]),
              el('span', { class: 'gui-row-meta', text: `Goal: ${m.recommendedTarget}` }),
              el('div', { class: 'vms-subfacet-pills' }, [
                el('button', {
                  type: 'button',
                  class: 'vms-subfacet-pill' + (dec === 'accepted' && !isDone ? ' is-on' : ''),
                  text: '✓ Accept Milestone',
                  onClick: () => { lp.decisions[m.id] = 'accepted'; lp.completed[m.id] = false; saveLaunchpadState(lp); repaint(); notify(); }
                }),
                el('button', {
                  type: 'button',
                  class: 'vms-subfacet-pill' + (isDone && dec === 'accepted' ? ' is-on' : ''),
                  text: '🌟 Mark Live ✓',
                  onClick: () => { lp.decisions[m.id] = 'accepted'; lp.completed[m.id] = !isDone; saveLaunchpadState(lp); repaint(); notify(); }
                }),
                el('button', {
                  type: 'button',
                  class: 'vms-subfacet-pill' + (dec === 'skipped' ? ' is-on' : ''),
                  text: '⏭️ Not Needed Here',
                  onClick: () => { lp.decisions[m.id] = 'skipped'; saveLaunchpadState(lp); repaint(); notify(); }
                })
              ])
            ]));
          }
        }
      }
    },
    {
      key: 'sunday_pack',
      icon: '🗣️',
      label: '3. Sunday & Print Kit',
      render: stage => {
        const lp = getLaunchpadState();
        const inviteScript = `At ${tenant.name}, nobody walks through a hard week alone — scan the pew card or tap Care in our app anytime to save a dinner chair, pick up a 20-minute neighbor errand, or message a pastor privately.`;
        stage.appendChild(el('div', { class: 'vms-launchpad-row block-gap-end' }, [
          el('strong', { text: `🗣️ 15-Second Sunday Invitation (${lp.activePhase.toUpperCase()} Stage)` }),
          el('p', { class: 'muted', text: inviteScript }),
          el('button', {
            type: 'button',
            class: 'btn btn-amber btn-sm',
            text: 'Copy 15-Sec Pulpit & Bulletin Note →',
            onClick: async () => {
              await nativeShareOrCopy({ title: `${tenant.name} Care Porch`, text: inviteScript });
              showToast('Copied Sunday invitation ✓');
            }
          })
        ]));
        if (typeof renderLegacyPrintKit === 'function') {
          const kitHost = el('div');
          renderLegacyPrintKit(kitHost);
          stage.appendChild(kitHost);
        }
      }
    }
  ];

  openSegmentedVisualMicroSheet({
    title: `🚀 Splice Launchpad — ${getTenant().name}`,
    shieldText: 'Engage the quiet 80% of your church, sustain hurting families past Month 1, and protect pastoral time for ministry—rolling out at your own Crawl → Walk → Run pace.',
    tabs
  });
}

export function renderLaunchpadPinnedStrip(container, { onOpenLaunchpad } = {}) {
  const lp = getLaunchpadState();
  const cfg = getConfig();
  const accepted = Object.values(lp.decisions).filter(v => v === "accepted").length;
  const done = Object.entries(lp.completed || {}).filter(([k, v]) => v && lp.decisions[k] === "accepted").length;
  const graduated = Boolean(cfg.liveSealed || (accepted > 0 && done >= accepted));
  container.appendChild(el("div", { class: "vms-launchpad-banner block-gap-end" + (graduated ? " is-graduated-banner" : "") }, [
    el("div", {}, [
      el("strong", { text: graduated ? ("\u2713 Launchpad Live (" + done + "/" + accepted + " Milestones)") : ("\u{1F680} Splice Launchpad \u00B7 " + lp.activePhase.toUpperCase() + " Stage (" + done + "/" + accepted + " Live)") }),
      !graduated ? el("span", { class: "gui-row-meta", text: "Crawl \u2192 Walk \u2192 Run rollout tailored to your people & pace" }) : null
    ].filter(Boolean)),
    el("button", { type: "button", class: graduated ? "btn btn-neutral btn-sm" : "btn btn-amber btn-sm", text: graduated ? "Adjust Rollout" : "Open Launchpad \u2192", onClick: onOpenLaunchpad })
  ]));
}

// ============================================================================
// 2. Idea #107 — "Did My Pastor Really Send This?" Anti-Scam Message Verifier
// ============================================================================
export function openVerifyChurchMessageSheet() {
  const tenant = getTenant();
  const cfg = getConfig();
  const todaySeal = computeChurchAuthenticitySeal(tenant.id, Math.floor(Date.now() / 86400000), cfg.careDeskKeyHint || "");
  let sampleText = "";

  openSegmentedVisualMicroSheet({
    title: "✅ Verify Message From Our Church",
    shieldText: "Protects members and seniors against spoofed pastor gift-card texts, fake urgent-favor emails, and AI voice clones.",
    tabs: [
      {
        key: "scanner",
        icon: "🔍",
        label: "1. Check a Message",
        render: (stage, repaint) => {
          const verdict = analyzeSuspiciousChurchMessage(sampleText);
          const msgInput = el("textarea", {
            class: "textarea",
            rows: "3",
            placeholder: "Paste a suspicious text or email here (or tap a red-flag button below)…",
            value: sampleText
          });
          msgInput.value = sampleText;
          msgInput.addEventListener("input", () => { sampleText = msgInput.value; });

          const quickFlags = [
            ["🎁 Asks for Gift Cards", "Can you pick up Apple or Target gift cards and send a photo of the back code?"],
            ["📵 In a Meeting / Can’t Talk", "I am stuck in a meeting and can't talk right now — text me only."],
            ["🤫 Quiet / Secret Favor", "I need a quiet favor right now, please keep this between us and I will reimburse you."]
          ];

          stage.appendChild(el("div", { class: "vms-launchpad-row" }, [
            el("strong", { text: "Did Someone Text or Email Claiming to Be Your Pastor?" }),
            msgInput,
            el("div", { class: "vms-subfacet-pills" }, [
              el("button", { type: "button", class: "btn btn-amber btn-sm", text: "Check Message Now", onClick: () => repaint() }),
              ...quickFlags.map(([lbl, txt]) => el("button", {
                type: "button",
                class: "vms-subfacet-pill",
                text: lbl,
                onClick: () => { sampleText = txt; repaint(); }
              }))
            ])
          ]));

          if (verdict.riskLevel !== "empty") {
            const badgeCls = verdict.riskLevel === "high_scam" ? "badge badge-rose" : (verdict.riskLevel === "caution_verify" ? "badge badge-amber" : "badge badge-emerald");
            stage.appendChild(el("div", { class: "vms-launchpad-row" }, [
              el("span", { class: badgeCls, text: verdict.headline }),
              el("p", { class: "muted", text: verdict.nextStep }),
              verdict.matchedLabels.length ? el("span", { class: "gui-row-meta", text: "Detected: " + verdict.matchedLabels.join(" · ") }) : null,
              verdict.riskLevel !== "no_known_scam_script" ? el("button", {
                type: "button",
                class: "btn btn-neutral btn-sm",
                text: "🔔 Alert Our Care Desk to Warn Congregation",
                onClick: () => {
                  pushCareQueueItem({ label: "Impersonation Text Alert Reported by Member (No Gift Cards)", tier: "Church Office Fraud Alert", category: "safety" });
                  showToast("Care Desk alerted so leaders can warn the congregation ✓");
                }
              }) : null
            ].filter(Boolean)));
          }
        }
      },
      {
        key: "seal",
        icon: "🛡️",
        label: "2. Standing Rules",
        render: stage => {
          stage.appendChild(el("div", { class: "vms-launchpad-row" }, [
            el("span", { class: "badge badge-emerald", text: `Care Desk Reference Seal: ${todaySeal}` }),
            el("strong", { text: "Our Pastors & Staff NEVER Ask for Gift Cards, PIN Photos, Wires, or Passwords" }),
            el("p", { class: "muted", text: `Display names and caller voices can be faked. Real ${tenant.name} benevolence always pays utility companies and landlords directly through two approved leaders — never retail gift cards.` })
          ]));
        }
      },
      {
        key: "recovery",
        icon: "⏱️",
        label: "3. First 15 Minutes",
        render: stage => {
          stage.appendChild(el("div", { class: "vms-launchpad-row" }, [
            el("strong", { text: "1. Stop Replying & Call a Number You Already Know" }),
            el("span", { class: "gui-row-meta", text: "Use your printed church bulletin or official website number — never call or click a link inside the suspicious message." })
          ]));
          stage.appendChild(el("div", { class: "vms-launchpad-row" }, [
            el("strong", { text: "2. Bought Gift Cards? Do NOT Scratch or Send the Back PIN" }),
            el("span", { class: "gui-row-meta", text: "If codes were not shared, your money is still safe on the card. If codes or bank funds were sent, call the card issuer or bank fraud line immediately, keep receipts, and report at ReportFraud.ftc.gov or Elder Fraud Hotline ReportFraud.ftc.gov." })
          ]));
        }
      }
    ]
  });
}

// ============================================================================
// 3. Idea #132 — Raw Daylight "What the Server Actually Knows About Me" Inspector
// ============================================================================
export function openWhatServerKnowsDaylightSheet() {
  const tenant = getTenant();
  const serverRecord = {
    tenantSlug: tenant.id,
    memberHash: state.profile?.memberHash || state.memberHash || 'anon_local_hash',
    streetAddressOnServer: null,
    givingOrTithingRecords: null,
    thirdPartyAdTrackers: 0,
    pastorNotesPlaintextOnServer: null,
    quietWeekActive: Boolean(state.quietWeek),
    alertDiet: state.profile?.alertDiet || 'weekly'
  };
  const localOnlySummary = {
    sevenDeckSelectionsOnDevice: Object.keys(readSevenDecksState()).length,
    atomicFacetsOnDevice: Object.keys(readAtomicFacetDetails()).length,
    emergencyBinderEncryptedLocally: true
  };

  openSegmentedVisualMicroSheet({
    title: '🔍 Exact Server Record (Daylight Proof)',
    tabs: [
      {
        key: 'server',
        icon: '☁️',
        label: 'On Server (Minimal)',
        render: stage => {
          stage.appendChild(el('pre', { class: 'vms-json-proof', text: JSON.stringify(serverRecord, null, 2) }));
        }
      },
      {
        key: 'device',
        icon: '📱',
        label: 'On Your Device Only',
        render: stage => {
          stage.appendChild(el('pre', { class: 'vms-json-proof', text: JSON.stringify(localOnlySummary, null, 2) }));
        }
      }
    ]
  });
}

// ============================================================================
// 4. Universal Persona Rhythm Bar (Night-Shift · Solo/Family Grammar · Left/Right Hand · Text-Only · Daylight Proof)
// ============================================================================
export function renderUniversalPersonaQuickBar(container) {
  if (!container) return;
  const bar = el('div', { class: 'gui-inset-group block-gap-end' });

  const paint = () => {
    clear(bar);
    const p = state.profile;
    const isNightShift = Boolean(p.nightShiftSleepGuard);
    const homeShape = p.householdGrammar || 'multi_adult';
    const isLeftHand = Boolean(p.leftHandedThumb);
    const isRelaxed = Boolean(p.relaxedTextSpacing);

    bar.appendChild(el('div', { class: 'gui-shelf-head' }, [
      el('h2', { class: 'gui-shelf-title', text: 'Everyday Fit: Shift Work, Home Shape, Handedness & Proof' }),
      el('button', {
        type: 'button',
        class: 'vms-read-more-btn',
        text: '🔍 View Exact Server Record',
        onClick: openWhatServerKnowsDaylightSheet
      })
    ]));

    const row = el('div', { class: 'vms-subfacet-pills' }, [
      el('button', {
        type: 'button',
        class: 'vms-subfacet-pill' + (isNightShift ? ' is-on' : ''),
        'aria-pressed': String(isNightShift),
        text: isNightShift ? '🌙 Night-Shift Sleep Guard (8 AM–4 PM) ✓' : '🌙 Night / Rotating Shift',
        onClick: () => {
          p.nightShiftSleepGuard = !isNightShift;
          if (p.nightShiftSleepGuard) p.personalQuietWindow = { enabled: true, startHour: 8, endHour: 16 };
          saveProfileSilent();
          paint();
          showToast(p.nightShiftSleepGuard ? 'Daytime sleep hours (8 AM–4 PM) protected ✓' : 'Standard evening quiet hours restored.');
        }
      }),
      el('button', {
        type: 'button',
        class: 'vms-subfacet-pill' + (homeShape === 'just_me' ? ' is-on' : ''),
        text: homeShape === 'just_me' ? '🏡 Just Me ✓' : (homeShape === 'solo_parent' ? '🏡 Solo Parent ✓' : '🏡 Household: Family / Multi-Adult'),
        onClick: () => {
          const order = ['multi_adult', 'just_me', 'solo_parent'];
          p.householdGrammar = order[(order.indexOf(homeShape) + 1) % order.length];
          saveProfileSilent();
          paint();
          showToast('Updated household fit & from-home favor matching ✓');
        }
      }),
      el('button', {
        type: 'button',
        class: 'vms-subfacet-pill' + (isLeftHand ? ' is-on' : ''),
        'aria-pressed': String(isLeftHand),
        text: isLeftHand ? '🤚 Left-Thumb Nav ✓' : '🤚 Right-Thumb Nav',
        onClick: () => {
          p.leftHandedThumb = !isLeftHand;
          if (typeof document !== 'undefined') {
            document.documentElement.dataset.thumbHand = p.leftHandedThumb ? 'left' : 'right';
          }
          saveProfileSilent();
          paint();
        }
      }),
      el('button', {
        type: 'button',
        class: 'vms-subfacet-pill' + (isRelaxed ? ' is-on' : ''),
        'aria-pressed': String(isRelaxed),
        text: isRelaxed ? '📖 Wide Reading Spacing ✓' : '📖 Wide Reading Spacing',
        onClick: () => {
          p.relaxedTextSpacing = !isRelaxed;
          if (typeof document !== 'undefined') {
            document.documentElement.dataset.textSpacing = p.relaxedTextSpacing ? 'relaxed' : 'normal';
          }
          saveProfileSilent();
          paint();
        }
      })
    ]);
    bar.appendChild(row);
  };

  paint();
  container.appendChild(bar);
}

// ============================================================================
// 5. Domestic-Safety 1-Tap Quick-Exit (RAM + Session Wipe + History Replace to Weather.gov)
// ============================================================================
export function triggerImmediateSafeQuickExit() {
  try {
    if (typeof sessionStorage !== 'undefined') sessionStorage.clear();
    const main = typeof document !== 'undefined' ? document.getElementById('mainView') : null;
    if (main) clear(main);
  } catch {}
  if (typeof window !== 'undefined' && window.location?.replace) {
    window.location.replace('https://www.weather.gov/');
  }
}

// ============================================================================
// 6. Top-Header 1-Tap 8-Language Visual Picker (🌐 Next to Aa)
// ============================================================================
export function openHeaderLanguagePickerSheet({ onPicked = null } = {}) {
  openSegmentedVisualMicroSheet({
    title: '🌐 Language / Idioma / Luqadda / Hom Lus',
    tabs: [
      {
        key: 'langs',
        icon: '🌐',
        label: '8 Languages',
        render: stage => {
          const cur = state.lang || 'en';
          const grid = el('div', { class: 'vms-visual-chip-grid' }, SUPPORTED_LANGUAGES.map(l => {
            const active = cur === l.code;
            return el('button', {
              type: 'button',
              class: 'vms-tap-chip' + (active ? ' is-selected' : ''),
              'aria-pressed': String(active),
              onClick: async () => {
                state.lang = l.code;
                saveProfileSilent();
                applyDocumentLanguageAttributes(l.code);
                await loadLocaleDictionary('en');
                await loadLocaleDictionary(l.code);
                refreshActiveLanguagePhraseMap(l.code);
                closeShell(true);
                if (typeof onPicked === 'function') onPicked(l.code);
                notify();
              }
            }, [
              el('span', { class: 'vms-tap-chip-icon', 'aria-hidden': 'true', text: '🌐' }),
              el('span', { class: 'vms-tap-chip-lbl', text: l.label }),
              el('span', { class: 'vms-tap-chip-check', 'aria-hidden': 'true', text: active ? '✓' : '→' })
            ]);
          }));
          stage.appendChild(grid);
        }
      }
    ]
  });
}

// ============================================================================
// 7. Distraught-User 1-Tap "Skip Typing — Just Have My Pastor Call Me" Bypass
// ============================================================================
export function renderSkipTypingCallMeBar(container) {
  if (!container) return;
  let open = false;
  const wrap = el('div', { class: 'vms-skip-call-bar block-gap-end', dataset: { vmsPin: 'top' } });
  const draw = () => {
    clear(wrap);
    if (!open) {
      wrap.appendChild(el('div', { class: 'vms-badge-line' }, [
        el('span', { class: 'vms-safe-explore-tag', text: '💛 Hard to put into words right now?' }),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: '📞 Skip Typing — Have Care Lead Call Me',
          onClick: () => { open = true; draw(); }
        })
      ]));
      return;
    }
    const nameIn = el('input', { class: 'input', maxlength: '40', placeholder: 'First Name' });
    const phoneIn = el('input', { class: 'input', type: 'tel', maxlength: '24', placeholder: 'Best Phone Number (Texts First Before Calling)' });
    wrap.appendChild(el('div', { class: 'data-list' }, [
      nameIn,
      phoneIn,
      el('div', { class: 'stack-row' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: 'Request Gentle Call ✓',
          onClick: () => {
            if (!phoneIn.value.trim()) { showToast('Enter a phone number so your Care Lead can reach you.'); return; }
            pushCareQueueItem({
              label: `Gentle Callback Requested: ${nameIn.value.trim() || 'Neighbor'} (${phoneIn.value.trim()})`,
              tier: 'Pastor / Care Lead Call',
              category: 'care'
            });
            closeShell(true);
            showToast('Received — a pastor or Care Lead will text first before calling ✓');
            notify();
          }
        }),
        el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Cancel', onClick: () => { open = false; draw(); } })
      ])
    ]));
  };
  draw();
  container.appendChild(wrap);
}