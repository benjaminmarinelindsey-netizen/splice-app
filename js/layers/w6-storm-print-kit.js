/**
 * Splice\u2122 v23.0.0 \u2014 Wave 6 Offline County Storm Pack & Printable 3-Format Sunday Pew / Fridge Launch Kit
 */
import { el, clear, showToast, nativeShareOrCopy } from '../core/dom.js';
import { state, getTenant, getConfig, getActiveStateCode, isPlaceholderPhone } from '../core/state.js';
import { idbGet, idbSet } from '../core/storage-idb.js';
import { openQuickCard } from '../core/shells.js';

export const OFFLINE_STORM_PACK_KEY = 'splice_v230_offline_storm_pack';

export function buildOfflineCountyStormPack() {
  const tenant = getTenant();
  const cfg = getConfig();
  const stCode = getActiveStateCode();
  const pack = {
    tenantId: tenant.id,
    churchName: tenant.name,
    stateCode: stCode,
    zipCode: cfg.zipCode || tenant.zipCode || "",
    carePhone: isPlaceholderPhone(tenant.carePhone) ? "Call 211 / Local Care Lead" : tenant.carePhone,
    warmingHubStatus: cfg.resilienceHubOpen ? "OPEN (Warming & Device Charging)" : "Standby (Check With Care Lead)",
    savedAt: new Date().toISOString(),
    steps: [
      { label: "1. Immediate Life Safety & Power Lines", detail: "Call 911 for downed lines, gas odor, or medical danger. Run portable generators strictly outdoors 20+ feet from doors, windows, and garages." },
      { label: "2. Medical Power & Senior Check (First 2 Hours)", detail: "Check nearby seniors and households relying on oxygen concentrators, CPAP, refrigerated insulin, or power wheelchairs." },
      { label: "3. Freeze & Sump Protection", detail: "During winter outages, open cabinet doors under sinks, let faucets drip slightly, and check basement sump backups." },
      { label: "4. Church Warming Hub & Regional Lines", detail: tenant.name + " Hub: " + (cfg.resilienceHubOpen ? "OPEN" : "Standby") + " \u00B7 Care Desk: " + tenant.carePhone + " \u00B7 Community Resources: Dial 211 \u00B7 Crisis Lifeline: Dial 988." }
    ]
  };
  idbSet(OFFLINE_STORM_PACK_KEY, pack);
  return pack;
}

export function openOfflineStormPackSheet() {
  const pack = idbGet(OFFLINE_STORM_PACK_KEY, null) || buildOfflineCountyStormPack();
  openQuickCard({
    title: pack.churchName + " \u2014 72-Hour Storm & Outage Pocket Guide",
    subtitle: "Saved on this device (" + pack.stateCode + " \u00B7 ZIP " + pack.zipCode + ") \u2014 works with zero cell signal.",
    printable: true,
    wakeLock: true,
    items: pack.steps
  });
}

export function renderOfflineStormPackCard(container) {
  if (!container) return;
  const card = el('section', { class: 'card card-harbor card-spaced' });
  const draw = () => {
    clear(card);
    const saved = idbGet(OFFLINE_STORM_PACK_KEY, null);
    const queuedCount = Number(state.offlineQueueCount || 0);
    card.append(
      el('div', { class: 'wp-hero-top' }, [
        el('div', {}, [
          el('h2', { text: '72-Hour Offline Storm & Outage Pocket Pack' }),
          el('p', { class: 'muted', text: 'Saves local shelter steps, 20-ft outdoor generator safety, senior medical-power check cues, and 211/988 numbers directly on your phone for blackouts.' })
        ]),
        saved
          ? el('span', { class: 'badge badge-emerald', text: 'Saved Offline \u2713' + (queuedCount > 0 ? (' \u00B7 ' + queuedCount + ' Queued') : '') })
          : el('span', { class: 'badge badge-amber', text: 'Tap to Cache Offline' })
      ]),
      el('div', { class: 'stack-row block-gap-sm' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: saved ? 'Open Offline Storm Guide' : 'Save 72-Hr Storm Pack to Phone \u2713',
          onClick: () => {
            buildOfflineCountyStormPack();
            draw();
            openOfflineStormPackSheet();
          }
        }),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'Refresh Offline Copy',
          onClick: () => { buildOfflineCountyStormPack(); draw(); showToast("Offline storm guide refreshed on this device \u2713"); }
        })
      ])
    );
  };
  draw();
  container.appendChild(card);
}

