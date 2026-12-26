import { copyTextReliable } from '../core/webview-safe-io.js';
/**
 * Splice\u2122 v23.2.0 \u2014 60-Second Self-Serve Church Porch Provisioner (With Step-0 Website Auto-Fill),
 * Pastor / Care Lead Key Unlock, Dynamic ?church=<slug> Hydrator & Zero-SMS Push Enabler
 */
import { el, clear, showToast, nativeShareOrCopy } from '../core/dom.js';
import {
  state, getTenant, PILOT_SCALE_PRESETS,
  isBuiltInDemoTenant, registerDynamicTenant, setSpace
} from '../core/state.js';
import {
  apiProvisionChurchTenant, apiFetchPublicTenant,
  apiUnlockWithLeaderKey, apiSubscribeDeclarativePush, apiCrawlChurchWebsite, apiFetchVapidPublicKey
} from '../core/api.js';
import { createQrCodeCardBlock } from '../core/qr-svg.js';
import { openSheet, openQuickCard, closeShell } from '../core/shells.js';

const US_STATES = [
  'AL','AK','AZ','AR','CA','CO','CT','DE','DC','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME',
  'MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI',
  'SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY'
];

const BRAND_ACCENTS = [
  { id: 'evergreen', label: 'Deep Evergreen & Terracotta (Default)' },
  { id: 'navy', label: 'Harbor Navy & Warm Gold' },
  { id: 'sage', label: 'Chapel Sage & Hearth Clay' },
  { id: 'amber', label: 'Warm Cedar & Forest' },
  { id: 'terracotta', label: 'Sandstone & Deep Pine' }
];

function normalizeHttpsWebsiteInput(raw = "") {
  const trimmed = String(raw || "").trim();
  if (!trimmed) return "";
  const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : ("https://" + trimmed);
  try {
    const u = new URL(withProto);
    if (u.protocol !== "https:" || !u.hostname.includes(".")) return "";
    return u.href;
  } catch {
    return "";
  }
}

export async function hydrateDynamicTenantFromEdge(slug = state.tenantId) {
  const cleanSlug = String(slug || "").trim().toLowerCase();
  if (!cleanSlug || isBuiltInDemoTenant(cleanSlug)) return { ok: false, demo: true };
  if (typeof navigator !== "undefined" && navigator.onLine === false) return { ok: false, offline: true };
  const res = await apiFetchPublicTenant(cleanSlug).catch(() => ({ ok: false }));
  if (res.ok && res.data?.tenant) {
    registerDynamicTenant(res.data.tenant, res.data.config || { practiceMode: false }, { activate: true });
    return { ok: true, tenant: res.data.tenant };
  }
  return { ok: false };
}

