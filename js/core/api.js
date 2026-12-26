/**
 * Splice™ v20.3.1 — Edge API Client, Rural Timeout Guard & Friendly Plain-English Error Mapper
 * Guarantees raw backend error codes never leak into member-facing toasts and wires all
 * v20.3 D1 coexistence routes (Care Pages, Shadow-Holds, Good News, $50 Micro-Blessings,
 * Verbal TCPA Opt-Outs, Live Sanctuary Captions & Monthly Pastor Pulse).
 */

const isSameOriginHost = typeof window !== 'undefined' &&
  (/^www\.splicetogether\.com$/i.test(window.location.hostname) ||
   window.location.hostname === 'localhost' ||
   window.location.hostname === '127.0.0.1');

let _serverClockSkewMs = 0;
export function getServerClockSkewMs() { return _serverClockSkewMs; }
export function getSyncedNowMs() { return Date.now() + _serverClockSkewMs; }

export const API_BASE = isSameOriginHost ? '' : 'https://www.splicetogether.com';

export const FRIENDLY_API_MESSAGES = Object.freeze({
  version_conflict: 'Good news — another neighbor just covered that spot a moment ago!',
  already_claimed: 'Good news \u2014 another neighbor just stepped in to cover that spot!',
  public_shortener_prohibited: 'Please paste the full link rather than a shortened URL (bit.ly/tinyurl) so mobile carriers deliver messages reliably.',
  intro_not_found: 'That introduction check has already been closed or answered.',
  plaintext_rejected_zero_knowledge_only: 'Your private binder must be locked on your device before saving an encrypted backup.',
  urgent_crisis_redirect: 'If someone is in immediate danger or medical distress, please use 911, 988, or Private Pastor Talk right away rather than the suggestion box.',
  invalid_public_https_url: 'Please enter a public https:// church website address.',
  disallowed_by_robots_txt: 'That website blocks automated previews in robots.txt — please type your church details below.',
  homepage_unreachable: 'Could not reach that website right now — you can fill in the fields below directly.',
  missing_church_details: 'Please enter your church name, city, 2-letter state, and email address.',
  invalid_leader_key: 'That Pastor or Care Lead key did not match this church workspace.',
  invalid_invite_code: 'That church invite code did not match — check with your Care Lead or bulletin.',
  tenant_not_found: 'That church Care Porch link was not found.',
  care_page_not_found: 'That Family Care Page link was not found or has finished its 45-day recovery season.',
  invalid_encrypted_envelope: 'Could not verify the encrypted backup lock \u2014 please save again.',
  turnstile_failed: 'Please complete the quick human check just above the button before sending.',
  too_early_retry_required: 'Your connection is still warming up — please tap once more to send.',
  rate_limited: 'Moving a little fast — pause a few seconds and try again.',
  quiet_week_active: 'Your Quiet Week rest shield is active right now. Turn it off anytime in My House if you want to jump in.',
  sabbath_protected: 'Today is your protected weekly rest day. Thank you for honoring a healthy pace.',
  monthly_cap_reached: 'You have already reached your monthly serving pace goal — thank you for your steady care!',
  monthly_150_cap_exceeded: 'This helper has reached the $150 rolling 30-day Micro-Blessing limit — please issue a Direct-to-Vendor Voucher instead.',
  exceeds_50_accountable_cap: 'Micro-Blessing receipts must be $50.00 or under — use a Direct-to-Vendor Voucher above $50.',
  self_approval_blocked: 'Two-person stewardship: a second Care Lead or Treasurer must approve this receipt.',
  prohibited_cash_equivalent: 'IRS Accountable Plan rules cover tangible store goods only — never cash, gift cards, or payment apps.',
  solicitation_prohibited: 'Payment links and personal crowdfunding are blocked on Splice to keep neighbor care pressure-free.',
  pii_or_address_prohibited: 'Please omit street addresses, phone numbers, and ID numbers so household privacy stays protected.',
  coppa_under13_prohibited: 'Splice forms are strictly for adults 18+ — never enter a child’s full name, birthdate, or school ID.',
  under_13_blocked: 'Splice accounts and forms are strictly for adults 18+ (or parents submitting for their household).',
  triage_hold: 'Our Care Team received your request and will reach out personally to walk alongside you.',
  cross_tenant_forbidden: 'Your current sign-in belongs to a different church porch. Please sign in to this church first.',
  csrf_blocked: 'Please refresh the page once and try again.',
  csrf_origin_rejected: 'Please refresh the page once and try again.',
  leader_session_required: 'Please sign in with your Pastor or Care Lead key to save changes to the church cloud.',
  pastor_session_required: 'Please sign in with your Pastor key to update church configuration.',
  care_page_edit_unauthorized: 'Only the Care Page organizer or a Care Lead can edit allergy and porch instructions.',
  unauthorized: 'Please verify your church invite code or leader sign-in to complete that step.',
  timeout: 'Weak cell signal detected — saved safely on your device until connection steadies.',
  network_error: 'Working offline — saved safely on your device and ready to sync once signal returns.'
});

