/**
 * Splice™ v20.5.0 — Restored Hybrid Digital & Physical Visitor Welcome Package
 * Tier 3 Layer Companion Module (zero innerHTML, zero inline styles, 3-tier acyclic).
 * Connects Guest Porch selections directly to D1 `guest_welcomes.requested_gift`.
 */

import { el, clear, showToast } from '../core/dom.js';
import { getTenant, getConfig, updateTenantConfig } from '../core/state.js';
import { openSheet, closeShell } from '../core/shells.js';

export const WELCOME_PACKAGE_CATALOG = Object.freeze([
  {
    id: 'digital_starter',
    configKey: 'digitalDevotional',
    title: '7-Day Digital Starter Devotional & Audio',
    sub: 'Opens right now on your phone with optional Read-Aloud audio—no wait or pickup.'
  },
  {
    id: 'study_bible',
    configKey: 'studyBible',
    title: 'Everyday Study Bible (Print)',
    sub: 'Easy-to-read Bible in standard or large print—yours to keep as our gift.'
  },
  {
    id: 'devotional_journal',
    configKey: 'devotionalJournal',
    title: '30-Day Printed Devotional & Reading Plan',
    sub: 'Short 5-minute daily readings and space for quiet reflection.'
  },
  {
    id: 'welcome_tote_coffee',
    configKey: 'welcomeTote',
    title: 'Church Welcome Tote & Local Coffee Card',
    sub: 'A warm local neighborhood welcome bag from our church family.'
  },
  {
    id: 'bless_food_shelf',
    configKey: 'charityHonorGift',
    title: 'Bless Local Food Shelf in My Honor',
    sub: 'Prefer zero physical items? We direct a Welcome Fund pantry gift in your honor.'
  }
]);

const SEVEN_DAY_DEVOTIONAL = Object.freeze([
  {
    day: 'Day 1 · Unhurried Rest',
    scriptureRef: 'Matthew 11:28–30',
    paraphrase: 'Jesus invites the weary and heavy-burdened to step out of religious performance and find real rest for their souls alongside Him.',
    reflection: 'Walking into a church—or returning after time away—takes quiet courage. God never meets an honest step toward Him with impatience; you are invited to breathe and move at a steady, honest pace.',
    prayer: 'Lord, quiet the noise of this week and help me rest in Your kindness today. Amen.'
  },
  {
    day: 'Day 2 · Seen & Known',
    scriptureRef: 'Psalm 139:1–5',
    paraphrase: 'Before a single word is on our tongue, the Lord knows our sitting down, our rising up, and every hidden weight we carry.',
    reflection: 'You never have to pretend everything is fine on a Sunday porch. Real Christian community starts where pretending stops.',
    prayer: 'Father, thank You for seeing every detail of my household and meeting us with steadiness. Amen.'
  },
  {
    day: 'Day 3 · Grace Over Perfection',
    scriptureRef: 'Ephesians 2:8–9',
    paraphrase: 'Salvation and belonging with God come as an unearned gift of grace through faith—never a trophy earned by human effort.',
    reflection: 'Church is not a museum for people who have life figured out; it is a hospital and a dinner table for neighbors learning to trust God together.',
    prayer: 'Jesus, thank You that Your grace is a gift I receive rather than a test I have to pass. Amen.'
  },
  {
    day: 'Day 4 · Strength for Today’s Margin',
    scriptureRef: 'Psalm 46:1',
    paraphrase: 'God remains an ever-present refuge and steady strength right in the middle of uncertain seasons.',
    reflection: 'You do not have to solve next month today. Ask God simply for today’s bread, today’s wisdom, and one faithful next step.',
    prayer: 'Lord, be our refuge in every practical detail our family faces today. Amen.'
  },
  {
    day: 'Day 5 · Carrying Burdens Together',
    scriptureRef: 'Galatians 6:2',
    paraphrase: 'Believers fulfill the way of Christ when we shoulder one another’s everyday burdens with humility and care.',
    reflection: 'Healthy community goes both ways—across a lifetime, every household has seasons to lend a hand and seasons to receive a hot meal on the porch.',
    prayer: 'God, give me humility to receive kindness and eyes to notice one neighbor I can encourage. Amen.'
  },
  {
    day: 'Day 6 · Honest Questions Welcome',
    scriptureRef: 'Mark 9:24',
    paraphrase: 'A desperate father cried out honestly to Jesus: I believe—help my unbelief! And Jesus met him with compassion.',
    reflection: 'Doubt and honest questions do not disqualify you from exploring faith; bringing them straight to Jesus is often where deeper trust begins.',
    prayer: 'Jesus, meet me in my honest questions and grow steady faith in my heart. Amen.'
  },
  {
    day: 'Day 7 · A Seat at the Table',
    scriptureRef: 'Romans 15:7',
    paraphrase: 'Welcome one another warmly, just as Christ has welcomed you, for the glory of God.',
    reflection: 'Whether your next step is reading a Gospel chapter, asking a pastor a question over coffee, or sitting quietly next Sunday, there is a place at the table for you.',
    prayer: 'Lord, guide my steps as I walk forward in faith and community. Amen.'
  }
]);

