/* ══════════════════════════════════════
   RaceMind – Store Link Campaign
   ══════════════════════════════════════

   Instagram ads, the Instagram bio and stories all land on the home page.
   With bare store links App Store Connect only sees "came from Instagram"
   and cannot tell an ad from the bio link. This appends the visitor's
   campaign to every App Store and Google Play link on the page: Apple reads
   `ct` (with our provider token `pt`) into the Campaign column of its
   analytics, Play reads the UTM string in `referrer`.

   The campaign is `utm_campaign` from the page URL (ig_ad, ig_bio,
   ig_story, bing_search), `web` without one. Links to the web app get the
   same three UTM values when the visit came with a campaign. This script stores nothing on the device and
   needs no consent (Datenschutz 3.5; Google's own tag does, see
   google-ads-consent.js), so a visitor who opens
   another page before tapping a store link arrives as `web`. /start/ builds
   the same links with its own copy of this logic.

   Apple and Play only show a campaign above their privacy threshold, which
   we never reach (03.12.2026), so each tap on one of these links is also
   counted by the edge function website-tap: campaign, target and page, one
   beacon, nothing about the visitor (Datenschutz 3.5).
   ══════════════════════════════════════ */

(function () {
  'use strict';

  var APPLE_PROVIDER_TOKEN = '128611094';
  // The `apple-store` slug is what App Store Connect's campaign-link generator
  // emits; the prettier /app/race-mind/ slug has lost attribution before.
  var IOS_URL = 'https://apps.apple.com/app/apple-store/id6759935305';
  var PLAY_URL = 'https://play.google.com/store/apps/details?id=com.racemind.app';
  var WEB_APP_URL = 'https://app.race-mind.com';
  var TAP_URL = 'https://pmrtfviekuvbgjzfokzb.supabase.co/functions/v1/website-tap';

  var params = new URLSearchParams(window.location.search);

  // Lowercase and URL-safe, so a hand-typed parameter can neither break the
  // store link nor split one campaign into several spellings.
  function clean(value) {
    return String(value || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 40);
  }

  var campaign = clean(params.get('utm_campaign')) || 'web';
  var source = clean(params.get('utm_source')) || (campaign.indexOf('ig_') === 0 ? 'instagram' : 'website');
  var medium = clean(params.get('utm_medium')) || 'website';

  var iosUrl = IOS_URL + '?pt=' + APPLE_PROVIDER_TOKEN + '&ct=' + campaign + '&mt=8';
  var playUrl = PLAY_URL + '&referrer=' + encodeURIComponent(
    'utm_source=' + source + '&utm_medium=' + medium + '&utm_campaign=' + campaign
  );

  // One count per tap. text/plain needs no preflight, and sendBeacon still
  // goes out while the page navigates away to the store.
  function countTap(target) {
    if (!navigator.sendBeacon) return;
    var body = JSON.stringify({ c: campaign, t: target, p: window.location.pathname });
    try {
      navigator.sendBeacon(TAP_URL, new Blob([body], { type: 'text/plain' }));
    } catch (err) {
      // A lost count must never stand between the visitor and the store.
      if (window.console) window.console.warn('website-tap', err);
    }
  }

  document.querySelectorAll('a[href*="id6759935305"]').forEach(function (link) {
    link.setAttribute('href', iosUrl);
    link.addEventListener('click', function () { countTap('ios'); });
  });
  document.querySelectorAll('a[href^="' + PLAY_URL + '"]').forEach(function (link) {
    link.setAttribute('href', playUrl);
    link.addEventListener('click', function () { countTap('android'); });
  });
  document.querySelectorAll('a[href^="' + WEB_APP_URL + '"]').forEach(function (link) {
    link.addEventListener('click', function () { countTap('web'); });
  });

  // The web app links ("Web-App" in the nav, "Zur Web-App" under the prices)
  // carry the visitor's campaign too, so a desktop visitor from a search ad
  // who registers in the browser keeps it. Only when the visit came with a
  // campaign: the ad that brought them beats the link's own placement tag
  // (utm_campaign=web_blackweek), a plain visit keeps that tag.
  if (clean(params.get('utm_campaign'))) {
    document.querySelectorAll('a[href^="' + WEB_APP_URL + '"]').forEach(function (link) {
      var url = new URL(link.href);
      url.searchParams.set('utm_source', source);
      url.searchParams.set('utm_medium', medium);
      url.searchParams.set('utm_campaign', campaign);
      link.setAttribute('href', url.toString());
    });
  }
})();
