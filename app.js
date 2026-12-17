// Google Apps Script Web App URL (leads go to Google Sheet)
const SHEET_URL = "https://script.google.com/macros/s/AKfycbyjJ68Jashvn-kf7x_PPdLInrk2xrYd-UJpQLe_o9EEB8KCUwZFwXU8wlVv7bU0AfKlJQ/exec";

document.getElementById('yr').textContent = new Date().getFullYear();

const form = document.getElementById('lead');
const err = document.getElementById('err');
const sub = document.getElementById('sub');
const phoneInput = form.phone;
phoneInput.addEventListener('input', () => { phoneInput.value = phoneInput.value.replace(/\D/g, '').slice(0, 10); });

const qs = new URLSearchParams(location.search);

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  err.textContent = '';
  const name = form.name.value.trim();
  const phone = form.phone.value.trim();
  const email = form.email.value.trim();
  if (name.length < 2) { err.textContent = 'Please enter your full name.'; form.name.focus(); return; }
  if (!/^[6-9]\d{9}$/.test(phone)) { err.textContent = 'Please enter a valid 10-digit WhatsApp number.'; form.phone.focus(); return; }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { err.textContent = 'Please enter a valid email (or leave it blank).'; form.email.focus(); return; }
  if (!form.consent.checked) { err.textContent = 'Please tick the consent box to receive webinar updates.'; return; }

  sub.disabled = true; sub.textContent = 'Registering...';
  const data = new URLSearchParams({
    name, phone: '+91' + phone, email,
    experience: form.experience.value,
    utm_source: qs.get('utm_source') || '', utm_medium: qs.get('utm_medium') || '',
    utm_campaign: qs.get('utm_campaign') || '', utm_content: qs.get('utm_content') || '',
    fbclid: qs.get('fbclid') || '', page: location.href, ts: new Date().toISOString()
  });
  try {
    await Promise.race([
      fetch(SHEET_URL, { method: 'POST', mode: 'no-cors', body: data }),
      new Promise(r => setTimeout(r, 6000))
    ]);
  } catch (_) {}
  try { sessionStorage.setItem('qn_name', name.split(' ')[0]); } catch (_) {}
  location.href = '/thank-you.html';
});