export function getEnabledWelcomePackages(cfg = getConfig()) {
  const wk = cfg.welcomeKitOptions || {};
  return WELCOME_PACKAGE_CATALOG.filter(item => wk[item.configKey] !== false);
}

export function openInstantDigitalWelcomeKitSheet({ pickupCode = '' } = {}) {
  const tenant = getTenant();
  const cfg = getConfig();
  const deskLabel = cfg.welcomeTableLabel || 'Lobby Welcome Table';
  let activeDayIdx = 0;
  let speaking = false;
  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const stopAudio = () => {
    if (canSpeak) {
      try { window.speechSynthesis.cancel(); } catch { /* ignore */ }
    }
    speaking = false;
  };

  const dayPills = el('div', { class: 'chip-row', role: 'tablist', 'aria-label': '7-Day Starter Devotional' });
  const dayStage = el('div', { class: 'brief-box block-gap-sm' });

  const listenBtn = canSpeak
    ? el('button', {
        type: 'button',
        class: 'btn btn-harbor btn-sm',
        text: 'Read Day Aloud',
        onClick: () => {
          if (speaking) {
            stopAudio();
            listenBtn.textContent = 'Read Day Aloud';
            return;
          }
          stopAudio();
          const cur = SEVEN_DAY_DEVOTIONAL[activeDayIdx] || SEVEN_DAY_DEVOTIONAL[0];
          const utter = new SpeechSynthesisUtterance(
            `${cur.day}. Scripture reading: ${cur.scriptureRef}. ${cur.paraphrase} Reflection: ${cur.reflection} Prayer: ${cur.prayer}`
          );
          utter.rate = 0.93;
          utter.onend = () => { speaking = false; if (listenBtn.isConnected) listenBtn.textContent = 'Read Day Aloud'; };
          utter.onerror = () => { speaking = false; if (listenBtn.isConnected) listenBtn.textContent = 'Read Day Aloud'; };
          speaking = true;
          listenBtn.textContent = 'Stop Audio';
          window.speechSynthesis.speak(utter);
        }
      })
    : null;

  const drawDay = () => {
    clear(dayPills);
    SEVEN_DAY_DEVOTIONAL.forEach((d, idx) => {
      const on = idx === activeDayIdx;
      dayPills.appendChild(el('button', {
        type: 'button',
        class: 'chip-btn',
        role: 'tab',
        'aria-selected': String(on),
        'aria-pressed': String(on),
        text: `Day ${idx + 1}`,
        onClick: () => {
          stopAudio();
          if (listenBtn) listenBtn.textContent = 'Read Day Aloud';
          activeDayIdx = idx;
          drawDay();
        }
      }));
    });

    clear(dayStage);
    const cur = SEVEN_DAY_DEVOTIONAL[activeDayIdx] || SEVEN_DAY_DEVOTIONAL[0];
    dayStage.append(
      el('div', { class: 'stack-row' }, [
        el('strong', { text: cur.day }),
        el('span', { class: 'badge badge-emerald', text: cur.scriptureRef })
      ]),
      el('p', { class: 'block-gap-sm', text: cur.paraphrase }),
      el('p', { class: 'muted', text: cur.reflection }),
      el('div', { class: 'script-quote block-gap-sm' }, [
        el('strong', { text: 'Quiet Prayer: ' }),
        el('span', { text: cur.prayer })
      ])
    );
  };
  drawDay();

  openSheet({
    title: `${tenant.name} — Digital Welcome Kit & 7-Day Devotional`,
    subtitle: 'Unhurried 30-day welcome, coffee table invite & 7-day devotional — works offline anytime',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        pickupCode
          ? el('div', { class: 'notice-bar notice-emerald' }, [
              el('strong', { text: `Welcome Package Code (${pickupCode}): ` }),
              el('span', { text: `Show this code at the ${deskLabel} anytime—no pitch or paperwork.` })
            ])
          : null,
        el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: 'What Sundays & Family Safety Look Like Here' }),
            el('p', {
              class: 'muted',
              text: 'Come as you are, sit anywhere comfortable, and move at your own pace. All kids and youth helpers pass background checks and always serve in pairs of two adults, and guests are protected by our 30-Day No-Ask Promise.'
            })
          ])
        ]),
        el('strong', { class: 'block-gap-sm', text: '7-Day "Everyday Grace" Starter Devotional & Scripture Readings' }),
        dayPills,
        dayStage
      ].filter(Boolean))
    ],
    footerNodes: [
      listenBtn,
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Close Kit',
        onClick: () => {
          stopAudio();
          closeShell(true);
        }
      })
    ].filter(Boolean)
  });
}

