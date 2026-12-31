const mobileMenu = document.querySelector('.mobile-menu');
if (mobileMenu) {
  mobileMenu.addEventListener('click', (event) => {
    if (event.target.closest('a')) mobileMenu.open = false;
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mobileMenu.open) {
      mobileMenu.open = false;
      mobileMenu.querySelector('summary').focus();
    }
  });
  document.addEventListener('click', (event) => {
    if (mobileMenu.open && !mobileMenu.contains(event.target)) mobileMenu.open = false;
  });
}

// The form creates a WhatsApp message locally; it never transmits contact fields
// to the site. Only the visitor can confirm the message in WhatsApp.
const supportForm = document.getElementById('supportForm');
if (supportForm) {
  const fields = document.getElementById('support-fields');
  const status = document.getElementById('form-status');
  const fallback = document.getElementById('form-fallback');
  if (fields && status && fallback) {
    function validateContact() {
      const phone = fields.querySelector('[name="telefone"]');
      const digits = phone.value.replace(/\D/g, '');
      const validPhone = /^\+?[\d\s().-]+$/.test(phone.value.trim()) &&
        (phone.value.trim().startsWith('+') ? digits.length >= 10 && digits.length <= 15 :
          /^(?:55)?[1-9]\d\d{8,9}$/.test(digits));
      phone.setCustomValidity(phone.value && !validPhone ? 'Informe o telefone com DDD ou use + e o código do país.' : '');
      for (const input of fields.querySelectorAll('input[required]:not([type="tel"]), textarea[required]')) {
        input.setCustomValidity(input.value && !input.value.trim() ? 'Preencha este campo.' : '');
      }
    }
    supportForm.addEventListener('input', () => {
      status.hidden = true;
      fallback.removeAttribute('href');
      validateContact();
    });
    fields.disabled = false;
    supportForm.addEventListener('submit', (event) => {
      event.preventDefault();
      validateContact();
      if (!supportForm.reportValidity()) return;
      const data = Object.fromEntries(new FormData(supportForm).entries());
      const value = (name) => String(data[name] || '').trim() || '-';
      const message = [
        'Olá, gostaria de solicitar atendimento técnico à Axion.',
        '',
        'Tipo de serviço: ' + value('tipo'),
        'Empresa: ' + value('empresa'),
        'Solicitante: ' + value('solicitante'),
        'WhatsApp: ' + value('telefone'),
        'Cidade/UF: ' + value('cidade'),
        'Máquina/painel: ' + value('equipamento'),
        'Urgência: ' + value('urgencia'),
        '',
        'Problema relatado ou objetivo: ' + value('problema'),
      ].join('\n');
      const url = 'https://wa.me/5511989774997?text=' + encodeURIComponent(message);
      fallback.href = url;
      status.hidden = false;
      window.open(url, '_blank', 'noopener,noreferrer');
      dispatchConversion('whatsapp_summary_prepared');
    });
  }
}

// Non-identifying browser event hooks, ready for a separately approved
// analytics integration. No persistence or network collection is performed here.
function dispatchConversion(action) {
  window.dispatchEvent(new CustomEvent('axion:conversion', {
    detail: { action, path: window.location.pathname }
  }));
}
document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href]');
  if (!link || link.id === 'form-fallback') return;
  const href = link.getAttribute('href') || '';
  const action = link.dataset.axionEvent ||
    (href.startsWith('https://wa.me/') ? 'whatsapp_click' :
      href.startsWith('mailto:') ? 'email_click' :
      href.startsWith('tel:') ? 'phone_click' : '');
  if (action) dispatchConversion(action);
});