export function friendlyApiError(resOrCode, fallback = 'We saved your progress locally—please try again when your signal steadies.') {
  if (!resOrCode) return fallback;
  const code = typeof resOrCode === 'string'
    ? resOrCode
    : (resOrCode?.data?.error || resOrCode?.data?.code || resOrCode?.error || '');
  const cleanKey = String(code || '').trim().toLowerCase();
  if (cleanKey && FRIENDLY_API_MESSAGES[cleanKey]) {
    return FRIENDLY_API_MESSAGES[cleanKey];
  }
  if (typeof resOrCode === 'object') {
    if (resOrCode.status === 409) return FRIENDLY_API_MESSAGES.version_conflict;
    if (resOrCode.status === 425) return FRIENDLY_API_MESSAGES.too_early_retry_required;
    if (resOrCode.status === 429) return FRIENDLY_API_MESSAGES.rate_limited;
    if (resOrCode.status === 401 || resOrCode.status === 403) return FRIENDLY_API_MESSAGES.unauthorized;
    if (resOrCode.status === 0) return FRIENDLY_API_MESSAGES.network_error;
  }
  return fallback;
}

function readStoredMemberToken() {
  try {
    if (typeof sessionStorage !== 'undefined') {
      const sTok = sessionStorage.getItem('splice_member_token');
      if (sTok) return sTok;
    }
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem('splice_member_token') || '';
    }
  } catch { /* ignore private mode */ }
  return '';
}

function isEmbeddedFrameContext() {
  try {
    if (typeof window === 'undefined') return false;
    if (new URLSearchParams(window.location.search || '').get('embed') === '1') return true;
    return window.self !== window.top;
  } catch {
    return true;
  }
}