/**
 * Mounts the interactive Visitor Welcome Package builder inside `renderGuestPorch` (`app.js`)
 * and returns `{ buildGiftSummaryString, openPostSubmitKitIfRequested }`.
 */
export function createGuestWelcomePackageSelector() {
  const cfg = getConfig();
  const enabledPkgs = getEnabledWelcomePackages(cfg);
  const selectedIds = new Set(['digital_starter']);
  let bibleFormat = 'Standard Print';
  let includeKidsBible = false;
  let deliveryMode = 'digital_only';

  const pkgGrid = el('div', { class: 'check-grid block-gap-sm' });
  const optionsWrap = el('div', { class: 'data-list block-gap-sm' });
  const porchAddrIn = el('input', {
    class: 'input',
    maxlength: '90',
    placeholder: 'Street address for contactless porch drop or mail (auto-erases in 7 days)'
  });

  const hasPhysicalSelection = () =>
    [...selectedIds].some(id => id !== 'digital_starter' && id !== 'bless_food_shelf');

  const drawOptions = () => {
    clear(optionsWrap);

    if (selectedIds.has('study_bible')) {
      const fmtSel = el('select', { class: 'select', 'aria-label': 'Study Bible print format' }, [
        el('option', { value: 'Standard Print', text: 'Everyday Study Bible — Standard Print', selected: bibleFormat === 'Standard Print' }),
        el('option', { value: 'Large Print', text: 'Everyday Study Bible — Easy-Read Large Print', selected: bibleFormat === 'Large Print' })
      ]);
      fmtSel.addEventListener('change', () => { bibleFormat = fmtSel.value; });

      const kidsCb = el('input', { type: 'checkbox', checked: includeKidsBible });
      kidsCb.addEventListener('change', () => { includeKidsBible = kidsCb.checked; });

      optionsWrap.appendChild(el('div', { class: 'cols-2 card-grid' }, [
        el('div', { class: 'field' }, [el('label', { text: 'Bible Format Preference' }), fmtSel]),
        cfg.welcomeKitOptions?.kidsBible !== false
          ? el('label', { class: 'check-tile' }, [
              kidsCb,
              el('span', { text: 'Include a Kids Illustrated Bible for our household (zero child names needed)' })
            ])
          : null
      ].filter(Boolean)));
    }

    if (hasPhysicalSelection()) {
      if (deliveryMode === 'digital_only') deliveryMode = 'welcome_table';
      const deskLabel = cfg.welcomeTableLabel || 'Lobby Welcome Table';
      const delivSel = el('select', { class: 'select', 'aria-label': 'How would you like to receive your welcome gift?' }, [
        el('option', { value: 'welcome_table', text: `1. Pick up at ${deskLabel} today (quick pickup code)`, selected: deliveryMode === 'welcome_table' }),
        el('option', { value: 'porch_drop', text: '2. Contactless porch-drop or mail this week (7-day address auto-erase)', selected: deliveryMode === 'porch_drop' })
      ]);
      delivSel.addEventListener('change', () => {
        deliveryMode = delivSel.value;
        drawOptions();
      });

      optionsWrap.appendChild(el('div', { class: 'field' }, [
        el('label', { text: 'How Would You Like to Receive Your Gift?' }),
        delivSel
      ]));

      if (deliveryMode === 'porch_drop') {
        optionsWrap.appendChild(el('div', { class: 'field' }, [
          el('label', { text: 'Delivery Address (Visible Only to Welcome Lead · Auto-Erases in 7 Days)' }),
          porchAddrIn
        ]));
      }
    } else {
      deliveryMode = 'digital_only';
    }
  };

  const drawPackages = () => {
    clear(pkgGrid);
    for (const pkg of enabledPkgs) {
      const on = selectedIds.has(pkg.id);
      pkgGrid.appendChild(el('button', {
        type: 'button',
        class: on ? 'profile-tile tile-selected' : 'profile-tile',
        'aria-pressed': String(on),
        onClick: () => {
          if (on) selectedIds.delete(pkg.id);
          else {
            if (pkg.id === 'bless_food_shelf') {
              selectedIds.delete('welcome_tote_coffee');
            }
            selectedIds.add(pkg.id);
          }
          drawPackages();
          drawOptions();
        }
      }, [
        el('strong', { text: `${on ? '✓ ' : '+ '}${pkg.title}` }),
        el('span', { class: 'muted', text: pkg.sub })
      ]));
    }
  };

  drawPackages();
  drawOptions();

  const cardNode = el('div', { class: 'brief-box block-gap-md', id: 'guest-welcome-kit-box' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('strong', { text: 'Optional Free Welcome Package (Physical & Digital)' }),
        el('p', { class: 'muted', text: 'Request a Bible, printed devotional, instant 7-day digital reader, or food-shelf gift in your honor.' })
      ]),
      el('button', {
        type: 'button',
        class: 'btn btn-harbor btn-sm',
        text: 'Open Digital Kit Now →',
        onClick: () => openInstantDigitalWelcomeKitSheet()
      })
    ]),
    pkgGrid,
    optionsWrap
  ]);

  function buildGiftSummaryString(selectedIntent = 'Save a Seat', noteText = '') {
    const parts = [selectedIntent];
    const labels = [];
    if (selectedIds.has('study_bible')) {
      labels.push(bibleFormat === 'Large Print' ? 'Bible(LP)' : 'Bible');
      if (includeKidsBible) labels.push('+KidsBible');
    }
    if (selectedIds.has('devotional_journal')) labels.push('30dDevo');
    if (selectedIds.has('welcome_tote_coffee')) labels.push('Tote');
    if (selectedIds.has('bless_food_shelf')) labels.push('FoodShelfHonor');
    if (selectedIds.has('digital_starter') && !labels.length) labels.push('DigitalKit');

    if (labels.length) {
      const modeTag = hasPhysicalSelection()
        ? (deliveryMode === 'porch_drop' ? '@Porch' : '@Table')
        : '';
      parts.push(`Gift:${labels.join('+')}${modeTag}`);
    }
    if (deliveryMode === 'porch_drop' && porchAddrIn.value.trim()) {
      parts.push(`Drop:${porchAddrIn.value.trim().slice(0, 32)}`);
    } else if (noteText) {
      parts.push(noteText.slice(0, 36));
    }
    return parts.join(' · ').slice(0, 80);
  }

  function openPostSubmitKitIfRequested() {
    const code = hasPhysicalSelection() && deliveryMode === 'welcome_table'
      ? `W-${10 + Math.floor(Math.random() * 89)}`
      : '';
    if (selectedIds.has('digital_starter') || code) {
      openInstantDigitalWelcomeKitSheet({ pickupCode: code });
    }
  }

  return {
    node: cardNode,
    validateDelivery: () => {
      if (hasPhysicalSelection() && deliveryMode === 'porch_drop' && !porchAddrIn.value.trim()) {
        showToast('Please enter a street address for your porch-drop gift, or choose Welcome Table pickup.');
        return false;
      }
      return true;
    },
    buildGiftSummaryString,
    openPostSubmitKitIfRequested
  };
}