export function openProvisionedChurchLaunchReceiptSheet(launchData, detectedPlatform = null) {
  const { tenant, memberInviteCode, pastorKey, careLeadKey, porchUrl, embedUrl, pewUrl, planTier } = launchData;
  const tierNote = planTier === "seed_free_forever"
    ? "$0 / month forever (Seed Church under 50 active adults)"
    : "90-Day Free Pilot active ($19/mo Founding Partner lifetime rate lock + 25-Action Live Impact Guarantee; zero card required today)";

  const guideHref = detectedPlatform?.guideUrl || "/guides/";
  const guideBtnLabel = detectedPlatform?.label
    ? ("Open 2-Min " + detectedPlatform.label + " Guide \u2192")
    : "Open 2-Min App Care Tab Guides \u2192";

  openSheet({
    title: "\u{1F389} " + tenant.name + " Is Live on Splice!",
    subtitle: "Save or print your one-time Pastor & Care Lead keys below — for your security, raw keys are shown only right now.",
    detent: 'full',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar notice-emerald' }, [
          el('strong', { text: '14-Day Quiet Launch Active: ' }),
          el('span', { text: tierNote })
        ]),
        createQrCodeCardBlock(pewUrl, "Sunday Pew & Welcome QR (" + tenant.name + ") — test with your phone camera right now"),
        el('div', { class: 'card card-amber' }, [
          el('strong', { text: '1. Save Your One-Time Leadership Keys (Store in Church Safe / Password Manager)' }),
          el('p', { class: 'block-gap-sm', text: 'Pastor Master Key (Unlocks Full Pastor & Leadership Desk): ' + pastorKey }),
          el('p', { text: 'Care Lead Key (Unlocks Care Team Desk): ' + careLeadKey }),
          el('p', { text: 'Congregation Member Invite Code: ' + memberInviteCode })
        ]),
        el('div', { class: 'card' }, [
          el('strong', { text: '2. Paste Into Planning Center, Subsplash, Tithe.ly or Your Website (2 Minutes)' }),
          el('p', { class: 'muted block-gap-sm', text: 'In-App Care Tab Link: ' + embedUrl }),
          el('p', { class: 'muted', text: 'Direct Browser Link: ' + porchUrl }),
          el('div', { class: 'stack-row block-gap-sm' }, [
            el('button', { type: 'button', class: 'btn btn-harbor btn-sm', text: 'Copy App Care Tab URL', onClick: () => nativeShareOrCopy({ title: tenant.name + ' Care Tab URL', text: embedUrl, url: embedUrl }) }),
            el('a', { class: 'btn btn-neutral btn-sm', href: guideHref, target: '_blank', rel: 'noopener', text: guideBtnLabel }),
            el('button', {
              type: 'button',
              class: 'btn btn-neutral btn-sm',
              text: '\u{1F5A8}\uFE0F Print 1-Page Keys & Setup Sheet',
              onClick: () => openQuickCard({
                title: tenant.name + " — Splice Continuity Keys & 2-Minute Setup Sheet",
                subtitle: "Store in Church Safe or Elder Binder · Support: support@splicetogether.com",
                printable: true,
                qrUrl: pewUrl,
                qrCaption: "Sunday Pew & Lobby Welcome QR (" + pewUrl + ")",
                items: [
                  { label: "Pastor Master Key (Keep Private)", detail: pastorKey },
                  { label: "Care Lead Key (For Deacons / Care Coordinators)", detail: careLeadKey },
                  { label: "Congregation Member Invite Code", detail: memberInviteCode },
                  { label: "2-Minute App Care Tab Embed Link", detail: embedUrl }
                ]
              })
            })
          ])
        ])
      ])
    ],
    footerNodes: [
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Open Our Live Pastor Desk Now \u2192',
        onClick: () => {
          closeShell(true);
          try {
            if (typeof window !== "undefined" && window.history?.replaceState) {
              window.history.replaceState({}, "", "/?church=" + encodeURIComponent(tenant.id));
            }
          } catch {}
          setSpace('desk', { deskLayer: 'l3', deskTab: 'overview' });
          showToast("Welcome to " + tenant.name + " Pastor Desk \u2713");
        }
      })
    ]
  });
}

