/* ============================================================
   NEIA CONFECÇÕES — Admin Shared Utilities
   (Auth guard, sidebar, toasts, modal — used across all admin pages)
   ============================================================ */

const AdminShared = (() => {

  /* ── Auth Guard ── */
  function requireAuth() {
    if (!NeiaDB.Auth.isAuthenticated()) {
      window.location.href = './index.html';
      throw new Error('Not authenticated');
    }
  }

  /* ── Sidebar ── */
  function initSidebar(activeNavId) {
    const sidebar  = document.getElementById('admin-sidebar');
    const overlay  = document.getElementById('sidebar-overlay');
    const toggle   = document.getElementById('sidebar-toggle');
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const logoutBtn = document.getElementById('logout-btn');

    if (!sidebar) return;

    // Desktop collapse
    if (toggle) {
      toggle.addEventListener('click', () => {
        sidebar.classList.toggle('collapsed');
        const collapsed = sidebar.classList.contains('collapsed');
        toggle.innerHTML = collapsed
          ? '<i data-lucide="chevrons-right"></i>'
          : '<i data-lucide="chevrons-left"></i>';
        localStorage.setItem('neia_sidebar_collapsed', collapsed);
        lucide.createIcons();
      });

      // Restore state
      if (localStorage.getItem('neia_sidebar_collapsed') === 'true') {
        sidebar.classList.add('collapsed');
        toggle.innerHTML = '<i data-lucide="chevrons-right"></i>';
      }
    }

    // Mobile open/close
    if (mobileBtn) {
      mobileBtn.addEventListener('click', () => {
        sidebar.classList.toggle('mobile-open');
        overlay.classList.toggle('active');
      });
    }

    if (overlay) {
      overlay.addEventListener('click', () => {
        sidebar.classList.remove('mobile-open');
        overlay.classList.remove('active');
      });
    }

    // Active nav item
    if (activeNavId) {
      document.querySelectorAll('.sidebar-nav-item').forEach(el => el.classList.remove('active'));
      const active = document.getElementById(activeNavId);
      if (active) active.classList.add('active');
    }

    // Promo badge
    const promos = NeiaDB.Products.getPromos().length;
    const badge  = document.getElementById('promo-badge');
    if (badge && promos > 0) badge.style.display = '';

    // Logout
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        NeiaDB.Auth.logout();
      });
    }

    lucide.createIcons();
  }

  /* ── User Info ── */
  function initUser() {
    const session = NeiaDB.Auth.getSession();
    if (!session) return;

    const initial = (session.name || 'A').charAt(0).toUpperCase();

    ['user-avatar', 'header-avatar'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = initial;
    });

    const nameEl = document.getElementById('user-name');
    if (nameEl) nameEl.textContent = session.name;
  }

  /* ── Toast System ── */
  function getOrCreateToastContainer() {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    return container;
  }

  function showToast(type, title, message = '', duration = 4000) {
    const container = getOrCreateToastContainer();
    const icons = { success: '✓', error: '✕', warning: '⚠', info: 'ℹ' };

    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.innerHTML = `
      <span class="toast__icon">${icons[type] || 'ℹ'}</span>
      <div class="toast__body">
        <div class="toast__title">${title}</div>
        ${message ? `<div class="toast__message">${message}</div>` : ''}
      </div>
      <button class="toast__close" aria-label="Fechar">×</button>
    `;

    container.appendChild(toast);

    const closeBtn = toast.querySelector('.toast__close');
    closeBtn.addEventListener('click', () => removeToast(toast));
    setTimeout(() => removeToast(toast), duration);
    return toast;
  }

  function removeToast(toast) {
    if (!toast.parentNode) return;
    toast.classList.add('removing');
    setTimeout(() => toast.parentNode?.removeChild(toast), 300);
  }

  /* ── Confirm Modal ── */
  let modalCallback = null;

  function showModal({ icon = '⚠️', title = '', desc = '', confirmText = 'Confirmar', onConfirm = null }) {
    const backdrop = document.getElementById('modal-backdrop');
    if (!backdrop) return;

    document.getElementById('modal-icon').textContent = icon;
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-desc').textContent = desc;

    const confirmBtn = document.getElementById('modal-confirm');
    confirmBtn.textContent = confirmText;
    modalCallback = onConfirm;

    backdrop.style.display = 'flex';

    document.getElementById('modal-cancel').onclick = hideModal;
    confirmBtn.onclick = () => { hideModal(); if (modalCallback) modalCallback(); };
    backdrop.onclick = (e) => { if (e.target === backdrop) hideModal(); };
  }

  function hideModal() {
    const backdrop = document.getElementById('modal-backdrop');
    if (backdrop) backdrop.style.display = 'none';
    modalCallback = null;
  }

  /* ── Image Uploader Component ── */
  function initImageUploader(wrapperId, onImageReady) {
    const wrapper = document.getElementById(wrapperId);
    if (!wrapper) return;

    const input   = wrapper.querySelector('input[type="file"]');
    const preview = wrapper.querySelector('.image-preview') || document.getElementById(wrapperId + '-preview');

    if (!input) return;

    async function processFile(file) {
      if (!NeiaDB.Images.isValidType(file)) {
        showToast('error', 'Formato inválido', 'Use JPG, PNG ou WebP.');
        return;
      }
      if (!NeiaDB.Images.isValidSize(file)) {
        showToast('error', 'Arquivo muito grande', 'Máximo 5MB por imagem.');
        return;
      }

      const dataUrl = await NeiaDB.Images.compress(file);
      if (preview) {
        preview.style.display = 'flex';
        const thumb = preview.querySelector('.image-preview__thumb');
        const name  = preview.querySelector('.image-preview__name');
        const size  = preview.querySelector('.image-preview__size');
        if (thumb) thumb.src = dataUrl;
        if (name)  name.textContent = file.name;
        if (size)  size.textContent = NeiaDB.Images.formatSize(file.size);
      }

      if (onImageReady) onImageReady(dataUrl, file);
    }

    input.addEventListener('change', (e) => {
      if (e.target.files[0]) processFile(e.target.files[0]);
    });

    // Drag & drop
    wrapper.addEventListener('dragover', (e) => { e.preventDefault(); wrapper.classList.add('drag-over'); });
    wrapper.addEventListener('dragleave', () => wrapper.classList.remove('drag-over'));
    wrapper.addEventListener('drop', (e) => {
      e.preventDefault();
      wrapper.classList.remove('drag-over');
      if (e.dataTransfer.files[0]) processFile(e.dataTransfer.files[0]);
    });

    // Remove image
    const removeBtn = preview?.querySelector('.image-preview__remove');
    if (removeBtn) {
      removeBtn.addEventListener('click', () => {
        if (preview) preview.style.display = 'none';
        if (input) input.value = '';
        if (onImageReady) onImageReady(null, null);
      });
    }
  }

  /* ── Form Validation ── */
  function validateField(input, rules = {}) {
    const val = input.value.trim();
    let error = '';

    if (rules.required && !val) error = 'Este campo é obrigatório.';
    else if (rules.minLength && val.length < rules.minLength) error = `Mínimo ${rules.minLength} caracteres.`;
    else if (rules.min != null && Number(val) < rules.min) error = `Valor mínimo: ${rules.min}.`;
    else if (rules.pattern && !rules.pattern.test(val)) error = rules.patternMsg || 'Valor inválido.';

    const errEl = document.getElementById(input.id + '-error') || input.nextElementSibling;

    if (error) {
      input.classList.add('error');
      if (errEl && errEl.classList.contains('form-error')) {
        errEl.textContent = error;
        errEl.style.display = 'flex';
      }
      return false;
    } else {
      input.classList.remove('error');
      if (errEl && errEl.classList.contains('form-error')) errEl.style.display = 'none';
      return true;
    }
  }

  /* ── URL Params ── */
  function getParam(name) {
    return new URLSearchParams(window.location.search).get(name);
  }

  return {
    requireAuth,
    initSidebar,
    initUser,
    showToast,
    showModal,
    hideModal,
    initImageUploader,
    validateField,
    getParam
  };
})();
