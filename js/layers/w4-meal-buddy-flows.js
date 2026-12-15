/**
 * Splice\u2122 v23.0.0 \u2014 Wave 4 Good Samaritan $0 Meal Hygiene, FDA Top-9 Allergen Tags & 2-Hour Extra-Dinner Share
 */
import { el, clear, showToast, recordReversibleAction } from '../core/dom.js';
import { getTenant, getAreaLabel } from '../core/state.js';
import { idbGet, idbSet } from '../core/storage-idb.js';
import { openSheet, openQuickCard, closeShell } from '../core/shells.js';
import { detectPeerOvershare } from '../services/safety.js';

const EXTRA_DINNER_KEY = 'splice_v230_extra_dinner_posts';
export const EXTRA_DINNER_TTL_MS = 2 * 60 * 60 * 1000;

export const FDA_TOP_NINE_ALLERGENS = Object.freeze([
  'Milk / Dairy', 'Eggs', 'Fish', 'Shellfish', 'Tree Nuts', 'Peanuts', 'Wheat / Gluten', 'Soy', 'Sesame'
]);

const PRICE_OR_PAYMENT_RE = /(?:\$\s*[1-9]|\b(?:venmo|cashapp|cash\s*app|zelle|paypal|for\s+sale|buy\s+now|tip\s+jar)\b)/i;
const UNSAFE_FOOD_RE = /\b(?:raw\s+milk|unpasteurized|alcohol|wine|beer|liquor|home[-\s]?canned\s+meat)\b/i;

export function validateGoodSamaritanMealOffer({
  dishTitle = "",
  ingredientsNote = "",
  isFreeGiftConfirmed = false,
  safeTempConfirmed = false,
  allergensChecked = false
} = {}) {
  const combined = String(dishTitle || "") + " " + String(ingredientsNote || "");
  if (!String(dishTitle || "").trim()) return { ok: false, error: "missing_dish_title" };
  if (PRICE_OR_PAYMENT_RE.test(combined)) return { ok: false, error: "must_be_zero_dollar_gift" };
  if (UNSAFE_FOOD_RE.test(combined)) return { ok: false, error: "restricted_food_item" };
  const overshare = detectPeerOvershare(combined, { maxChars: 180 });
  if (overshare.flagged) return { ok: false, error: "privacy_overshare" };
  if (!isFreeGiftConfirmed) return { ok: false, error: "free_gift_attestation_required" };
  if (!safeTempConfirmed) return { ok: false, error: "safe_temp_attestation_required" };
  if (!allergensChecked) return { ok: false, error: "allergen_review_required" };
  return { ok: true };
}

export function isExtraDinnerActive(post, nowMs = Date.now()) {
  if (!post || post.status === "claimed" || post.status === "expired") return false;
  const exp = Number(post.expiresAtMs || 0);
  return exp > nowMs;
}

export function openGoodSamaritanDishLabelCard({ dishTitle, freeFrom = [], contains = [], holdMode = "Chilled (40\u00B0F or colder)", reheatNote = "Bake covered at 350\u00B0F for 20 min" }) {
  openQuickCard({
    title: "Porch Meal Safety & Dish Label",
    subtitle: getTenant().name + " \u00B7 $0 Neighbor Gift \u00B7 No Dish Return Needed",
    printable: true,
    items: [
      { label: "Dish Prepared Today", detail: dishTitle },
      { label: "FDA Top-9 Allergens Present", detail: contains.length ? contains.join(", ") : "None of the Top-9 FDA allergens marked" },
      { label: "Confirmed Free From", detail: freeFrom.length ? freeFrom.join(", ") : "Standard home kitchen" },
      { label: "Holding Temp & Reheat Tip", detail: holdMode + " \u00B7 " + reheatNote }
    ]
  });
}

