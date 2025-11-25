/**
 * modal.js
 * Minimal accessible modal with promise-based confirm API.
 *
 * Usage:
 *   const m = Modal.create({ title:"Confirm", body:"Are you sure?" });
 *   await m.open(); // resolves when closed (no value) or resolves with value from confirm()
 *
 * Or:
 *   const res = await Modal.confirm("Delete item?");
 *   if (res) { ... }  // true if confirmed
 */

const Modal = (() => {
  const root = document.body;

  function createContainer() {
    const wrap = document.createElement('div');
    wrap.className = 'modal-wrap';
    wrap.innerHTML = `
      <div class="modal-backdrop"></div>
      <div class="modal" role="dialog" aria-modal="true" tabindex="-1">
        <header class="modal-header"><h3 class="modal-title"></h3><button class="modal-close" aria-label="Close">&times;</button></header>
        <div class="modal-body"></div>
        <footer class="modal-footer"></footer>
      </div>
    `;
    return wrap;
  }

  function openModal({ title = '', body = '', footer = null, size = 'md', closable = true } = {}) {
    return new Promise((resolve) => {
      const container = createContainer();
      const modal = container.querySelector('.modal');
      container.querySelector('.modal-title').textContent = title;
      const bodyEl = container.querySelector('.modal-body');
      if (typeof body === 'string') bodyEl.innerHTML = body;
      else if (body instanceof Node) bodyEl.appendChild(body);

      const footerEl = container.querySelector('.modal-footer');
      if (footer) {
        if (Array.isArray(footer)) footer.forEach(f => footerEl.appendChild(f));
        else footerEl.appendChild(footer);
      }

      // size
      modal.classList.add(`modal-${size}`);

      // events
      function close(result = null) {
        cleanup();
        resolve(result);
      }
      function onKey(e) {
        if (e.key === 'Escape' && closable) close(null);
      }
      function onBackdrop(e) {
        if (e.target.classList.contains('modal-backdrop') && closable) close(null);
      }

      container.querySelector('.modal-close').addEventListener('click', () => close(null));
      container.querySelector('.modal-backdrop').addEventListener('click', onBackdrop);
      document.addEventListener('keydown', onKey);

      function cleanup() {
        document.removeEventListener('keydown', onKey);
        container.remove();
      }

      root.appendChild(container);
      // focus management
      setTimeout(() => {
        modal.focus();
      }, 50);
    });
  }

  // helper to create confirm modal quickly
  async function confirm(message, { title = 'Confirm', confirmText = 'Yes', cancelText = 'Cancel' } = {}) {
    return new Promise((resolve) => {
      const ok = document.createElement('button');
      ok.className = 'btn btn-primary';
      ok.textContent = confirmText;

      const cancel = document.createElement('button');
      cancel.className = 'btn';
      cancel.textContent = cancelText;

      const footer = document.createElement('div');
      footer.className = 'modal-actions';
      footer.appendChild(cancel);
      footer.appendChild(ok);

      openModal({ title, body: `<p>${message}</p>`, footer, size: 'sm' }).then(() => resolve(false));

      ok.addEventListener('click', () => {
        document.querySelectorAll('.modal-wrap').forEach(m => m.remove());
        resolve(true);
      });
      cancel.addEventListener('click', () => {
        document.querySelectorAll('.modal-wrap').forEach(m => m.remove());
        resolve(false);
      });
    });
  }

  return { open: openModal, confirm };
})();

if (typeof window !== 'undefined') window.Modal = Modal;
export default Modal;