/**
 * L3 Church Setup Card: Configure Physical & Digital Visitor Welcome Package Inventory
 */
export function renderWelcomePackageSetupCard(container) {
  const cfg = getConfig();
  const wk = {
    digitalDevotional: true,
    studyBible: true,
    kidsBible: true,
    devotionalJournal: true,
    welcomeTote: true,
    charityHonorGift: true,
    ...(cfg.welcomeKitOptions || {})
  };

  const deskIn = el('input', {
    class: 'input',
    maxlength: '48',
    value: cfg.welcomeTableLabel || 'Lobby Welcome Table',
    placeholder: 'e.g., Lobby Welcome Table, Front Porch Tent, Next-Steps Desk'
  });

  const toggles = [
    { key: 'digitalDevotional', label: 'Instant 7-Day Digital Devotional & Read-Aloud Audio' },
    { key: 'studyBible', label: 'Everyday Study Bible (Standard & Large-Print Options)' },
    { key: 'kidsBible', label: 'Kids Illustrated Bible Add-On Checkbox for Visiting Families' },
    { key: 'devotionalJournal', label: 'Printed 30-Day Devotional Journal & Reading Plan' },
    { key: 'welcomeTote', label: 'Church Welcome Tote / Local Coffee Card' },
    { key: 'charityHonorGift', label: '"Bless Local Food Shelf in My Honor" Option' }
  ];

  const boxMap = {};
  const grid = el('div', { class: 'check-grid block-gap-sm' }, toggles.map(t => {
    const cb = el('input', { type: 'checkbox', checked: wk[t.key] !== false });
    boxMap[t.key] = cb;
    return el('label', { class: 'check-tile' }, [cb, el('span', { text: t.label })]);
  }));

  container.appendChild(el('div', { class: 'card card-emerald card-spaced', id: 'l3-welcome-kit-setup' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'Sunday Visitor Welcome Package (Physical & Digital Gifts)' }),
        el('p', {
          class: 'muted',
          text: 'Choose which complimentary Bibles, devotionals, or neighbor-impact gifts guests can request on your Sunday Welcome card.'
        })
      ]),
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: 'Preview Digital Kit',
        onClick: () => openInstantDigitalWelcomeKitSheet({ pickupCode: 'W-24' })
      })
    ]),
    grid,
    el('div', { class: 'field block-gap-sm' }, [
      el('label', { text: 'In-Person Pickup Location Name' }),
      deskIn
    ]),
    el('div', { class: 'stack-row block-gap-sm' }, [
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: 'Save Welcome Package Menu ✓',
        onClick: () => {
          const nextOpts = {};
          for (const [k, cb] of Object.entries(boxMap)) nextOpts[k] = cb.checked;
          updateTenantConfig({
            welcomeTableLabel: deskIn.value.trim() || 'Lobby Welcome Table',
            welcomeKitOptions: nextOpts
          });
          showToast('Visitor Welcome Package menu updated.');
        }
      })
    ])
  ]));
}
