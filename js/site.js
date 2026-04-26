/* ============================================================
   NEIA CONFECÇÕES — Public Site JavaScript
   ============================================================ */

(function () {
  'use strict';

  /* ── Utils ── */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const on = (el, ev, fn) => el && el.addEventListener(ev, fn);

  /* ── Toast System ── */
  let toastContainer = document.createElement('div');
  toastContainer.className = 'toast-container';
  document.body.appendChild(toastContainer);

  function showToast(type, title, message = '', duration = 4000) {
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
    toastContainer.appendChild(toast);
    on($('.toast__close', toast), 'click', () => removeToast(toast));
    setTimeout(() => removeToast(toast), duration);
    return toast;
  }

  function removeToast(toast) {
    if (!toast.parentNode) return;
    toast.classList.add('removing');
    setTimeout(() => toast.parentNode?.removeChild(toast), 300);
  }

  /* ── Data ── */
  const store    = NeiaDB.Store.get();
  const banners  = NeiaDB.Banners.getActive();
  const categories = NeiaDB.Categories.getActive();
  const products = NeiaDB.Products.getActive();

  /* ── Maintenance Mode ── */
  if (store.maintenance_mode) {
    const overlay = $('#maintenance-overlay');
    if (overlay) {
      overlay.style.display = 'flex';
      const waLink = $('#maintenance-whatsapp');
      if (waLink) waLink.href = `https://wa.me/${store.whatsapp}`;
    }
    return; // Stop rendering the page
  }

  /* ── Navbar ── */
  const navbar = $('#navbar');
  const hamburger = $('#hamburger-btn');
  const mobileMenu = $('#mobile-menu');

  function initNavbar() {
    // Hero overlay affects navbar style
    const hero = $('#inicio');
    const updateNavbar = () => {
      const scrolled = window.scrollY > 80;
      navbar.classList.toggle('navbar--scrolled', scrolled);
      navbar.classList.toggle('navbar--hero', !scrolled);
    };
    updateNavbar();
    window.addEventListener('scroll', updateNavbar, { passive: true });

    // Hamburger
    on(hamburger, 'click', () => {
      const open = mobileMenu.classList.toggle('open');
      hamburger.classList.toggle('open', open);
      hamburger.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    });

    // Close menu on link click
    $$('.mobile-menu__link').forEach(link => {
      on(link, 'click', () => {
        mobileMenu.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  /* ── Hero / Banners ── */
  let currentSlide = 0;
  let heroInterval;

  function initHero() {
    const slider = $('#hero-slider');
    const indicators = $('#hero-indicators');
    const titleEl    = $('#hero-title');
    const subtitleEl = $('#hero-subtitle');
    const labelEl    = $('#hero-label');
    const ctaEl      = $('#hero-cta');
    const cta2El     = $('#hero-cta-whatsapp');

    if (!banners.length) {
      // Default hero
      if (slider) slider.innerHTML = `<div class="hero__slide active" style="background:${NeiaDB.Banners.getAll()[0]?.bg_gradient || 'linear-gradient(135deg, #E6C5C5 0%, #D39F9F 50%, #A37070 100%)'}"></div>`;
      return;
    }

    // Create slides
    banners.forEach((b, i) => {
      const slide = document.createElement('div');
      slide.className = `hero__slide${i === 0 ? ' active' : ''}`;
      if (b.image_url) {
        slide.style.backgroundImage = `url('${b.image_url}')`;
      } else {
        slide.style.background = b.bg_gradient || 'linear-gradient(135deg, #E6C5C5 0%, #D39F9F 50%, #A37070 100%)';
      }
      slider.appendChild(slide);

      // Indicator dot
      const dot = document.createElement('button');
      dot.className = `hero__dot${i === 0 ? ' active' : ''}`;
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-selected', String(i === 0));
      dot.setAttribute('aria-label', `Banner ${i + 1}: ${b.title}`);
      dot.dataset.idx = i;
      on(dot, 'click', () => goToSlide(i));
      indicators.appendChild(dot);
    });

    function updateHeroContent(b) {
      if (labelEl) labelEl.textContent = b.label || '';
      if (titleEl) titleEl.innerHTML = b.title || '';
      if (subtitleEl) subtitleEl.textContent = b.subtitle || '';
      if (ctaEl)  { ctaEl.textContent = b.cta_text || 'Ver Coleção'; ctaEl.href = b.cta_link || '#catalogo'; }
      if (cta2El) {
        cta2El.style.display = b.cta2_text ? '' : 'none';
        cta2El.textContent = b.cta2_text || '';
        cta2El.href = b.cta2_link || '#';
        if (b.cta2_link === '#contato' || !b.cta2_link) {
          cta2El.href = `https://wa.me/${store.whatsapp}`;
          cta2El.target = '_blank';
        }
      }
    }

    function goToSlide(idx) {
      const slides = $$('.hero__slide', slider);
      const dots   = $$('.hero__dot', indicators);
      slides[currentSlide]?.classList.remove('active');
      dots[currentSlide]?.classList.remove('active');
      dots[currentSlide]?.setAttribute('aria-selected', 'false');
      currentSlide = (idx + banners.length) % banners.length;
      slides[currentSlide]?.classList.add('active');
      dots[currentSlide]?.classList.add('active');
      dots[currentSlide]?.setAttribute('aria-selected', 'true');
      updateHeroContent(banners[currentSlide]);
    }

    updateHeroContent(banners[0]);

    // Autoplay
    if (banners.length > 1) {
      heroInterval = setInterval(() => goToSlide(currentSlide + 1), 5000);
      on($('#hero-prev'), 'click', () => { clearInterval(heroInterval); goToSlide(currentSlide - 1); heroInterval = setInterval(() => goToSlide(currentSlide + 1), 5000); });
      on($('#hero-next'), 'click', () => { clearInterval(heroInterval); goToSlide(currentSlide + 1); heroInterval = setInterval(() => goToSlide(currentSlide + 1), 5000); });
    } else {
      // Hide arrows for single banner
      $$('.hero__arrow').forEach(a => a.style.display = 'none');
    }
  }

  /* ── Categories Section ── */
  function initCategories() {
    const grid = $('#categories-grid');
    if (!grid) return;

    if (!categories.length) {
      grid.innerHTML = '<p style="color:var(--color-text-light);text-align:center;grid-column:1/-1">Nenhuma categoria cadastrada.</p>';
      return;
    }

    grid.innerHTML = categories.map((cat, i) => {
      const count = NeiaDB.Categories.countProducts(cat.id);
      const slug  = cat.slug || cat.name.toLowerCase().replace(/ /g, '-');
      return `
        <a href="#catalogo" class="category-card category-card--${slug} reveal"
           style="--delay:${i * 0.08}s"
           data-filter="${cat.id}" aria-label="Ver produtos de ${cat.name}">
          ${cat.image_url
            ? `<img src="${cat.image_url}" alt="${cat.image_alt || cat.name}" class="category-card__image" loading="lazy">`
            : ''}
          <div class="category-card__overlay"></div>
          <div class="category-card__icon" aria-hidden="true">
            ${cat.icon_url 
              ? `<img src="${cat.icon_url}" alt="" class="category-card__icon-img">` 
              : `<i data-lucide="tag"></i>`}
          </div>
          <div class="category-card__content">
            <div class="category-card__name">${cat.name}</div>
            <div class="category-card__count">${count} ${count === 1 ? 'produto' : 'produtos'}</div>
          </div>
        </a>
      `;
    }).join('');

    // Click category card → filter catalog
    $$('.category-card[data-filter]', grid).forEach(card => {
      on(card, 'click', (e) => {
        e.preventDefault();
        const filterId = card.dataset.filter;
        setFilter(filterId);
        document.querySelector('#catalogo').scrollIntoView({ behavior: 'smooth' });
      });
    });
  }

  /* ── Catalog / Filtering / Search / Sort ── */
  let activeFilter = 'all';
  let searchTerm   = '';
  let sortOrder    = 'default';

  function buildTabs() {
    const tabsEl = $('#category-tabs');
    if (!tabsEl) return;

    // Update "all" count
    $('#count-all').textContent = products.length;

    // Remove existing dynamic tabs
    $$('.tab-btn[data-filter]:not([data-filter="all"])', tabsEl).forEach(t => t.remove());

    categories.forEach(cat => {
      const count = products.filter(p => p.category_id === cat.id).length;
      const btn = document.createElement('button');
      btn.className = 'tab-btn';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', 'false');
      btn.dataset.filter = cat.id;
      btn.id = `tab-${cat.id}`;
      btn.innerHTML = `${cat.name} <span class="tab-count">${count}</span>`;
      on(btn, 'click', () => setFilter(cat.id));
      tabsEl.appendChild(btn);
    });

    on($('#tab-all'), 'click', () => setFilter('all'));
  }

  function setFilter(filterId) {
    activeFilter = filterId;
    searchTerm = '';
    const searchInput = $('#product-search');
    if (searchInput) searchInput.value = '';
    const clearBtn = $('#search-clear');
    if (clearBtn) clearBtn.style.display = 'none';
    updateTabs();
    renderProducts();
  }

  function updateTabs() {
    $$('.tab-btn[data-filter]').forEach(btn => {
      const active = btn.dataset.filter === activeFilter;
      btn.classList.toggle('tab-btn--active', active);
      btn.setAttribute('aria-selected', String(active));
    });
  }

  function getFilteredProducts() {
    let list = [...products];
    if (activeFilter !== 'all') {
      list = list.filter(p => p.category_id === activeFilter);
    }
    if (searchTerm.length >= 2) {
      const t = searchTerm.toLowerCase();
      list = list.filter(p =>
        p.name.toLowerCase().includes(t) ||
        p.description?.toLowerCase().includes(t)
      );
    }
    const getPrice = p => p.is_promo && p.promo_price ? p.promo_price : p.price;
    switch (sortOrder) {
      case 'price-asc':  list.sort((a, b) => getPrice(a) - getPrice(b)); break;
      case 'price-desc': list.sort((a, b) => getPrice(b) - getPrice(a)); break;
      case 'promo':      list.sort((a, b) => (b.is_promo ? 1 : 0) - (a.is_promo ? 1 : 0)); break;
      case 'name':       list.sort((a, b) => a.name.localeCompare(b.name, 'pt')); break;
    }
    return list;
  }

  function buildWhatsAppUrl(product) {
    const msg = (store.whatsapp_message || 'Olá! Gostaria de informações sobre o produto $nome_produto.')
      .replace('$nome_produto', product.name)
      .replace('$preco', NeiaDB.Format.currency(product.is_promo ? product.promo_price : product.price));
    return `https://wa.me/${store.whatsapp}?text=${encodeURIComponent(msg)}`;
  }

  function renderProducts() {
    const grid  = $('#product-grid');
    const empty = $('#catalog-empty');
    if (!grid) return;

    const filtered = getFilteredProducts();

    if (!filtered.length) {
      grid.innerHTML = '';
      if (empty) empty.style.display = 'flex';
      return;
    }

    if (empty) empty.style.display = 'none';

    grid.innerHTML = filtered.map((p, i) => {
      const cat = NeiaDB.Categories.getById(p.category_id);
      const productUrl = `produto.html?id=${p.id}`;
      const priceStr = NeiaDB.Format.currency(p.is_promo && p.promo_price ? p.promo_price : p.price);
      return `
        <article class="product-card reveal" style="--delay:${Math.min(i, 8) * 0.07}s" data-product-id="${p.id}">
          <div class="product-card__image-wrap">
            <a href="${productUrl}" aria-label="Ver detalhes de ${p.name}" style="display:contents">
              ${p.image_url
                ? `<img src="${p.image_url}" alt="${p.image_alt || p.name}" class="product-card__image" loading="lazy">`
                : `<div class="product-card__image-placeholder" aria-label="${p.name}"><i data-lucide="package" style="width:48px;height:48px"></i></div>`
              }
            </a>
            ${p.is_promo ? `<div class="product-card__promo-badge" aria-label="Produto em promoção">PROMO</div>` : ''}
            <button class="product-card__share-btn" data-share-url="${productUrl}" data-share-name="${p.name}" aria-label="Compartilhar ${p.name}" title="Compartilhar">
              <i data-lucide="share-2"></i>
            </button>
          </div>
          <div class="product-card__body">
            <div class="product-card__category">${cat ? cat.name : ''}</div>
            <a href="${productUrl}" style="text-decoration:none;"><h3 class="product-card__name">${p.name}</h3></a>
            ${p.sizes && p.sizes.length ? `
              <div class="product-card__options">
                <span class="product-card__options-label">Tamanhos:</span>
                <div class="product-card__bubbles">
                  ${p.sizes.map(s => `<span class="product-card__bubble">${s}</span>`).join('')}
                </div>
              </div>
            ` : ''}
            ${p.colors && p.colors.length ? `
              <div class="product-card__options" style="margin-bottom: 12px;">
                <span class="product-card__options-label">Cores:</span>
                <div class="product-card__bubbles">
                  ${p.colors.map(c => `<span class="product-card__bubble">${c}</span>`).join('')}
                </div>
              </div>
            ` : ''}
            <div class="product-card__pricing">
              ${p.is_promo && p.promo_price
                ? `<span class="product-card__price-original" aria-label="Preço original">${NeiaDB.Format.currency(p.price)}</span>
                   <span class="product-card__price product-card__price--promo" aria-label="Preço promocional">${NeiaDB.Format.currency(p.promo_price)}</span>`
                : `<span class="product-card__price">${priceStr}</span>`
              }
            </div>
            <a href="${productUrl}" class="product-card__btn" aria-label="Ver detalhes de ${p.name}">
              Comprar
            </a>
          </div>
        </article>
      `;
    }).join('');

    // Re-run reveal observer for new cards
    observeReveal();
    lucide.createIcons();
  }

  function initSearch() {
    const input = $('#product-search');
    const clearBtn = $('#search-clear');
    const resetBtn = $('#reset-search');

    let searchTimeout;

    on(input, 'input', () => {
      searchTerm = input.value;
      clearBtn.style.display = searchTerm ? 'flex' : 'none';
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => {
        if (activeFilter !== 'all' && searchTerm) activeFilter = 'all';
        updateTabs();
        renderProducts();
      }, 200);
    });

    on(clearBtn, 'click', () => {
      input.value = '';
      searchTerm = '';
      clearBtn.style.display = 'none';
      updateTabs();
      renderProducts();
      input.focus();
    });

    on(resetBtn, 'click', () => {
      input.value = '';
      searchTerm = '';
      activeFilter = 'all';
      clearBtn.style.display = 'none';
      updateTabs();
      renderProducts();
    });

    const sortSelect = $('#product-sort');
    on(sortSelect, 'change', () => {
      sortOrder = sortSelect.value;
      renderProducts();
    });
  }

  /* ── Share Product ── */
  function shareProduct(url, name) {
    const fullUrl = new URL(url, window.location.href).href;
    if (navigator.share) {
      navigator.share({ title: name + ' — Neia Confecções', url: fullUrl }).catch(() => {});
    } else {
      navigator.clipboard.writeText(fullUrl).then(() => {
        showToast('success', 'Link copiado!', 'Cole no WhatsApp ou onde preferir.');
      }).catch(() => {
        showToast('info', 'Compartilhar', name);
      });
    }
  }

  function initShareButtons() {
    const grid = $('#product-grid');
    if (!grid) return;
    on(grid, 'click', (e) => {
      const btn = e.target.closest('.product-card__share-btn');
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      shareProduct(btn.dataset.shareUrl, btn.dataset.shareName);
    });
  }

  /* ── About Section ── */
  function initAbout() {
    const storeInfo = NeiaDB.Store.get();

    const aboutText = $('#about-text');
    if (aboutText) aboutText.textContent = storeInfo.about;

    const phone = $('#store-phone');
    if (phone) phone.textContent = storeInfo.phone;

    const addressEl = $('#store-address');
    if (addressEl) {
      const a = storeInfo.address;
      addressEl.textContent = `${a.street} — ${a.neighborhood}, ${a.city}/${a.state}`;
    }

    const mapsLink = $('#maps-link');
    if (mapsLink) {
      mapsLink.href = storeInfo.address.maps_url || '#';
      if (!storeInfo.address.maps_url) mapsLink.style.display = 'none';
    }

    const mapFrame = $('#store-map');
    if (mapFrame && storeInfo.address.maps_url) {
      // Use embed URL if it's an embed link, else show search
      const mapsEmbed = storeInfo.address.maps_url.includes('maps/embed')
        ? storeInfo.address.maps_url
        : `https://www.google.com/maps/embed?q=${encodeURIComponent(storeInfo.address.street + ' ' + storeInfo.address.city)}&output=embed`;
      mapFrame.src = mapsEmbed;
    }

    const hoursList = $('#store-hours-list');
    if (hoursList) {
      hoursList.innerHTML = storeInfo.hours.map(h => `
        <li>
          <span>${h.day}</span>
          <span class="${h.closed ? 'closed' : ''}">${h.closed ? 'Fechado' : `${h.open} às ${h.close}`}</span>
        </li>
      `).join('');
    }
  }

  /* ── Footer ── */
  function initFooter() {
    const storeInfo = NeiaDB.Store.get();

    const phoneLink = $('#footer-phone');
    if (phoneLink) { phoneLink.textContent = storeInfo.phone; phoneLink.href = `tel:${storeInfo.phone.replace(/\D/g,'')}` ; }

    const emailLink = $('#footer-email');
    if (emailLink) { emailLink.textContent = storeInfo.email; emailLink.href = `mailto:${storeInfo.email}`; }

    const waLink = $('#footer-whatsapp-link');
    if (waLink) waLink.href = `https://wa.me/${storeInfo.whatsapp}`;

    const copyright = $('#footer-copyright');
    if (copyright) copyright.textContent = `© ${new Date().getFullYear()} ${storeInfo.name} — Todos os direitos reservados`;

    // Social links
    const socials = $('#footer-socials');
    if (socials) {
      const icons = {
        instagram: `<svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>`,
        facebook:  `<svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>`,
        tiktok:    `<svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18"><path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.27 8.27 0 004.84 1.55V6.79a4.85 4.85 0 01-1.07-.1z"/></svg>`,
        youtube:   `<svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18"><path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>`
      };
      const links = storeInfo.social || {};
      const socialHtml = Object.entries(icons)
        .filter(([key]) => links[key])
        .map(([key, icon]) => `
          <a href="${links[key]}" class="footer-social-link" target="_blank" rel="noopener noreferrer"
             aria-label="${key.charAt(0).toUpperCase() + key.slice(1)}">
            ${icon}
          </a>
        `).join('');
      socials.innerHTML = socialHtml || '';
    }
  }

  /* ── WhatsApp FAB ── */
  function initWhatsAppFAB() {
    const fab = $('#whatsapp-fab');
    if (fab) {
      fab.href = `https://wa.me/${store.whatsapp}`;
    }
    const navWa = $('#nav-whatsapp');
    if (navWa) navWa.href = `https://wa.me/${store.whatsapp}`;
    const mobWa = $('#mob-whatsapp');
    if (mobWa) mobWa.href = `https://wa.me/${store.whatsapp}`;
    const heroCta2 = $('#hero-cta-whatsapp');
    if (heroCta2 && !banners.length) heroCta2.href = `https://wa.me/${store.whatsapp}`;
  }

  /* ── Back to Top ── */
  function initBackToTop() {
    const btn = $('#back-to-top');
    if (!btn) return;

    window.addEventListener('scroll', () => {
      btn.style.display = window.scrollY > 400 ? 'flex' : 'none';
    }, { passive: true });

    on(btn, 'click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* ── Scroll Reveal ── */
  let revealObserver;

  function observeReveal() {
    if (!('IntersectionObserver' in window)) {
      $$('.reveal').forEach(el => el.classList.add('visible'));
      return;
    }

    if (revealObserver) revealObserver.disconnect();

    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    $$('.reveal').forEach(el => revealObserver.observe(el));
  }

  /* ── Init All ── */
  function init() {
    initNavbar();
    initHero();
    initCategories();
    buildTabs();
    renderProducts();
    initSearch();
    initShareButtons();
    initAbout();
    initFooter();
    initWhatsAppFAB();
    initBackToTop();
    observeReveal();

    // Init Lucide icons
    if (typeof lucide !== 'undefined') lucide.createIcons();

    // Add reveal class to sections
    $$('.section-header, .about-content, .about-map, .footer-brand, .footer-links, .footer-contact').forEach(el => {
      el.classList.add('reveal');
    });
    observeReveal();

    // Listen for data changes (e.g. admin updates)
    window.addEventListener('neia-data-change', () => {
      location.reload(); // Simple reload on data change
    });
  }

  // DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