async function requestJson(path, { method = 'GET', body = null, headers = {}, timeoutMs = 10000 } = {}) {
  const url = `${API_BASE}${path}`;
  const reqHeaders = { Accept: 'application/json', ...headers };
  if (body !== null) reqHeaders['Content-Type'] = 'application/json';

  const memberToken = readStoredMemberToken();
  if (memberToken && !reqHeaders['X-Member-Token']) {
    reqHeaders['X-Member-Token'] = memberToken;
  }
  if (isEmbeddedFrameContext()) {
    reqHeaders['X-Splice-Embed'] = '1';
  }
  reqHeaders['X-Splice-Client-Ver'] = '30.3.1';
  try {
    const d1Bookmark = sessionStorage.getItem('splice_d1_bookmark');
    if (d1Bookmark && !reqHeaders['X-D1-Bookmark']) reqHeaders['X-D1-Bookmark'] = d1Bookmark;
  } catch {}

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller
    ? setTimeout(() => controller.abort(), Math.max(2000, Number(timeoutMs) || 10000))
    : null;

  try {
    const resp = await fetch(url, {
      method,
      headers: reqHeaders,
      credentials: API_BASE === '' && !isEmbeddedFrameContext() ? 'same-origin' : 'include',
      cache: 'no-store',
      signal: controller ? controller.signal : undefined,
      body: body !== null ? JSON.stringify(body) : undefined
    });
    const text = await resp.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch { data = { raw: text }; }
    try {
      const nextBookmark = resp.headers?.get('X-D1-Bookmark');
    const serverDateHdr = resp.headers?.get('Date');
    if (serverDateHdr) {
      const parsedServerMs = Date.parse(serverDateHdr);
      if (Number.isFinite(parsedServerMs)) {
        const delta = parsedServerMs - Date.now();
        // Smooth out minor network jitter (<2s) while correcting skewed lobby tablet clocks
        _serverClockSkewMs = Math.abs(delta) > 2000 ? delta : 0;
      }
    }
      if (nextBookmark) sessionStorage.setItem('splice_d1_bookmark', nextBookmark);
    } catch {}
    if (resp.status === 401 && data && data.error === 'ROLE_REVOKED') {
      try {
        Object.keys(localStorage).forEach(k => {
          if (/care_desk|l2_|l3_|pastor_notes|sanctuary/i.test(k)) localStorage.removeItem(k);
        });
      } catch {}
      if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('splice:role-revoked'));
    }
    const result = { ok: resp.ok, status: resp.status, data };
    if (!resp.ok) {
      result.friendlyMessage = friendlyApiError(result);
    }
    return result;
  } catch (err) {
    const errCode = err?.name === 'AbortError' ? 'timeout' : (err?.message || 'network_error');
    return {
      ok: false,
      status: 0,
      error: errCode,
      data: null,
      friendlyMessage: friendlyApiError(errCode)
    };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export function apiHealth() {
  return requestJson('/api/health');
}

export function apiRollcallStats(tenantId) {
  return requestJson(`/api/rollcall?tenant=${encodeURIComponent(tenantId)}`);
}

export function apiGetConfig(tenantId) {
  return requestJson(`/api/config?tenant=${encodeURIComponent(tenantId)}`);
}

export function apiSaveConfig(tenantId, config) {
  return requestJson('/api/config', {
    method: 'POST',
    body: { tenantId, config }
  });
}

export function apiGetCarePage(shareToken) {
  return requestJson(`/api/care-pages/${encodeURIComponent(shareToken)}`);
}

function readCarePageEditKey(shareToken) {
  try {
    const map = JSON.parse(localStorage.getItem('splice_cp_edit_keys') || '{}');
    return map[shareToken] || '';
  } catch { return ''; }
}

function saveCarePageEditKey(shareToken, editKey) {
  if (!shareToken || !editKey) return;
  try {
    const map = JSON.parse(localStorage.getItem('splice_cp_edit_keys') || '{}');
    map[shareToken] = editKey;
    localStorage.setItem('splice_cp_edit_keys', JSON.stringify(map));
  } catch { /* ignore */ }
}

export async function apiUpsertCarePage(payload) {
  const tok = String(payload?.shareToken || payload?.publicShareToken || '').trim();
  const existingKey = tok ? readCarePageEditKey(tok) : '';
  const res = await requestJson('/api/care-pages', {
    method: 'POST',
    body: payload,
    headers: existingKey ? { 'X-CarePage-Edit-Key': existingKey } : {}
  });
  if (res.ok && tok && res.data?.editKey) {
    saveCarePageEditKey(tok, res.data.editKey);
  }
  return res;
}

export function apiSubmitCarePageShadowHold(shareToken, payload) {
  return requestJson(`/api/care-pages/${encodeURIComponent(shareToken)}/shadow-hold`, {
    method: 'POST',
    body: payload
  });
}

export function apiFetchGoodNews(tenantId, { includeHeld = false } = {}) {
  const heldFlag = includeHeld ? '&includeHeld=1' : '';
  return requestJson(`/api/good-news?tenant=${encodeURIComponent(tenantId)}${heldFlag}`);
}

export function apiSubmitGoodNews(payload) {
  return requestJson('/api/good-news', {
    method: 'POST',
    body: payload
  });
}

export function apiModerateGoodNews(postId, status) {
  return requestJson(`/api/good-news/${encodeURIComponent(postId)}`, {
    method: 'PATCH',
    body: { status }
  });
}

export function apiPatchEvent(eventId, payload) {
  return requestJson(`/api/events/${encodeURIComponent(eventId)}`, {
    method: 'PATCH',
    body: payload
  });
}

export function apiRejoiceGoodNews(postId) {
  return requestJson(`/api/good-news/${encodeURIComponent(postId)}/rejoice`, {
    method: 'POST',
    body: {}
  });
}

export function apiLogMicroBlessingReceipt(payload) {
  return requestJson('/api/benevolence/micro-blessing', {
    method: 'POST',
    body: payload
  });
}

export function apiLogVerbalTcpaOptOut(payload) {
  return requestJson('/api/tcpa/verbal-optout', {
    method: 'POST',
    body: payload
  });
}

export function apiSubmitGuestRelay(payload) {
  return requestJson('/api/guest-relay', { method: 'POST', body: payload });
}

export function apiSubmitGuestRelayWithTurnstile(payload, turnstileToken = '') {
  return requestJson('/api/guest-relay', {
    method: 'POST',
    body: payload,
    headers: turnstileToken ? { 'X-Turnstile-Token': turnstileToken } : {}
  });
}

export function apiUpdateEvent(payload) {
  return requestJson('/api/events', { method: 'POST', body: payload });
}

export function apiVerifyAuditChain(tenantId) {
  return requestJson(`/api/audit/verify?tenant=${encodeURIComponent(tenantId)}`);
}

export function apiFetchCivicLandmarks(zipOrRegion = '55101', stateCode = 'MN') {
  return requestJson(`/api/gis/landmarks?zip=${encodeURIComponent(zipOrRegion)}&state=${encodeURIComponent(stateCode)}`);
}

export function apiRequestInviteCode(payload) {
  return requestJson('/api/auth/invite-request', { method: 'POST', body: payload });
}

export function apiVerifyInviteCode(payload) {
  return requestJson('/api/auth/invite-verify', { method: 'POST', body: payload });
}

export function apiSubmitPartnerPing(token, payload) {
  return requestJson('/api/partners/ping', {
    method: 'POST',
    body: { token, ...payload }
  });
}

export function apiFetchSanctuaryCaptions(tenantId, lang = 'en') {
  return requestJson(`/api/sanctuary/captions?tenant=${encodeURIComponent(tenantId)}&lang=${encodeURIComponent(lang)}`, {
    timeoutMs: 5000
  });
}

export function apiPublishSanctuaryCaptions(payload) {
  return requestJson('/api/sanctuary/captions', {
    method: 'POST',
    body: payload,
    timeoutMs: 8000
  });
}

// Backward-compatible alias fixed to hit /api/sanctuary/captions
export function apiPushSanctuaryAudioChunk(payload) {
  return apiPublishSanctuaryCaptions(payload);
}

export function apiFetchPastorHeroPulse(tenantId) {
  return requestJson(`/api/pulse/monthly?tenant=${encodeURIComponent(tenantId)}`);
}
export function apiEraseHealthSignals(tenantId) {
  return requestJson('/api/privacy/erase-health', {
    method: 'POST',
    body: { tenantId }
  });
}

export function apiSyncBodyGraph(payload) {
  return requestJson('/api/graph/sync', {
    method: 'POST',
    body: payload
  });
}

export function apiFetchBodyGraphNodes(tenantId, { corridor = "", after = "" } = {}) {
  const cParam = corridor ? '&corridor=' + encodeURIComponent(corridor) : '';
  const aParam = after ? '&after=' + encodeURIComponent(after) : '';
  return requestJson('/api/graph/nodes?tenant=' + encodeURIComponent(tenantId) + cParam + aParam);
}

export function apiEvaluateActionRecipe(payload) {
  return requestJson('/api/recipes/evaluate', {
    method: 'POST',
    body: payload
  });
}

export function apiOverrideActionRecipeRun(payload) {
  return requestJson('/api/recipes/override', {
    method: 'POST',
    body: payload
  });
}

export function apiFetchCapacityBalance(tenantId) {
  return requestJson('/api/capacity/balance?tenant=' + encodeURIComponent(tenantId));
}

export function apiUpsertLeaderCapacity(payload) {
  return requestJson('/api/capacity/balance', {
    method: 'POST',
    body: payload
  });
}

export function apiEndorsePeerGift(payload) {
  return requestJson('/api/gifts/endorse', {
    method: 'POST',
    body: payload
  });
}

export function apiReportWatchtowerResidual(tenantId, phrase) {
  return requestJson('/api/watchtower/residual', {
    method: 'POST',
    body: { tenantId, phrase }
  });
}

export function apiFetchWatchtowerBrief() {
  return requestJson('/api/watchtower/brief');
}

export function apiRunWatchtowerReplay(payload) {
  return requestJson('/api/watchtower/replay', {
    method: 'POST',
    body: payload
  });
}

export function apiPublishSignedWatchtowerPack(payload) {
  return requestJson('/api/watchtower/packs', {
    method: 'POST',
    body: payload
  });
}

export function apiFetchLatestSignedPack(packType = "recipes") {
  return requestJson('/api/watchtower/packs/' + encodeURIComponent(packType));
}

export function apiPushPorchOplog(payload) {
  return requestJson('/api/porch/oplog', {
    method: 'POST',
    body: payload
  });
}

export function apiPullPorchOplog(tenantId, { epoch = 1, sinceSeq = 0 } = {}) {
  return requestJson('/api/porch/oplog?tenant=' + encodeURIComponent(tenantId) + '&epoch=' + Number(epoch) + '&sinceSeq=' + Number(sinceSeq));
}

export function apiCreatePorchHandoff(payload) {
  return requestJson('/api/porch/handoff', { method: 'POST', body: payload });
}

export function apiRedeemPorchHandoff(tenantId, code) {
  return requestJson('/api/porch/handoff?tenant=' + encodeURIComponent(tenantId) + '&code=' + encodeURIComponent(code));
}

export function apiClaimCareSeat(payload) { return requestJson('/api/seats/claim', { method: 'POST', body: payload }); }
export function apiReleaseCareSeat(payload) { return requestJson('/api/seats/release', { method: 'POST', body: payload }); }
export function apiFetchCareSeats(tenantId) { return requestJson('/api/seats/status?tenant=' + encodeURIComponent(tenantId)); }
export function apiCreateWarmIntro(payload) { return requestJson('/api/intros/ask-first', { method: 'POST', body: payload }); }
export function apiRespondWarmIntro(payload) { return requestJson('/api/intros/respond', { method: 'POST', body: payload }); }
export function apiFetchWarmIntros(tenantId) { return requestJson('/api/intros/inbox?tenant=' + encodeURIComponent(tenantId)); }
export function apiSendPrayerGlow(payload) { return requestJson('/api/porch/prayer-glow', { method: 'POST', body: payload }); }

export function apiPushEncryptedBinder(payload) { return requestJson('/api/binder/vault', { method: 'POST', body: payload }); }
export function apiPullEncryptedBinder(tenantId) { return requestJson('/api/binder/vault?tenant=' + encodeURIComponent(tenantId)); }
export function apiDeleteEncryptedBinder(tenantId) { return requestJson('/api/binder/vault?tenant=' + encodeURIComponent(tenantId), { method: 'DELETE' }); }

export function apiSubmitFeedbackSuggestion(payload) { return requestJson('/api/feedback/submit', { method: 'POST', body: payload }); }
export function apiFetchFeedbackInbox(tenantId, lane = 'church_desk') { return requestJson('/api/feedback/inbox?tenant=' + encodeURIComponent(tenantId) + '&lane=' + encodeURIComponent(lane)); }
export function apiUpdateFeedbackStatus(feedbackId, status) { return requestJson('/api/feedback/status', { method: 'PATCH', body: { feedbackId, status } }); }
export function apiCreateStandaloneCarePage(payload) { return requestJson('/api/standalone-care-pages', { method: 'POST', body: payload }); }
export function apiGetStandaloneCarePage(shareToken) { return requestJson('/api/standalone-care-pages/' + encodeURIComponent(shareToken)); }
export function apiClaimStandaloneCarePageDay(shareToken, payload) { return requestJson('/api/standalone-care-pages/' + encodeURIComponent(shareToken) + '/claim', { method: 'POST', body: payload }); }

export function apiCreateParentClassBridge(payload) { return requestJson('/api/family-bridge/request', { method: 'POST', body: payload }); }
export function apiFetchParentClassBridges(tenantId) { return requestJson('/api/family-bridge/inbox?tenant=' + encodeURIComponent(tenantId)); }
export function apiRespondParentClassBridge(payload) { return requestJson('/api/family-bridge/respond', { method: 'POST', body: payload }); }

export function apiProvisionChurchTenant(payload) { return requestJson('/api/tenants/provision', { method: 'POST', body: payload }); }
export function apiFetchPublicTenant(tenantId) { return requestJson('/api/tenants/public?tenant=' + encodeURIComponent(tenantId)); }
export function apiUnlockWithLeaderKey(payload) { return requestJson('/api/auth/pastor-key', { method: 'POST', body: payload }); }
export function apiSubscribeDeclarativePush(payload) { return requestJson('/api/push/declarative-subscribe', { method: 'POST', body: payload }); }
export function apiTriggerWatchtowerRadarScan() { return requestJson('/api/watchtower/radar-scan', { method: 'POST', body: {} }); }

export function apiCrawlChurchWebsite(url) { return requestJson('/api/onboarding/crawl', { method: 'POST', body: { url } }); }
export function apiExtractChurchBulletin(payload) { return requestJson('/api/onboarding/bulletin', { method: 'POST', body: payload }); }

export function apiFetchVapidPublicKey() { return requestJson('/api/push/vapid-public-key'); }

export function apiFetchPastorSanctuaryKey(tenantId) { return requestJson('/api/pastor-sanctuary/key?tenant=' + encodeURIComponent(tenantId)); }
export function apiPublishPastorSanctuaryKey(payload) { return requestJson('/api/pastor-sanctuary/key', { method: 'POST', body: payload }); }
export function apiSubmitPastorSanctuaryNote(payload) { return requestJson('/api/pastor-sanctuary/submit', { method: 'POST', body: payload }); }
export function apiFetchPastorSanctuaryInbox(tenantId) { return requestJson('/api/pastor-sanctuary/inbox?tenant=' + encodeURIComponent(tenantId)); }
export function apiReplyPastorSanctuaryNote(payload) { return requestJson('/api/pastor-sanctuary/reply', { method: 'POST', body: payload }); }
export function apiCheckPastorSanctuaryClaim(tenantId, claimHash) { return requestJson('/api/pastor-sanctuary/claim-status?tenant=' + encodeURIComponent(tenantId) + '&claimHash=' + encodeURIComponent(claimHash)); }
export function apiSyncCareTideDates(payload) { return requestJson('/api/care-tide/date-sync', { method: 'POST', body: payload }); }
export function apiFetchCareTideDateSync(syncToken) { return requestJson('/api/care-tide/date-sync?syncToken=' + encodeURIComponent(syncToken)); }

export function apiFetchGatheringPolls(tenantId) { return requestJson('/api/gatherings/poll?tenant=' + encodeURIComponent(tenantId)); }
export function apiVoteGatheringPoll(payload) { return requestJson('/api/gatherings/poll', { method: 'POST', body: payload }); }
export function apiFetchSeasonalSurplusPool(tenantId) { return requestJson('/api/surplus-pool?tenant=' + encodeURIComponent(tenantId)); }
export function apiPostSeasonalSurplusItem(payload) { return requestJson('/api/surplus-pool', { method: 'POST', body: payload }); }

export function apiCreateVendorBillVerifyLink(payload) { return requestJson('/api/benevolence/vendor-verify', { method: 'POST', body: payload }); }
export function apiFetchVendorBillVerifications(tenantId, verifyToken = '') {
  const qs = verifyToken ? ('?verifyToken=' + encodeURIComponent(verifyToken)) : ('?tenant=' + encodeURIComponent(tenantId));
  return requestJson('/api/benevolence/vendor-verify' + qs);
}
export function apiCosignElderBenevolence(payload) { return requestJson('/api/benevolence/elder-cosign', { method: 'POST', body: payload }); }
export function apiFetchStewardshipMerkleRoot(tenantId) { return requestJson('/api/stewardship/merkle-root?tenant=' + encodeURIComponent(tenantId)); }
export function apiFetchBuildingContinuityItems(tenantId) { return requestJson('/api/building/continuity?tenant=' + encodeURIComponent(tenantId)); }
export function apiSaveBuildingContinuityItem(payload) { return requestJson('/api/building/continuity', { method: 'POST', body: payload }); }
export function apiFetchLandlineAllowlist(tenantId) { return requestJson('/api/landline/allowlist?tenant=' + encodeURIComponent(tenantId)); }
export function apiAddLandlineAllowlistEntry(payload) { return requestJson('/api/landline/allowlist', { method: 'POST', body: payload }); }
export function apiMintOrRotatePersonalWebcal(payload) { return requestJson('/api/calendar/webcal-token', { method: 'POST', body: payload }); }

export function apiAskCareDeskPlainWords(payload) { return requestJson('/api/ai/ask-care-desk', { method: 'POST', body: payload }); }
export function apiSubmitBulletinPhotoSnap(payload) { return requestJson('/api/ai/bulletin-snap', { method: 'POST', body: payload }); }
export function apiFetchStagedBulletinSnaps(tenantId) { return requestJson('/api/ai/bulletin-snap?tenant=' + encodeURIComponent(tenantId)); }
export function apiFetchCongregationTempo(tenantId, country = 'US') { return requestJson('/api/tempo/conditions?tenant=' + encodeURIComponent(tenantId) + '&country=' + encodeURIComponent(country)); }
export function apiSaveCongregationTempo(payload) { return requestJson('/api/tempo/conditions', { method: 'POST', body: payload }); }
export function apiForwardOfficeEmailPreview(payload) { return requestJson('/api/email/triage-forward', { method: 'POST', body: payload }); }
export function apiSyncQrBucketBrigadeBatch(payload) { return requestJson('/api/qr-brigade/sync', { method: 'POST', body: payload }); }

export function apiCheckPewSafeguardingClaim(payload) { return requestJson('/api/safeguarding/claim-check', { method: 'POST', body: payload }); }
export function apiFetchDayOfStopRelay(tenantId, stopId = 'active_stop') { return requestJson('/api/stops/day-of-relay?tenant=' + encodeURIComponent(tenantId) + '&stopId=' + encodeURIComponent(stopId)); }
export function apiPostDayOfStopRelay(payload) { return requestJson('/api/stops/day-of-relay', { method: 'POST', body: payload }); }
export function apiVerifyCrisisQuarterbackToken(qbToken) { return requestJson('/api/quarterback/token?qbToken=' + encodeURIComponent(qbToken)); }
export function apiMintOrRevokeCrisisQuarterback(payload) { return requestJson('/api/quarterback/token', { method: 'POST', body: payload }); }
export function apiFetchLeaderHouseholdTimeline(tenantId, householdKey = 'arthur_m') { return requestJson('/api/desk/household-timeline?tenant=' + encodeURIComponent(tenantId) + '&householdKey=' + encodeURIComponent(householdKey)); }
export function apiAddLeaderHouseholdTimelineEntry(payload) { return requestJson('/api/desk/household-timeline', { method: 'POST', body: payload }); }
export function apiFetchBeyondWallsFlock(tenantId) { return requestJson('/api/desk/beyond-walls-flock?tenant=' + encodeURIComponent(tenantId)); }
export function apiSaveBeyondWallsFlockSlot(payload) { return requestJson('/api/desk/beyond-walls-flock', { method: 'POST', body: payload }); }

export function apiFetchEnterpriseTrustPack() { return requestJson('/api/trust-pack'); }
export function apiRecordFiduciaryAudit(payload) { return requestJson('/api/fiduciary/disbursement-audit', { method: 'POST', body: payload }); }
export function apiFetchClosedLoopReferrals(tenantId) { return requestJson('/api/referrals/closed-loop?tenant=' + encodeURIComponent(tenantId)); }
export function apiUpsertClosedLoopReferral(payload) { return requestJson('/api/referrals/closed-loop', { method: 'POST', body: payload }); }
export function apiArmOrCloseLoneVisitorTimer(payload) { return requestJson('/api/safety/lone-visitor-timer', { method: 'POST', body: payload }); }
export function apiMintOrSpendPrivacyPassProof(payload) { return requestJson('/api/privacy-pass/token', { method: 'POST', body: payload }); }
export function apiFetchSisterChurchMutualAid(networkId = 'LOCAL-COVENANT') { return requestJson('/api/federation/mutual-aid?networkId=' + encodeURIComponent(networkId)); }
export function apiPostSisterChurchMutualAid(payload) { return requestJson('/api/federation/mutual-aid', { method: 'POST', body: payload }); }
export function apiCosignPeerElderKeyReset(payload) { return requestJson('/api/auth/peer-elder-reset', { method: 'POST', body: payload }); }
export function apiPingLiveCareRoomSync(room = 'westbridge', payload = null) { return payload ? requestJson('/api/live-room/sync?room=' + encodeURIComponent(room), { method: 'POST', body: payload }) : requestJson('/api/live-room/sync?room=' + encodeURIComponent(room)); }
