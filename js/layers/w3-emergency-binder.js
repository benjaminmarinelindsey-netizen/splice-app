/**
 * Splice\u2122 v23.0.0 \u2014 Wave 3 Multi-Slot Private Household Emergency Binder
 */
import { el, clear, showToast } from '../core/dom.js';
import { getTenant, getConfig } from '../core/state.js';
import { idbGet, idbSet } from '../core/storage-idb.js';
import { apiPushEncryptedBinder, apiPullEncryptedBinder, apiDeleteEncryptedBinder } from '../core/api.js';
import { openSheet, openQuickCard, openSafetyGate, closeShell } from '../core/shells.js';
import {
  generateRecoveryWords,
  createEncryptedBinderEnvelope,
  unlockEncryptedBinderEnvelope,
  addTrustedShareSlot,
  revokeTrustedShareSlots,
  isBiometricPasskeyUnlockSupported,
  enrollDeviceBiometricPrfSecret,
  requestDeviceBiometricPrfSecret,
  addBiometricQuickUnlockSlot
} from '../services/zk-binder-vault.js';

export const ZK_BINDER_STORAGE_KEY = 'splice_v230_zk_binder_envelope';

export function isBinderInEmbeddedIframe() {
  try {
    return window.top !== window.self;
  } catch {
    return true;
  }
}

export function buildIframeBinderWarningCard() {
  return el('div', { class: 'card card-amber block-gap-sm', role: 'status' }, [
    el('p', { text: 'Your church app is showing Splice inside an embedded frame. Open My House in your full browser before saving private binder records so they stay safely stored on your device.' }),
    el('a', {
      class: 'btn btn-amber btn-sm',
      href: typeof location !== 'undefined' ? location.href : 'https://www.splicetogether.com/',
      target: '_blank',
      rel: 'noopener',
      text: 'Open My House in Full Browser'
    })
  ]);
}


let unlockedSessionCache = null;
let activeSessionSecret = "";

function readLegacyPlaintextBinderFallback() {
  try {
    const b22 = JSON.parse(localStorage.getItem("splice_v22_local_emergency_binder") || "null");
    const b19 = idbGet("splice_v194_emergency_fridge_binder", null);
    return {
      contacts: String(b22?.contacts || b19?.contacts || ""),
      medications: String(b22?.medicalNotes || b19?.meds || ""),
      shutoffs: String(b22?.homeShutoffs || b19?.shutoffs || ""),
      familyPets: String(b19?.pets || ""),
      papersWishes: ""
    };
  } catch {
    return { contacts: "", medications: "", shutoffs: "", familyPets: "", papersWishes: "" };
  }
}

export function getSavedBinderSummary() {
  const env = idbGet(ZK_BINDER_STORAGE_KEY, null);
  if (!env || !env.ciphertextB64) return { hasVault: false, slotCount: 0, shareCount: 0, epoch: 0 };
  const slots = Array.isArray(env.slots) ? env.slots : [];
  const shareCount = slots.filter(s => s.slotType === "trusted_share").length;
  return { hasVault: true, slotCount: slots.length, shareCount, epoch: Number(env.epoch || 1), updatedAt: env.updatedAt || "" };
}

function openPrintableRecoveryKeyCard(recoveryWords) {
  const tenant = getTenant();
  openQuickCard({
    title: tenant.name + " \u2014 12-Word Household Binder Recovery Key",
    subtitle: 'Print or write down for your kitchen drawer or fire safe \u2014 church staff never have a copy of these words.',
    printable: true,
    wakeLock: true,
    items: [
      { label: 'Your 12-Word Recovery Key', detail: recoveryWords },
      { label: 'How It Protects Your Family', detail: 'Your emergency binder is locked on your phone before backup. Only your household passcode, these 12 words, or a Trusted Family Key you issue can open it.' },
      { label: 'If a Phone Is Lost in a Storm or Hospital Trip', detail: 'Open Splice on any phone or computer, tap My House -> Private Emergency Binder, and enter these 12 words.' }
    ]
  });
}

