// components/form.js
// Adds validation, UX and optional AJAX submission for the #contactForm element.
// Works in two modes:
//  - If the form has action="#" (default) -> client-side demo only, shows success toast.
//  - If the form action is a real endpoint (e.g. Formspree) -> submits via fetch and shows response.

(function () {
  const form = document.getElementById('contactForm');
  if (!form) return;

  // Create a small status area above the form for success/error messages
  const statusId = 'contact-form-status';
  let statusEl = document.getElementById(statusId);
  if (!statusEl) {
    statusEl = document.createElement('div');
    statusEl.id = statusId;
    statusEl.setAttribute('role', 'status');
    statusEl.setAttribute('aria-live', 'polite');
    statusEl.className = 'max-w-3xl mx-auto mb-4 text-center';
    form.parentNode.insertBefore(statusEl, form);
  }

  function setStatus(message, type = 'info') {
    // type: info | success | error
    statusEl.innerHTML = `
      <div class="inline-block px-4 py-2 rounded-lg ${type === 'success' ? 'bg-green-50 text-green-800' : type === 'error' ? 'bg-red-50 text-red-800' : 'bg-gray-50 text-gray-800'} border ${type === 'success' ? 'border-green-100' : type === 'error' ? 'border-red-100' : 'border-gray-100'}">
        ${message}
      </div>
    `;
  }

  function clearStatus() {
    statusEl.innerHTML = '';
  }

  // Disable/Enable helpers
  function setBusy(isBusy) {
    const btn = form.querySelector('button[type="submit"]');
    if (!btn) return;
    btn.disabled = isBusy;
    btn.setAttribute('aria-disabled', isBusy ? 'true' : 'false');
    if (isBusy) btn.classList.add('opacity-70', 'cursor-not-allowed'); else btn.classList.remove('opacity-70', 'cursor-not-allowed');
  }

  // Basic client-side validation
  function validateForm() {
    const name = form.querySelector('input[name="name"]');
    const email = form.querySelector('input[name="email"]');
    const message = form.querySelector('textarea[name="message"]');

    if (!name || !email || !message) {
      setStatus('Form is missing required fields.', 'error');
      return false;
    }
    if (!name.value.trim()) {
      setStatus('Please enter your name.', 'error');
      name.focus();
      return false;
    }
    const mailVal = email.value.trim();
    if (!mailVal) {
      setStatus('Please enter your email.', 'error');
      email.focus();
      return false;
    }
    // simple email regex
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRe.test(mailVal)) {
      setStatus('Please enter a valid email address.', 'error');
      email.focus();
      return false;
    }
    if (!message.value.trim()) {
      setStatus('Please write a short message.', 'error');
      message.focus();
      return false;
    }
    clearStatus();
    return true;
  }

  // Show a short toast-like success (used when no real backend is configured)
  function showLocalSuccess() {
    setStatus('Thanks — your message was recorded (demo mode).', 'success');
    form.reset();
    setTimeout(() => clearStatus(), 5000);
  }

  // Submit handler
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();

    if (!validateForm()) return;

    const action = (form.getAttribute('action') || '').trim();

    // If no real action provided (or '#') -> demo mode
    if (!action || action === '#') {
      // emulate small delay
      setBusy(true);
      setStatus('Sending message...', 'info');
      setTimeout(() => {
        setBusy(false);
        showLocalSuccess();
      }, 900);
      return;
    }

    // Otherwise, try submitting via fetch (works with Formspree and similar endpoints)
    const formData = new FormData(form);
    setBusy(true);
    setStatus('Sending message...', 'info');

    fetch(action, {
      method: form.getAttribute('method') || 'POST',
      body: formData,
      headers: {
        // Note: do NOT set Content-Type for FormData, browser will set the right boundary.
        'Accept': 'application/json'
      }
    })
      .then(async (res) => {
        setBusy(false);
        if (res.ok) {
          // Some endpoints return JSON
          try {
            const data = await res.json();
            // If the endpoint returns an object with ok/ success message — adapt here
            setStatus('Message sent successfully. Thank you!', 'success');
          } catch (err) {
            setStatus('Message sent successfully. Thank you!', 'success');
          }
          form.reset();
          setTimeout(() => clearStatus(), 6000);
        } else {
          // Try to read error details
          let text = 'Failed to send message. Please try again later.';
          try {
            const json = await res.json();
            if (json && json.error) text = json.error;
          } catch (err) {
            // ignore parsing
          }
          setStatus(text, 'error');
        }
      })
      .catch((err) => {
        setBusy(false);
        console.error('Contact form submit error', err);
        setStatus('Network error. Please check your connection and try again.', 'error');
      });
  });

  // Optional: Add simple client-side "enter to submit" UX for accessibility
  form.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.target.tagName !== 'TEXTAREA')) {
      // Pressing Enter outside of a textarea -> attempt submit
      e.preventDefault();
      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn && !submitBtn.disabled) submitBtn.click();
    }
  });
})();