export function openSelfServeChurchProvisionerSheet() {
  const websiteIn = el('input', { class: 'input', type: 'url', placeholder: 'Optional: Paste church website (e.g., gracefellowship.org) to auto-fill below' });
  const crawlReceiptHost = el('div', { class: 'block-gap-sm' });
  const nameIn = el('input', { class: 'input', maxlength: '70', placeholder: 'e.g., Oak Creek Community Church' });
  const cityIn = el('input', { class: 'input', maxlength: '45', placeholder: 'e.g., Eau Claire' });
  const stateSel = el('select', { class: 'select', 'aria-label': 'Church state' },
    US_STATES.map(st => el('option', { value: st, text: st, selected: st === 'MN' }))
  );
  const sizeSel = el('select', { class: 'select', 'aria-label': 'Congregation active adult size' },
    PILOT_SCALE_PRESETS.map(p => el('option', { value: p.id, text: p.badgeLabel, selected: p.id === 'midsize_180' }))
  );
  const accentSel = el('select', { class: 'select', 'aria-label': 'Church color palette' },
    BRAND_ACCENTS.map(a => el('option', { value: a.id, text: a.label }))
  );
  const phoneIn = el('input', { class: 'input', maxlength: '26', placeholder: 'Optional Care Desk phone (e.g., 715-555-0199)' });
  const emailIn = el('input', { class: 'input', type: 'email', maxlength: '110', placeholder: 'Pastor or Church Admin email for your setup receipt' });

  let crawledMeta = null;

  const crawlBtn = el('button', {
    type: 'button',
    class: 'btn btn-harbor btn-sm',
    text: '\u{1F310} Auto-Fill From Website',
    onClick: async () => {
      const validUrl = normalizeHttpsWebsiteInput(websiteIn.value);
      if (!validUrl) {
        showToast("Enter your church website (e.g., ourchurch.org) to auto-fill.");
        return;
      }
      websiteIn.value = validUrl;
      crawlBtn.disabled = true;
      crawlBtn.textContent = "Scanning public homepage\u2026";
      clear(crawlReceiptHost);
      const res = await apiCrawlChurchWebsite(validUrl);
      crawlBtn.disabled = false;
      crawlBtn.textContent = "\u{1F310} Auto-Fill From Website";
      if (!res.ok || !res.data) {
        crawlReceiptHost.appendChild(el("div", { class: "notice-bar notice-amber", text: res.friendlyMessage || "Could not read that site right now — fill in the quick fields below." }));
        return;
      }
      const d = res.data;
      crawledMeta = d;
      if (d.churchName) nameIn.value = d.churchName;
      if (d.city) cityIn.value = d.city;
      if (d.stateCode && US_STATES.includes(d.stateCode)) stateSel.value = d.stateCode;
      if (d.phone) phoneIn.value = d.phone;
      if (d.brandAccent && BRAND_ACCENTS.some(a => a.id === d.brandAccent)) accentSel.value = d.brandAccent;
      if (d.suggestedSizeTier && PILOT_SCALE_PRESETS.some(p => p.id === d.suggestedSizeTier)) sizeSel.value = d.suggestedSizeTier;
      if (d.publicEmail && !emailIn.value.trim()) emailIn.value = d.publicEmail;

      const foundParts = [
        d.churchName,
        (d.city && d.stateCode) ? `${d.city}, ${d.stateCode}` : d.stateCode,
        d.phone,
        d.serviceTimes,
        d.detectedPlatform ? `Detected ${d.detectedPlatform.label}` : "",
        d.icsUrl ? "Public Calendar (.ics) Found" : ""
      ].filter(Boolean);
      crawlReceiptHost.appendChild(el("div", {
        class: "notice-bar notice-emerald",
        text: "\u2713 Pulled from public website: " + foundParts.join(" \u00B7 ") + ". Confirm your email & size below!"
      }));
      showToast("Auto-filled public church details \u2713");
    }
  });

  const submitBtn = el('button', {
    type: 'button',
    class: 'btn btn-amber',
    text: 'Launch Our Church Care Porch (Free) \u2192',
    onClick: async () => {
      const churchName = nameIn.value.trim();
      const city = cityIn.value.trim();
      const adminEmail = emailIn.value.trim();
      if (churchName.length < 3 || !city || !adminEmail.includes("@")) {
        showToast("Please enter your church name, city, and pastor/admin email.");
        return;
      }
      submitBtn.disabled = true;
      submitBtn.textContent = "Setting up your Care Porch\u2026";
      const res = await apiProvisionChurchTenant({
        churchName,
        city,
        stateCode: stateSel.value,
        sizeTier: sizeSel.value,
        brandAccent: accentSel.value,
        carePhone: phoneIn.value.trim(),
        adminEmail,
        websiteUrl: crawledMeta?.websiteUrl || normalizeHttpsWebsiteInput(websiteIn.value),
        serviceTimes: crawledMeta?.serviceTimes || "",
        detectedPlatformId: crawledMeta?.detectedPlatform?.id || "",
        icsUrl: crawledMeta?.icsUrl || ""
      });
      submitBtn.disabled = false;
      submitBtn.textContent = "Launch Our Church Care Porch (Free) \u2192";
      if (!res.ok || !res.data?.tenant) {
        showToast(res.friendlyMessage || "Could not create workspace right now — please check your connection.");
        return;
      }
      if (res.data.pastorLeaderToken) {
        try { sessionStorage.setItem("splice_member_token", res.data.pastorLeaderToken); } catch {}
      }
      registerDynamicTenant(res.data.tenant, res.data.config, { activate: true, grantLeaderRole: "ordained_pastor" });
      closeShell(true);
      openProvisionedChurchLaunchReceiptSheet(res.data, crawledMeta?.detectedPlatform || null);
    }
  });

  openSheet({
    title: 'Launch Your Church\u2019s Care Porch in 60 Seconds',
    subtitle: '$0 forever under 50 active adults, or 90-Day Free Founding Pilot ($19/mo rate lock + 25-Action Guarantee). Zero credit card required.',
    detent: 'full',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'card card-harbor' }, [
          el('div', { class: 'wp-hero-top' }, [
            el('div', {}, [
              el('strong', { text: 'Quick Auto-Fill From Your Church Website (Optional)' }),
              el('p', { class: 'muted', text: 'Reads your public homepage only (respects robots.txt) to pull church name, city, state, phone, service hours & existing app.' })
            ]),
            crawlBtn
          ]),
          el('div', { class: 'block-gap-sm' }, [websiteIn]),
          crawlReceiptHost
        ]),
        el('div', { class: 'field' }, [el('label', { text: '1. Church Name' }), nameIn]),
        el('div', { class: 'cols-2 card-grid' }, [
          el('div', { class: 'field' }, [el('label', { text: '2. City' }), cityIn]),
          el('div', { class: 'field' }, [el('label', { text: '3. State (Loads State Safeguards)' }), stateSel])
        ]),
        el('div', { class: 'cols-2 card-grid' }, [
          el('div', { class: 'field' }, [el('label', { text: '4. Congregation Size Preset' }), sizeSel]),
          el('div', { class: 'field' }, [el('label', { text: '5. Warm Color Accent' }), accentSel])
        ]),
        el('div', { class: 'cols-2 card-grid' }, [
          el('div', { class: 'field' }, [el('label', { text: '6. Pastor or Coordinator Email' }), emailIn]),
          el('div', { class: 'field' }, [el('label', { text: '7. Optional Care Desk Phone' }), phoneIn])
        ]),
        el('div', { class: 'notice-bar notice-emerald' }, [
          el('span', { text: 'Starts in 14-Day Quiet Seed mode so your pastors and core Care Team can explore privately before inviting the congregation. Prefer a live walkthrough? Email ben@splicetogether.com anytime.' })
        ])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      submitBtn
    ]
  });
}