export function openShareExtraDinnerSheet(onPosted) {
  const titleIn = el('input', { class: 'input', maxlength: '80', placeholder: 'e.g., 2 Portions Homemade Chicken Wild Rice Soup & Bread' });
  const reheatIn = el('input', { class: 'input', maxlength: '90', placeholder: 'e.g., Chilled in disposable container \u2014 warm gently on stove' });
  const selectedAllergens = new Set();
  const allergenWrap = el('div', { class: 'wp-chip-grid' });

  const paintAllergens = () => {
    clear(allergenWrap);
    for (const alg of FDA_TOP_NINE_ALLERGENS) {
      const has = selectedAllergens.has(alg);
      allergenWrap.appendChild(el('button', {
        type: 'button',
        class: 'chip-btn chip-compact' + (has ? ' is-active' : ''),
        text: has ? ('Contains: ' + alg) : alg,
        onClick: () => { if (has) selectedAllergens.delete(alg); else selectedAllergens.add(alg); paintAllergens(); }
      }));
    }
  };
  paintAllergens();

  const freeCb = el('input', { type: 'checkbox' });
  const tempCb = el('input', { type: 'checkbox' });
  const revCb = el('input', { type: 'checkbox' });

  openSheet({
    title: 'Made Extra Dinner Tonight ($0 Neighbor Share)',
    subtitle: 'Auto-expires in 2 hours so food stays fresh, safe, and pressure-free under Good Samaritan gift standards.',
    detent: 'full',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'field' }, [el('label', { text: 'What You Cooked Extra Of (No Street Address Needed)' }), titleIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Tap Any Top-9 Allergens Present in This Dish' }), allergenWrap]),
        el('div', { class: 'field' }, [el('label', { text: 'Storage & Reheat Note (Disposable Container Recommended)' }), reheatIn]),
        el('label', { class: 'check-tile' }, [tempCb, el('span', { text: 'Prepared cleanly today and held safely cold (40\u00B0F or below) or hot (140\u00B0F or above).' })]),
        el('label', { class: 'check-tile' }, [revCb, el('span', { text: 'I reviewed the Top-9 allergen buttons above accurately (including sesame, nuts, dairy, wheat & soy).' })]),
        el('label', { class: 'check-tile' }, [freeCb, el('span', { text: 'Home-kitchen church hospitality ministry ($0 free gift under 42 U.S.C. \u00A7 1791 & Minn. Stat. \u00A7 157.22; for Severe Anaphylaxis / Celiac households, use Factory-Sealed Store Items Only).' })])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: 'Post 2-Hour Porch Share \u2713',
        onClick: () => {
          const check = validateGoodSamaritanMealOffer({
            dishTitle: titleIn.value,
            ingredientsNote: reheatIn.value,
            isFreeGiftConfirmed: freeCb.checked,
            safeTempConfirmed: tempCb.checked,
            allergensChecked: revCb.checked
          });
          if (!check.ok) {
            const msgMap = {
              missing_dish_title: "Please enter the dish name first.",
              must_be_zero_dollar_gift: "Neighbor meals on Splice must be 100% free ($0) with no payment links.",
              restricted_food_item: "Unpasteurized items and alcohol cannot be posted.",
              privacy_overshare: "Please omit street addresses or phone numbers in the public title.",
              free_gift_attestation_required: "Please confirm the $0 free neighbor gift box.",
              safe_temp_attestation_required: "Please confirm safe kitchen prep and holding temperature.",
              allergen_review_required: "Please confirm you reviewed the Top-9 allergen list."
            };
            showToast(msgMap[check.error] || "Please complete all three safety checks.");
            return;
          }
          const now = Date.now();
          const post = {
            id: "meal2h_" + now,
            dishTitle: titleIn.value.trim(),
            reheatNote: reheatIn.value.trim() || "Disposable container \u00B7 Ready for porch pickup",
            containsAllergens: [...selectedAllergens],
            area: getAreaLabel(),
            createdAtMs: now,
            expiresAtMs: now + EXTRA_DINNER_TTL_MS,
            status: "open"
          };
          const cur = (idbGet(EXTRA_DINNER_KEY, []) || []).filter(p => isExtraDinnerActive(p, now));
          cur.unshift(post);
          idbSet(EXTRA_DINNER_KEY, cur.slice(0, 10));
          closeShell(true);
          if (typeof onPosted === "function") onPosted();
          showToast("2-hour $0 Extra-Dinner share posted \u2713");
        }
      })
    ]
  });
}

export function renderGoodSamaritanMealShareCard(container) {
  if (!container) return;
  const card = el('section', { class: 'card card-amber card-spaced' });

  const draw = () => {
    clear(card);
    const now = Date.now();
    const activePosts = (idbGet(EXTRA_DINNER_KEY, []) || []).filter(p => isExtraDinnerActive(p, now));

    card.append(
      el('div', { class: 'wp-hero-top' }, [
        el('div', {}, [
          el('h2', { text: 'Made Extra Dinner Tonight \u00B7 2-Hour $0 Neighbor Share' }),
          el('p', { class: 'muted', text: 'Cooked a double batch of soup or casserole? Share extra portions free ($0) with Top-9 allergen labels \u2014 posts auto-expire in 2 hours.' })
        ]),
        el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: '+ Share Extra Dinner', onClick: () => openShareExtraDinnerSheet(draw) })
      ])
    );

    if (!activePosts.length) {
      card.appendChild(el('p', { class: 'muted block-gap-sm', text: 'No live 2-hour extra-dinner posts right now \u2014 tap + Share Extra Dinner anytime you cook extra.' }));
      return;
    }

    const list = el('div', { class: 'data-list block-gap-sm' });
    for (const p of activePosts) {
      const minsLeft = Math.max(1, Math.round((p.expiresAtMs - now) / 60000));
      const algText = p.containsAllergens?.length ? ("Contains: " + p.containsAllergens.join(", ")) : "Free of Top-9 FDA Allergens";
      list.appendChild(el('div', { class: 'data-row wp-check-row' }, [
        el('div', {}, [
          el('strong', { text: p.dishTitle + ' ($0 Gift \u00B7 ' + minsLeft + 'm left)' }),
          el('p', { class: 'muted', text: algText + ' \u00B7 ' + p.reheatNote })
        ]),
        el('div', { class: 'stack-row' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: 'Dish Label',
            onClick: () => openGoodSamaritanDishLabelCard({ dishTitle: p.dishTitle, contains: p.containsAllergens || [], reheatNote: p.reheatNote })
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-emerald btn-sm',
            text: 'Claim Pickup \u2713',
            onClick: () => {
              const all = idbGet(EXTRA_DINNER_KEY, []) || [];
              const hit = all.find(x => x.id === p.id);
              if (hit) hit.status = "claimed";
              idbSet(EXTRA_DINNER_KEY, all);
              recordReversibleAction({ id: "meal2h_" + p.id, label: "Claimed extra dinner: " + p.dishTitle, onUndo: () => { const cur = idbGet(EXTRA_DINNER_KEY, []) || []; const h = cur.find(x => x.id === p.id); if (h) h.status = "open"; idbSet(EXTRA_DINNER_KEY, cur); draw(); } });
              draw();
              showToast("Claimed \u2713 Porch pickup note unlocked.");
            }
          })
        ])
      ]));
    }
    card.appendChild(list);
  };

  draw();
  container.appendChild(card);
}
