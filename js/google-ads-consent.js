/* ══════════════════════════════════════
   RaceMind – Google Ads Measurement, only after consent
   ══════════════════════════════════════

   Counts one conversion in Google Ads when a visitor who came from a Google
   ad goes on to the App Store, Google Play or the web app (Dominik
   28.12.2026). Google's tag sets cookies, so nothing of Google's loads before
   the visitor agrees (§ 25 TDDDG, Datenschutz 3.5).

   Only visitors with a Google click id in the URL are asked; everyone else
   gets no banner, no script and no cookie. The answer is kept in
   localStorage: a yes loads the tag on the following pages too, a no is not
   asked again. While a yes is stored, the footer carries the link that takes
   it back, together with Google's cookies on our domain.

   ACTIVE is the switch. Off since 28.12.2026: the 250 € credit for the first
   conversion must not arrive before our own 1,200 € are spent (about
   07.01.2027). Spend paid by a credit does not count towards the 800 € offer,
   which ends on 20.01.; the 250 € offer ends on 27.01.
   ══════════════════════════════════════ */

(function () {
  'use strict';

  var ACTIVE = false;
  var TAG_ID = 'AW-18587933175';
  var CONVERSION = TAG_ID + '/AG5BCPub6tYdEPeztZ9F';
  var KEY = 'rm_consent_google_ads';
  var CLICK_IDS = ['gclid', 'gbraid', 'wbraid'];
  var TARGETS = 'a[href*="id6759935305"], a[href^="https://play.google.com/store/apps/details?id=com.racemind.app"], a[href^="https://app.race-mind.com"]';

  var TEXTS = {
    de: {
      title: 'D\u00fcrfen wir erfahren, ob unsere Werbung funktioniert?',
      body: 'Du kommst von einer Google-Anzeige. Wenn du zustimmst, setzt Google Cookies und erf\u00e4hrt, ob du danach zum App Store, zu Google Play oder zur Web-App gehst. Die Seite funktioniert auch ohne.',
      more: 'Datenschutz und Widerruf',
      moreHref: '/datenschutz.html#google-ads',
      decline: 'Ablehnen',
      accept: 'Einverstanden',
      revoke: 'Google-Messung widerrufen',
    },
    en: {
      title: 'May we find out whether our ads work?',
      body: 'You came from a Google ad. If you agree, Google sets cookies and learns whether you go on to the App Store, Google Play or the web app. The page works without it too.',
      more: 'Privacy and withdrawal',
      moreHref: '/privacy.html#google-ads',
      decline: 'Decline',
      accept: 'Agree',
      revoke: 'Withdraw Google measurement',
    },
  };
  var t = document.documentElement.lang === 'en' ? TEXTS.en : TEXTS.de;
  var loaded = false;

  function readAnswer() {
    try { return window.localStorage.getItem(KEY); }
    catch (err) { return null; } // storage blocked: ask again on the next ad click
  }

  function writeAnswer(value) {
    try { window.localStorage.setItem(KEY, value); }
    catch (err) { if (window.console) window.console.warn('google-ads-consent', err); }
  }

  function gtag() { window.dataLayer.push(arguments); }

  function loadTag() {
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    // Measurement only: no remarketing lists, no Analytics.
    gtag('consent', 'default', {
      ad_storage: 'granted',
      ad_user_data: 'granted',
      ad_personalization: 'denied',
      analytics_storage: 'denied',
    });
    gtag('js', new Date());
    gtag('config', TAG_ID, { allow_ad_personalization_signals: false });

    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + TAG_ID;
    document.head.appendChild(script);

    document.querySelectorAll(TARGETS).forEach(function (link) {
      link.addEventListener('click', function () {
        if (loaded) gtag('event', 'conversion', { send_to: CONVERSION, transport_type: 'beacon' });
      });
    });
    addRevokeLink();
  }

  // Google writes _gcl_* on the registrable domain. The scope of a cookie
  // cannot be read back, so every candidate is cleared.
  function dropGoogleData() {
    var host = window.location.hostname;
    var scopes = ['', '; domain=' + host, '; domain=.' + host, '; domain=.' + host.split('.').slice(-2).join('.')];
    document.cookie.split(';').forEach(function (part) {
      var name = part.split('=')[0].trim();
      if (name.indexOf('_gcl') !== 0) return;
      scopes.forEach(function (scope) {
        document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + scope;
      });
    });
    try {
      Object.keys(window.localStorage).forEach(function (key) {
        if (key.indexOf('_gcl') === 0) window.localStorage.removeItem(key);
      });
    } catch (err) { if (window.console) window.console.warn('google-ads-consent', err); }
  }

  function revoke() {
    if (loaded) gtag('consent', 'update', { ad_storage: 'denied', ad_user_data: 'denied' });
    loaded = false;
    writeAnswer('denied');
    dropGoogleData();
    window.location.reload(); // the page comes back without Google's script
  }

  function addRevokeLink() {
    var links = document.querySelector('.footer-links');
    if (!links) return;
    var link = document.createElement('a');
    link.href = '#';
    link.id = 'adsConsentRevoke';
    link.textContent = t.revoke;
    link.addEventListener('click', function (event) {
      event.preventDefault();
      revoke();
    });
    links.appendChild(link);
  }

  function showBanner() {
    var css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = '/ads-consent.css';

    var banner = document.createElement('section');
    banner.className = 'ads-consent';
    banner.setAttribute('aria-label', t.title);

    var title = document.createElement('p');
    title.className = 'ads-consent-title';
    title.textContent = t.title;

    var body = document.createElement('p');
    body.className = 'ads-consent-body';
    body.textContent = t.body + ' ';
    var more = document.createElement('a');
    more.href = t.moreHref;
    more.textContent = t.more;
    body.appendChild(more);

    var actions = document.createElement('div');
    actions.className = 'ads-consent-actions';
    [['denied', t.decline], ['granted', t.accept]].forEach(function (choice) {
      var button = document.createElement('button');
      button.type = 'button';
      button.textContent = choice[1];
      button.addEventListener('click', function () {
        writeAnswer(choice[0]);
        banner.remove();
        if (choice[0] === 'granted') loadTag();
      });
      actions.appendChild(button);
    });

    banner.appendChild(title);
    banner.appendChild(body);
    banner.appendChild(actions);
    // First in the page, so the keyboard reaches it before the navigation;
    // only once styled, so it never flashes as bare text.
    css.onload = function () { document.body.insertBefore(banner, document.body.firstChild); };
    document.head.appendChild(css);
  }

  var answer = readAnswer();
  if (answer === 'granted') {
    // Switched off, an earlier yes can still be taken back.
    if (ACTIVE) loadTag();
    else addRevokeLink();
  } else if (ACTIVE && answer !== 'denied') {
    var params = new URLSearchParams(window.location.search);
    if (CLICK_IDS.some(function (id) { return params.get(id); })) showBanner();
  }
})();