export function openZeroKnowledgeBinderSheet({ onSaved = null } = {}) {
  const existingEnv = idbGet(ZK_BINDER_STORAGE_KEY, null);

  if (existingEnv && !unlockedSessionCache) {
    const keyIn = el('input', {
      class: 'input',
      type: 'password',
      placeholder: 'Enter your household passcode or 12-word recovery key\u2026',
      'aria-label': 'Household passcode or 12-word recovery key'
    });
    const showCb = el('input', { type: 'checkbox' });
    showCb.addEventListener("change", () => { keyIn.type = showCb.checked ? "text" : "password"; });

    openSheet({
      title: 'Unlock Private Household Binder \u{1F512}',
      subtitle: 'Locked on this device \u2014 enter your household passcode, 12-word recovery key, or 6-word Trusted Family Key.',
      detent: 'peek',
      bodyNodes: [
        el('div', { class: 'data-list' }, [
          el('div', { class: 'field' }, [el('label', { text: 'Passcode or Recovery Words' }), keyIn]),
          el('label', { class: 'check-tile' }, [showCb, el('span', { text: 'Show words while typing' })])
        ])
      ],
      footerNodes: [
        el('button', {
          type: 'button',
          class: 'btn btn-rose-outline btn-sm',
          text: 'Reset Empty Binder',
          onClick: () => openSafetyGate({
            title: 'Erase & Start a Fresh Binder?',
            warning: 'This clears the locked binder on this device so you can create a new 12-word key.',
            confirmLabel: 'Clear & Start Fresh',
            onConfirm: () => {
              idbSet(ZK_BINDER_STORAGE_KEY, null);
              unlockedSessionCache = null; activeSessionSecret = "";
              apiDeleteEncryptedBinder(getTenant().id).catch(() => {});
              if (typeof onSaved === "function") onSaved();
              showToast("Cleared \u2014 ready to set up a fresh binder.");
            }
          })
        }),
        ((existingEnv.slots || []).some(s => s.slotType === "biometric_prf" && s.credentialIdB64) && isBiometricPasskeyUnlockSupported())
          ? el('button', {
              type: 'button',
              class: 'btn btn-harbor btn-sm',
              text: '\u{1F510} FaceID / Fingerprint',
              onClick: async () => {
                const bSlot = (existingEnv.slots || []).find(s => s.slotType === "biometric_prf" && s.credentialIdB64);
                if (!bSlot) return;
                const bio = await requestDeviceBiometricPrfSecret(bSlot.credentialIdB64, bSlot.prfSaltB64);
                if (!bio.ok) { showToast("Biometric unlock unavailable — enter your passcode or 12-word sheet."); return; }
                const res = await unlockEncryptedBinderEnvelope(existingEnv, bio.prfSecretHex);
                if (!res.ok) { showToast("Device key rotated — please unlock with your 12-word recovery sheet."); return; }
                unlockedSessionCache = res.data || {};
                activeSessionSecret = bio.prfSecretHex;
                closeShell(true);
                openZeroKnowledgeBinderSheet({ onSaved });
              }
            })
          : null,
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: 'Unlock Binder \u2192',
          onClick: async () => {
            const entered = keyIn.value.trim();
            if (!entered) { showToast("Enter your passcode or recovery words first."); return; }
            const res = await unlockEncryptedBinderEnvelope(existingEnv, entered);
            if (!res.ok) { showToast("That key did not match \u2014 check your passcode or 12-word sheet."); return; }
            unlockedSessionCache = res.data || {};
            activeSessionSecret = entered;
            closeShell(true);
            openZeroKnowledgeBinderSheet({ onSaved });
          }
        })
      ]
    });
    return;
  }

  const initData = unlockedSessionCache || readLegacyPlaintextBinderFallback();
  const mintedWords = existingEnv ? "" : generateRecoveryWords(12);

  const contactsIn = el('textarea', { class: 'textarea', rows: '2', placeholder: 'Next-of-kin, neighbor spare-key holder & phone numbers' });
  contactsIn.value = initData.contacts || "";
  const medsIn = el('textarea', { class: 'textarea', rows: '2', placeholder: 'Allergies, critical daily medications, pharmacy & preferred hospital' });
  medsIn.value = initData.medications || "";
  const shutoffsIn = el('input', { class: 'input', type: 'text', value: initData.shutoffs || '', placeholder: 'Main water shutoff valve, breaker panel & gas meter location' });
  const petsIn = el('input', { class: 'input', type: 'text', value: initData.familyPets || '', placeholder: 'Kids pickup permissions, elder care notes, or pet feeding instructions' });
  const papersIn = el('input', { class: 'input', type: 'text', value: initData.papersWishes || '', placeholder: 'Where critical folder / will / insurance cards are stored + hymn or pastor wishes' });
  const passIn = el('input', { class: 'input', type: 'password', placeholder: 'Optional easy passcode for quick daily unlock (4+ characters)' });
  const cloudBackupCb = el('input', { type: 'checkbox', checked: true });

  const shareStatusHost = el("div", { class: "data-list block-gap-sm" });
  const paintShares = () => {
    clear(shareStatusHost);
    const curEnv = idbGet(ZK_BINDER_STORAGE_KEY, null);
    if (!curEnv) return;
    const shares = (curEnv.slots || []).filter(s => s.slotType === "trusted_share");
    for (const sh of shares) {
      shareStatusHost.appendChild(el("div", { class: "data-row" }, [
        el("div", {}, [el("strong", { text: "\u{1F91D} Shared Key: " + sh.label }), el("p", { class: "muted", text: "Issued " + sh.createdAt })]),
        el("span", { class: "badge badge-harbor", text: "Active" })
      ]));
    }
    if (activeSessionSecret) {
      shareStatusHost.appendChild(el("div", { class: "stack-row" }, [
        el("button", {
          type: "button",
          class: "btn btn-harbor btn-sm",
          text: "+ Create 6-Word Trusted Family Key",
          onClick: async () => {
            const added = await addTrustedShareSlot(curEnv, activeSessionSecret, "Spouse / Trusted Relative");
            if (!added.ok) { showToast("Unlock with your primary passcode or 12-word key first."); return; }
            idbSet(ZK_BINDER_STORAGE_KEY, added.envelope);
            paintShares();
            openQuickCard({
              title: "6-Word Trusted Family Emergency Key",
              subtitle: "Hand or read these 6 words to your trusted relative or neighbor \u2014 you can revoke this key in 1 tap anytime.",
              printable: true,
              items: [{ label: "6-Word Trusted Helper Key", detail: added.shareWords }]
            });
          }
        }),
        isBiometricPasskeyUnlockSupported() ? el("button", {
          type: "button",
          class: (curEnv.slots || []).some(s => s.slotType === "biometric_prf") ? "btn btn-emerald btn-sm" : "btn btn-neutral btn-sm",
          text: (curEnv.slots || []).some(s => s.slotType === "biometric_prf") ? "\u{1F510} FaceID / Fingerprint Active \u2713" : "\u{1F510} + FaceID / Fingerprint Unlock",
          onClick: async () => {
            const enrolled = await enrollDeviceBiometricPrfSecret(getTenant().name + " Household Binder");
            if (!enrolled.ok) {
              showToast("This browser or device does not support hardware biometric key wrapping yet — your passcode & 12-word sheet remain active.");
              return;
            }
            const wrapped = await addBiometricQuickUnlockSlot(curEnv, activeSessionSecret, enrolled.prfSecretHex, {
              credentialIdB64: enrolled.credentialIdB64,
              prfSaltB64: enrolled.prfSaltB64
            });
            if (!wrapped.ok) { showToast("Save your binder once first before adding FaceID / Fingerprint."); return; }
            idbSet(ZK_BINDER_STORAGE_KEY, wrapped.envelope);
            if (!getConfig().practiceMode) apiPushEncryptedBinder({ tenantId: getTenant().id, envelope: wrapped.envelope }).catch(() => {});
            paintShares();
            showToast("FaceID / Fingerprint quick unlock added alongside your 12-word recovery sheet \u2713");
          }
        }) : null,
        shares.length > 0 ? el("button", {
          type: "button",
          class: "btn btn-rose-outline btn-sm",
          text: "Revoke All Shared Keys",
          onClick: async () => {
            const rev = await revokeTrustedShareSlots(curEnv, activeSessionSecret, passIn.value.trim());
            if (!rev.ok) { showToast("Enter your 12-word recovery key to rotate and revoke shared keys."); return; }
            idbSet(ZK_BINDER_STORAGE_KEY, rev.envelope);
            if (!getConfig().practiceMode) apiPushEncryptedBinder({ tenantId: getTenant().id, envelope: rev.envelope }).catch(() => {});
            paintShares();
            showToast("All shared helper keys revoked and vault lock rotated \u2713");
          }
        }) : null
      ]));
    }
  };
  paintShares();

  openSheet({
    title: 'Private Household Emergency Binder \u{1F512}',
    subtitle: 'Locked on your phone before saving \u2014 church leaders and servers can never read these notes.',
    detent: 'full',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        mintedWords
          ? el('div', { class: 'notice-bar notice-amber' }, [
              el('strong', { text: 'Your 12-Word Fridge & Safe Recovery Key: ' }),
              el('span', { text: mintedWords + ' ' }),
              el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Print 12-Word Sheet', onClick: () => openPrintableRecoveryKeyCard(mintedWords) })
            ])
          : null,
        el('div', { class: 'field' }, [el('label', { text: '1. Emergency Contacts & Next of Kin' }), contactsIn]),
        el('div', { class: 'field' }, [el('label', { text: '2. Allergies, Daily Medications & Preferred Hospital' }), medsIn]),
        el('div', { class: 'field' }, [el('label', { text: '3. Home Water, Breaker & Gas Shutoffs' }), shutoffsIn]),
        el('div', { class: 'field' }, [el('label', { text: '4. Family, Elder or Pet Care Instructions' }), petsIn]),
        el('div', { class: 'field' }, [el('label', { text: '5. Important Folder Location & Pastoral Wishes' }), papersIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Optional Quick Household Passcode (4+ chars)' }), passIn]),
        el('label', { class: 'check-tile' }, [cloudBackupCb, el('span', { text: 'Keep a locked backup copy synced for storm or lost-phone recovery (church servers never hold your key)' })]),
        shareStatusHost
      ])
    ],
    footerNodes: [
      unlockedSessionCache
        ? el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Lock Now', onClick: () => { unlockedSessionCache = null; activeSessionSecret = ''; closeShell(true); showToast('Binder locked \u{1F512}'); } })
        : null,
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: 'Lock & Save Binder \u2713',
        onClick: async () => {
          const payload = {
            contacts: contactsIn.value.trim(),
            medications: medsIn.value.trim(),
            shutoffs: shutoffsIn.value.trim(),
            familyPets: petsIn.value.trim(),
            papersWishes: papersIn.value.trim()
          };
          const phraseToUse = mintedWords || activeSessionSecret || generateRecoveryWords(12);
          const passToUse = passIn.value.trim();
          const curEpoch = Number(existingEnv?.epoch || 1);
          const created = await createEncryptedBinderEnvelope({
            binderData: payload,
            recoveryPhrase: phraseToUse,
            passphrase: passToUse,
            epoch: curEpoch
          });
          idbSet(ZK_BINDER_STORAGE_KEY, created.envelope);
          try { localStorage.removeItem("splice_v22_local_emergency_binder"); } catch {}
          idbSet("splice_v194_emergency_fridge_binder", null);
          unlockedSessionCache = payload;
          activeSessionSecret = passToUse.length >= 4 ? passToUse : created.recoveryPhrase;
          if (cloudBackupCb.checked && !getConfig().practiceMode) {
            apiPushEncryptedBinder({ tenantId: getTenant().id, envelope: created.envelope }).catch(() => {});
          }
          closeShell(true);
          if (typeof onSaved === "function") onSaved();
          if (mintedWords) {
            openPrintableRecoveryKeyCard(created.recoveryPhrase);
          } else {
            showToast("Private household binder locked and saved \u2713");
          }
        }
      })
    ]
  });
}