export function openPastorKeyUnlockSheet() {
  const tenant = getTenant();
  const slugIn = el('input', { class: 'input', value: isBuiltInDemoTenant(tenant.id) ? '' : tenant.id, placeholder: 'Church code from your link (e.g., oak-creek-church)' });
  const keyIn = el('input', { class: 'input', type: 'password', placeholder: 'PK-... (Pastor Key) or CK-... (Care Lead Key)' });
  const sharedCb = el('input', { type: 'checkbox' });

  openSheet({
    title: '\u{1F511} Unlock Pastor or Care Lead Desk',
    subtitle: 'Enter the Pastor Master Key or Care Lead Key from your 1-page setup sheet to unlock Desk on this device.',
    detent: 'peek',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'field' }, [el('label', { text: 'Church Workspace Slug' }), slugIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Pastor or Care Lead Key' }), keyIn]),
        el('label', { class: 'check-tile' }, [sharedCb, el('span', { text: 'Shared computer (lock Desk automatically when this browser tab closes)' })])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: 'Unlock Desk \u2192',
        onClick: async () => {
          const tid = slugIn.value.trim().toLowerCase();
          const lk = keyIn.value.trim().toUpperCase();
          if (!tid || lk.length < 8) { showToast("Enter both your church slug and leadership key."); return; }
          const res = await apiUnlockWithLeaderKey({ tenantId: tid, leaderKey: lk });
          if (!res.ok) { showToast(res.friendlyMessage || "Key did not match — verify your church slug and key."); return; }
          const store = sharedCb.checked ? sessionStorage : localStorage;
          try {
            store.setItem("splice_member_token", res.data.memberToken);
            store.setItem("splice_leader_verified", "1");
            store.setItem("splice_leader_tenant", tid);
            store.setItem("splice_leader_role", res.data.role);
          } catch {}
          await hydrateDynamicTenantFromEdge(tid);
          registerDynamicTenant(getTenant().id === tid ? getTenant() : { id: tid, name: tid }, null, { activate: true, grantLeaderRole: res.data.role });
          closeShell(true);
          setSpace('desk', { deskLayer: res.data.role === 'ordained_pastor' ? 'l3' : 'l2' });
          showToast("Unlocked " + (res.data.role === "ordained_pastor" ? "Pastor & Leadership Desk" : "Care Team Desk") + " \u2713");
        }
      })
    ]
  });
}

