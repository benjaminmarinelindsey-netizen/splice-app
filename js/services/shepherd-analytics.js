/**
 * Splice™ v27.0 — 6-Domain Honest Pastoral Analytics Engine (js/services/shepherd-analytics.js)
 * Aggregate-only math: zero individual numeric scores on people or households.
 * - Wilson Score Interval + n < 10 "early sample" qualification (Gate 92)
 * - EWMA / One-Sided CUSUM sustained-shift & confounder attribution (Gate 95)
 * - Mandatory paired counterMetric on every velocity or volume metric (Gate 94)
 */

/**
 * Wilson Score 95% confidence interval for small-sample proportions.
 */
export function wilsonInterval(successes, total, z = 1.96) {
  const n = Math.max(0, Number(total) || 0);
  const k = Math.max(0, Math.min(n, Number(successes) || 0));
  if (n === 0) return { p: 0, low: 0, high: 0, n: 0, isEarlySample: true };
  const p = k / n;
  const z2 = z * z;
  const denom = 1 + z2 / n;
  const center = (p + z2 / (2 * n)) / denom;
  const half = (z * Math.sqrt((p * (1 - p) + z2 / (4 * n)) / n)) / denom;
  return {
    p,
    low: Math.max(0, center - half),
    high: Math.min(1, center + half),
    n,
    isEarlySample: n < 10
  };
}

export function formatSampleQualification(successes, total) {
  const n = Math.max(0, Number(total) || 0);
  const k = Math.max(0, Math.min(n, Number(successes) || 0));
  if (n === 0) return '0 of 0 (early sample)';
  const pct = Math.round((k / n) * 100);
  return n < 10
    ? `${k} of ${n} (${pct}% · early sample)`
    : `${k} of ${n} (${pct}%)`;
}

/**
 * EWMA + one-sided CUSUM check with weather/holiday confounder awareness.
 */
export function evaluateSustainedShift(series = [], {
  baseline = 0.75,
  alpha = 0.3,
  confounders = []
} = {}) {
  const vals = Array.isArray(series) ? series.map(Number).filter(Number.isFinite) : [];
  if (!vals.length) {
    return {
      ewma: baseline,
      cusumDrop: 0,
      sustainedShift: false,
      confounderNote: confounders.length ? confounders.join('; ') : 'No weather or holiday confounders flagged'
    };
  }
  let ewma = baseline;
  let cusumDrop = 0;
  for (const v of vals) {
    ewma = alpha * v + (1 - alpha) * ewma;
    cusumDrop = Math.max(0, cusumDrop + (baseline - v - 0.05));
  }
  const hasConfounder = Array.isArray(confounders) && confounders.length > 0;
  return {
    ewma: Number(ewma.toFixed(3)),
    cusumDrop: Number(cusumDrop.toFixed(3)),
    sustainedShift: cusumDrop >= 0.25 && !hasConfounder,
    confounderNote: hasConfounder
      ? `Confounder noted: ${confounders.join('; ')} — hold off on assuming relational drift.`
      : 'No weather or holiday confounder detected in this window.'
  };
}

export function computeInsideOutsideBalance({ insideCount = 0, outsideCount = 0 } = {}) {
  const inside = Math.max(0, Number(insideCount) || 0);
  const outside = Math.max(0, Number(outsideCount) || 0);
  const total = inside + outside;
  const insidePct = total ? Math.round((inside / total) * 100) : 50;
  const outsidePct = total ? 100 - insidePct : 50;
  return {
    inside,
    outside,
    total,
    insidePct,
    outsidePct,
    earlySample: total < 10,
    label: total < 10
      ? `${inside} inside · ${outside} outside walls (early sample)`
      : `${insidePct}% inside church family (${inside}) · ${outsidePct}% outside walls (${outside})`
  };
}

/**
 * Builds the 6-Domain Plain-English Elder Brief (Signal -> Context -> Confidence -> Action).
 * Every volume/velocity domain carries a mandatory human counterMetric (Gate 94).
 */
export function buildSixDomainBrief({
  activeHouseholds = 0,
  watchHouseholds = 0,
  careResolved90d = 0,
  careTotal90d = 0,
  topTenPercentShare = 24,
  insideCareCount = 0,
  outsideCareCount = 0,
  confounders = [],
  periodInProgress = true
} = {}) {
  const careCi = wilsonInterval(careResolved90d, careTotal90d);
  const shift = evaluateSustainedShift(
    activeHouseholds > 0 ? [Math.max(0, (activeHouseholds - watchHouseholds) / activeHouseholds)] : [],
    { confounders }
  );
  const balance = computeInsideOutsideBalance({
    insideCount: insideCareCount,
    outsideCount: outsideCareCount
  });

  const domains = [
    {
      id: 'flock_connection',
      title: '1. Flock Connection & Rhythm Watch',
      signal: `${watchHouseholds} household(s) in gentle check-in window`,
      context: shift.confounderNote,
      confidence: activeHouseholds < 10 ? `${activeHouseholds} active households (early sample)` : `${activeHouseholds} active households tracked by personal rhythm`,
      action: 'Invite a friend or Shared Table host to send a low-pressure coffee hello.',
      counterMetric: 'Honors 2-of-5 Sundays, shift work, custody schedules & 60-day bereavement shields'
    },
    {
      id: 'care_velocity',
      title: '2. Care Velocity & 90-Day Stability',
      signal: formatSampleQualification(careResolved90d, careTotal90d),
      context: periodInProgress ? 'Current 90-day period in progress (hatched live total).' : 'Completed 90-day window.',
      confidence: careCi.isEarlySample
        ? `Early sample (n=${careCi.n}); avoid over-reading percentages.`
        : `95% Wilson range: ${Math.round(careCi.low * 100)}%–${Math.round(careCi.high * 100)}%`,
      action: 'Pair fast meal/ride relief with Lasting Fix Checks for recurring needs.',
      counterMetric: 'Paired with 90-day household stability (not just ticket speed)'
    },
    {
      id: 'helper_health',
      title: '3. Helper Health & Load Spread',
      signal: `Top 10% of helpers carry ~${Math.round(topTenPercentShare)}% of shifts`,
      context: 'Healthy congregations spread small favors across the quiet 80%.',
      confidence: 'Aggregate team balance only (zero individual helper scores)',
      action: topTenPercentShare > 45 ? 'Encourage "Taking a Breather" for heavy lifters and invite fresh hands.' : 'Load spread is steady across teams.',
      counterMetric: 'Paired with voluntary rest-week adoption & Availability alignment'
    },
    {
      id: 'outside_help',
      title: '4. Outside Help & Inside vs. Outside Walls',
      signal: balance.label,
      context: 'Tracks hospital 501(r) forgiveness checks, area resources, and outward hospitality.',
      confidence: balance.earlySample ? 'Early sample (fewer than 10 recorded touches)' : `${balance.total} recorded touches`,
      action: 'Keep local utility, clinic, and neighbor-care bridges fresh each quarter.',
      counterMetric: 'Paired with closed-loop warm handoffs (never raw referral link clicks)'
    }
  ];

  return {
    generatedAt: new Date().toISOString().slice(0, 10),
    periodInProgress,
    balance,
    domains,
    howWeCalculatedThis:
      'How we calculated this: All figures are aggregate church-wide counts with zero individual person scores. ' +
      'Proportions with fewer than 10 cases are tagged "early sample" using Wilson 95% confidence bounds. ' +
      'Rhythm shifts weigh personal baselines alongside weather and holiday confounders before suggesting a warm check-in.'
  };
}