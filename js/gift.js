// The gift card order (Dominik 30.11./01.12.2026): pick 3, 6 or 12 months, name,
// mail, country, then "order". Posts to gift-order, which prices on the server,
// writes the invoice and mails the card; the page then shows the bank details.
(() => {
  const ENDPOINT = 'https://pmrtfviekuvbgjzfokzb.supabase.co/functions/v1/gift-order';
  const form = document.getElementById('gift-form');
  const done = document.getElementById('gift-done');
  const failed = document.getElementById('gift-failed');
  const submit = document.getElementById('gift-submit');
  if (!form || !done || !failed || !submit) return;
  const lang = document.documentElement.lang === 'en' ? 'en' : 'de';

  const euro = (cents) => (cents / 100).toLocaleString(lang === 'en' ? 'en-IE' : 'de-DE', { style: 'currency', currency: 'EUR' });
  const day = (iso) => {
    const [y, m, d] = iso.split('-');
    return `${d}.${m}.${y}`;
  };
  const set = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    submit.disabled = true;
    failed.hidden = true;
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plan: String(fd.get('plan') || ''),
          name: String(fd.get('name') || '').trim(),
          email: String(fd.get('email') || '').trim(),
          country: String(fd.get('country') || 'DE'),
          consent: fd.get('consent') === 'on',
          botcheck: fd.get('botcheck') ? 'on' : '',
          lang,
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(String(body.error || res.status));
      const order = body.order;
      if (order) {
        set('gift-done-email', order.email);
        set('gift-done-amount', euro(order.grossCents));
        set('gift-done-due', day(order.dueDate));
        set('gift-done-holder', order.bank.holder);
        set('gift-done-iban', order.bank.iban);
        set('gift-done-bic', order.bank.bic);
        set('gift-done-number', order.number);
        const mailFailed = document.getElementById('gift-done-mail-failed');
        if (mailFailed) mailFailed.hidden = order.mailSent;
      }
      form.hidden = true;
      done.hidden = false;
      done.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch {
      failed.hidden = false;
      submit.disabled = false;
    }
  });
})();