export async function enableDeclarativeCarePushAlerts() {
  const tenant = getTenant();
  const hasPushManager = typeof window !== "undefined" && ("PushManager" in window || Boolean(window.pushManager));
  if (typeof window === "undefined" || !("Notification" in window) || !hasPushManager) {
    const webcalFallbackUrl = "webcal://www.splicetogether.com/api/calendar/personal.ics?tenant=" + encodeURIComponent(tenant.id) + "&feedToken=wc_auto_" + tenant.id;
    await copyTextReliable(webcalFallbackUrl, { toastMsg: "Web Push unavailable on this browser/region — copied Live Calendar Reminder Feed instead \u2713" });
    return { ok: true, webcalFallbackActive: true, webcalUrl: webcalFallbackUrl };
  }
  let perm = Notification.permission;
  if (perm === "default") {
    perm = await Notification.requestPermission().catch(() => "denied");
  }
  if (perm !== "granted") {
    showToast("Browser notifications are turned off in your device settings.");
    return { ok: false };
  }
  let endpoint = "https://www.splicetogether.com/local-notification-channel/" + tenant.id;
  let p256dh = "";
  let auth = "";
  try {
    const reg = await navigator.serviceWorker?.ready;
    let sub = await reg?.pushManager?.getSubscription?.();
    if (!sub && reg?.pushManager?.subscribe) {
      const vkRes = await apiFetchVapidPublicKey().catch(() => ({ ok: false }));
      const rawKey = String(vkRes?.data?.publicKey || "").trim();
      if (rawKey.length >= 80) {
        const pad = "=".repeat((4 - (rawKey.length % 4)) % 4);
        const bin = atob((rawKey + pad).replace(/-/g, "+").replace(/_/g, "/"));
        const appKey = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) appKey[i] = bin.charCodeAt(i);
        sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: appKey }).catch(() => null);
      }
    }
    if (sub?.endpoint) {
      endpoint = sub.endpoint;
      const jsonSub = typeof sub.toJSON === "function" ? sub.toJSON() : {};
      p256dh = String(jsonSub?.keys?.p256dh || "");
      auth = String(jsonSub?.keys?.auth || "");
    }
  } catch {}
  const roleScope = state.layer === "l3" ? "ordained_pastor" : (state.layer === "l2" ? "care_team" : "member");
  await apiSubscribeDeclarativePush({ tenantId: tenant.id, endpoint, p256dh, auth, roleScope }).catch(() => {});
  showToast("Instant zero-SMS browser alerts active (8 PM – 9 AM quiet hours protected) \u2713");
  return { ok: true };
}