export function renderZeroKnowledgeBinderCard(container) {
  if (!container) return;
  const info = getSavedBinderSummary();
  const card = el('section', { class: 'card card-emerald card-spaced' }, [
    el('div', { class: 'wp-hero-top' }, [
      el('div', {}, [
        el('h2', { text: 'Private Household Emergency Binder \u{1F512}' }),
        el('p', { class: 'muted', text: 'Keep emergency contacts, medications, shutoffs, and wishes locked with your 12-word recovery sheet \u2014 readable offline and unreadable by servers.' })
      ]),
      info.hasVault
        ? el('span', { class: 'badge badge-emerald', text: 'Locked Vault Ready \u00B7 ' + info.slotCount + ' Key(s)' })
        : el('span', { class: 'badge badge-amber', text: 'Not Set Up Yet' })
    ]),
    el('div', { class: 'stack-row block-gap-sm' }, [
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: info.hasVault ? 'Open or Update Locked Binder' : 'Set Up Private Binder (2 Min) \u2192',
        onClick: () => openZeroKnowledgeBinderSheet()
      }),
      !getConfig().practiceMode
        ? el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: 'Restore Locked Backup',
            onClick: async () => {
              const pulled = await apiPullEncryptedBinder(getTenant().id);
              if (pulled.ok && pulled.data?.envelope) {
                idbSet(ZK_BINDER_STORAGE_KEY, pulled.data.envelope);
                showToast("Locked backup downloaded \u2014 enter your 12-word key to open.");
                openZeroKnowledgeBinderSheet();
              } else {
                showToast("No cloud backup found for this household yet.");
              }
            }
          })
        : null
    ])
  ]);
  container.appendChild(card);
}