export function openPrintableLaunchKitSheet(format = "pew") {
  const tenant = getTenant();
  const pewUrl = "https://www.splicetogether.com/?mode=pew";
  const careUrl = "https://www.splicetogether.com/";
  const phoneLine = isPlaceholderPhone(tenant.carePhone) ? "Ask any Welcome Host or Pastor (update Care Desk phone in Church Setup)" : tenant.carePhone;

  const templates = {
    pew: {
      title: tenant.name + " \u2014 Sunday Pew & Seat-Back Welcome Card",
      subtitle: "Print 4-up on cardstock \u00B7 15-Second Guest & Prayer Card (Zero App Download Required)",
      items: [
        { label: "Glad You Are Here Today", detail: "Scan or visit " + pewUrl + " to say hello, share a prayer request, or ask for a practical hand in 15 seconds." },
        { label: "Our 30-Day No-Ask Promise", detail: "One real person from " + tenant.name + " will say hello personally \u2014 zero automated mailing lists and zero giving or volunteer pressure." },
        { label: "Prefer to Call Directly?", detail: "Care Desk: " + phoneLine + " \u00B7 Invite Code for Members: " + (tenant.inviteCode || "WESTBRIDGE-CARE") }
      ]
    },
    bulletin: {
      title: tenant.name + " \u2014 Sunday Bulletin & Church App Insert",
      subtitle: "Ready-to-paste announcement for Sunday bulletins, slides, or Church Center / Subsplash",
      items: [
        { label: "Need a Practical Hand or Prayer This Week?", detail: "Meals after a hospital stay, outdoor & storm help, clinic rides, or a private conversation with a pastor: visit " + careUrl },
        { label: "Have 20 Minutes Along Your Way?", detail: "Set your pace and share past work or everyday skills on My House \u2014 pause anytime during busy weeks." },
        { label: "Church Invite Code", detail: (tenant.inviteCode || "WESTBRIDGE-CARE") + " \u00B7 Care Desk: " + phoneLine }
      ]
    },
    fridge: {
      title: tenant.name + " \u2014 Large-Print Senior & Home Fridge Card",
      subtitle: "18pt high-contrast print layout for refrigerators and homebound visit folders",
      items: [
        { label: "1. Church Care & Meal Desk", detail: phoneLine + " (Meals, rides, outdoor & storm help, porch check-ins & prayer)" },
        { label: "2. Urgent & Community Lifelines", detail: "Medical / Fire Emergency: 911 \u00B7 Crisis & Suicide Lifeline: 988 (Veterans Press 1) \u00B7 Local Transit & Utilities: 211" },
        { label: "3. Online Care Porch (For Family & Helpers)", detail: careUrl + " \u00B7 Anonymous until a neighbor claims your request." }
      ]
    }
  };

  const chosen = templates[format] || templates.pew;
  openQuickCard({
    title: chosen.title,
    subtitle: chosen.subtitle,
    printable: true,
    wakeLock: true,
    qrUrl: format === "pew" ? pewUrl : careUrl,
    qrCaption: format === "pew" ? "Scan from the pew \u2014 15-second Sunday hello or prayer request" : "Scan with phone camera to open your church Care Porch",
    sharePayload: { title: chosen.title, text: chosen.items.map(i => i.label + ": " + i.detail).join("\n"), url: format === "pew" ? pewUrl : careUrl },
    items: chosen.items
  });
}

export function renderPrintablePewAndFridgeKitCard(container) {
  if (!container) return;
  const tenant = getTenant();
  container.appendChild(el('section', { class: 'card card-amber card-spaced' }, [
    el('div', { class: 'wp-hero-top' }, [
      el('div', {}, [
        el('h2', { text: 'Printable 3-Option Launch Pack (Pew Card, Bulletin & Senior Fridge Sheet)' }),
        el('p', { class: 'muted', text: 'Print clean paper cards for Sunday pews and senior refrigerators \u2014 navigation chrome hides automatically when you click Print Card.' })
      ]),
      el('span', { class: 'badge badge-emerald', text: 'Print-Ready' })
    ]),
    el('div', { class: 'stack-row block-gap-sm' }, [
      el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: '1. Print Pew Welcome Card', onClick: () => openPrintableLaunchKitSheet('pew') }),
      el('button', { type: 'button', class: 'btn btn-harbor btn-sm', text: '2. Print Bulletin Insert', onClick: () => openPrintableLaunchKitSheet('bulletin') }),
      el('button', { type: 'button', class: 'btn btn-emerald btn-sm', text: '3. Print Large-Print Fridge Sheet', onClick: () => openPrintableLaunchKitSheet('fridge') }),
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: 'Copy ?mode=pew Link',
        onClick: () => nativeShareOrCopy({ title: tenant.name + " Sunday Welcome", text: "15-Second Sunday Welcome & Prayer Card:", url: "https://www.splicetogether.com/?mode=pew" })
      })
    ])
  ]));
}
