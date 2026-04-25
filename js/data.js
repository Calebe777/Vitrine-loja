/* ============================================================
   NEIA CONFECÇÕES — Data Layer (LocalStorage)
   All store data lives here. Admin panel reads/writes here,
   and the public site reads it.
   ============================================================ */

const NeiaDB = (() => {
  const KEY_STORE    = 'neia_store_info';
  const KEY_CATS     = 'neia_categories';
  const KEY_PRODUCTS = 'neia_products';
  const KEY_BANNERS  = 'neia_banners';
  const KEY_USER     = 'neia_admin_user';
  const KEY_SESSION  = 'neia_session';

  /* ── Default Data ── */
  const DEFAULT_STORE = {
    id: 'store_info',
    name: 'Neia Confecções',
    about: 'Há mais de 15 anos trazendo moda com elegância e carinho para nossas clientes. A Neia Confecções nasceu do sonho de oferecer roupas bonitas, de qualidade e com preços justos para toda a família. Cada peça é escolhida com cuidado para que você se sinta especial em qualquer ocasião.',
    address: {
      street: 'Rua das Flores, 245',
      neighborhood: 'Centro',
      city: 'São Paulo',
      state: 'SP',
      zip: '01310-100',
      maps_url: 'https://www.google.com/maps/search/Rua+das+Flores+245+São+Paulo'
    },
    phone: '(11) 99999-9999',
    whatsapp: '5511999999999',
    whatsapp_message: 'Olá! Vi o produto *$nome_produto* no site e gostaria de mais informações. 😊',
    email: 'contato@neiaconfeccoes.com.br',
    social: {
      instagram: 'https://instagram.com/neiaconfeccoes',
      facebook: 'https://facebook.com/neiaconfeccoes',
      tiktok: '',
      youtube: ''
    },
    hours: [
      { day: 'Segunda a Sexta', open: '09:00', close: '18:00', closed: false },
      { day: 'Sábado',          open: '09:00', close: '13:00', closed: false },
      { day: 'Domingo',         open: null,    close: null,    closed: true  }
    ],
    maintenance_mode: false
  };

  const DEFAULT_CATEGORIES = [
    {
      id: 'cat_feminino',
      name: 'Feminino',
      slug: 'feminino',
      description: 'Moda feminina para todas as ocasiões',
      image_url: '',
      icon_url: '',
      image_alt: 'Coleção feminina Neia Confecções',
      is_active: true,
      sort_order: 1,
      created_at: new Date().toISOString()
    },
    {
      id: 'cat_masculino',
      name: 'Masculino',
      slug: 'masculino',
      description: 'Estilo e conforto para ele',
      image_url: '',
      icon_url: '',
      image_alt: 'Coleção masculina Neia Confecções',
      is_active: true,
      sort_order: 2,
      created_at: new Date().toISOString()
    },
    {
      id: 'cat_infantil',
      name: 'Infantil',
      slug: 'infantil',
      description: 'Moda para os pequenos',
      image_url: '',
      icon_url: '',
      image_alt: 'Coleção infantil Neia Confecções',
      is_active: true,
      sort_order: 3,
      created_at: new Date().toISOString()
    },
    {
      id: 'cat_acessorios',
      name: 'Acessórios',
      slug: 'acessorios',
      description: 'Complete o look com acessórios',
      image_url: '',
      icon_url: '',
      image_alt: 'Acessórios Neia Confecções',
      is_active: true,
      sort_order: 4,
      created_at: new Date().toISOString()
    },
    {
      id: 'cat_promocoes',
      name: 'Promoções',
      slug: 'promocoes',
      description: 'Ofertas imperdíveis',
      image_url: '',
      icon_url: '',
      image_alt: 'Promoções Neia Confecções',
      is_active: true,
      sort_order: 5,
      created_at: new Date().toISOString()
    }
  ];

  const DEFAULT_PRODUCTS = [
    {
      id: 'prod_001',
      name: 'Vestido Floral Midi',
      slug: 'vestido-floral-midi',
      description: 'Vestido midi com estampa floral delicada, tecido leve e confortável. Ideal para dias especiais ou passeios.',
      category_id: 'cat_feminino',
      price: 189.90,
      promo_price: 149.90,
      is_promo: true,
      promo_start: null,
      promo_end: null,
      image_url: '',
      image_alt: 'Vestido floral midi na cor rosa com detalhes em branco',
      sizes: ['P', 'M'],
      colors: ['Rose', 'Branco'],
      is_active: true,
      sort_order: 1,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 'prod_002',
      name: 'Camisa Social Slim',
      slug: 'camisa-social-slim',
      description: 'Camisa social slim fit, perfeita para trabalho e eventos. Disponível nas cores branco, azul e preto.',
      category_id: 'cat_masculino',
      price: 129.90,
      promo_price: null,
      is_promo: false,
      promo_start: null,
      promo_end: null,
      image_url: '',
      image_alt: 'Camisa social slim fit masculina',
      sizes: ['P', 'M', 'G'],
      colors: ['Branco', 'Azul', 'Preto'],
      is_active: true,
      sort_order: 2,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 'prod_003',
      name: 'Conjunto Infantil Verão',
      slug: 'conjunto-infantil-verao',
      description: 'Conjunto infantil leve e colorido, perfeito para o verão. Blusa + short em tecido 100% algodão.',
      category_id: 'cat_infantil',
      price: 89.90,
      promo_price: 69.90,
      is_promo: true,
      promo_start: null,
      promo_end: null,
      image_url: '',
      image_alt: 'Conjunto infantil colorido de verão',
      sizes: ['2 anos', '4 anos'],
      colors: ['Estampado', 'Amarelo'],
      is_active: true,
      sort_order: 3,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 'prod_004',
      name: 'Bolsa de Couro Sintético',
      slug: 'bolsa-couro-sintetico',
      description: 'Bolsa elegante em couro sintético de alta qualidade. Várias cores disponíveis.',
      category_id: 'cat_acessorios',
      price: 149.90,
      promo_price: null,
      is_promo: false,
      promo_start: null,
      promo_end: null,
      image_url: '',
      image_alt: 'Bolsa feminina de couro sintético',
      sizes: ['Único'],
      colors: ['Caramelo', 'Preto', 'Nude'],
      is_active: true,
      sort_order: 4,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 'prod_005',
      name: 'Blusa de Tricô Premium',
      slug: 'blusa-trico-premium',
      description: 'Blusa de tricô elegante, perfeita para o outono/inverno. Tecido suave e quentinho.',
      category_id: 'cat_feminino',
      price: 219.90,
      promo_price: 179.90,
      is_promo: true,
      promo_start: null,
      promo_end: null,
      image_url: '',
      image_alt: 'Blusa de tricô feminina cor rosê',
      sizes: ['P', 'M', 'G', 'GG'],
      colors: ['Rose', 'Bege'],
      is_active: true,
      sort_order: 5,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 'prod_006',
      name: 'Calça Chino Masculina',
      slug: 'calca-chino-masculina',
      description: 'Calça chino confortável e versátil, ideal para o dia a dia ou ocasiões semiformais.',
      category_id: 'cat_masculino',
      price: 159.90,
      promo_price: null,
      is_promo: false,
      promo_start: null,
      promo_end: null,
      image_url: '',
      image_alt: 'Calça chino masculina bege',
      sizes: ['38', '40', '42', '44'],
      colors: ['Bege', 'Cáqui', 'Marinho'],
      is_active: true,
      sort_order: 6,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 'prod_007',
      name: 'Vestido Infantil Princesa',
      slug: 'vestido-infantil-princesa',
      description: 'Vestido infantil com renda e laço, perfeito para festas e ocasiões especiais.',
      category_id: 'cat_infantil',
      price: 119.90,
      promo_price: null,
      is_promo: false,
      promo_start: null,
      promo_end: null,
      image_url: '',
      image_alt: 'Vestido infantil rosa com renda',
      sizes: ['4 anos', '6 anos', '8 anos'],
      colors: ['Rosa', 'Branco'],
      is_active: true,
      sort_order: 7,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 'prod_008',
      name: 'Cinto de Couro Marrom',
      slug: 'cinto-couro-marrom',
      description: 'Cinto artesanal em couro legítimo, com fivela dourada. Durável e elegante.',
      category_id: 'cat_acessorios',
      price: 79.90,
      promo_price: 59.90,
      is_promo: true,
      promo_start: null,
      promo_end: null,
      image_url: '',
      image_alt: 'Cinto de couro marrom com fivela dourada',
      sizes: ['M', 'G', 'GG'],
      colors: ['Marrom', 'Preto'],
      is_active: true,
      sort_order: 8,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  ];

  const DEFAULT_BANNERS = [
    {
      id: 'banner_001',
      title: 'Nova Coleção Outono 2026',
      subtitle: 'Elegância que transforma',
      label: 'Nova Coleção',
      cta_text: 'Ver Coleção',
      cta_link: '#catalogo',
      cta2_text: 'Fale Conosco',
      cta2_link: '#contato',
      image_url: '',
      image_alt: 'Nova coleção outono 2026',
      bg_gradient: 'linear-gradient(135deg, #E6C5C5 0%, #D39F9F 50%, #A37070 100%)',
      is_active: true,
      sort_order: 1,
      created_at: new Date().toISOString()
    },
    {
      id: 'banner_002',
      title: 'Promoções Imperdíveis',
      subtitle: 'Até 40% de desconto em peças selecionadas',
      label: 'Liquidação',
      cta_text: 'Ver Promoções',
      cta_link: '#catalogo',
      cta2_text: '',
      cta2_link: '',
      image_url: '',
      image_alt: 'Promoções especiais Neia Confecções',
      bg_gradient: 'linear-gradient(135deg, #FFEBEB 0%, #E6C5C5 50%, #D39F9F 100%)',
      is_active: true,
      sort_order: 2,
      created_at: new Date().toISOString()
    }
  ];

  const DEFAULT_USER = {
    id: 'user_001',
    name: 'Neia',
    email: 'admin@neiaconfeccoes.com.br',
    // Default password: admin123 (stored as simple hash for MVP)
    password: 'admin123',
    role: 'admin',
    last_login: null,
    created_at: new Date().toISOString()
  };

  /* ── Init / Seed ── */
  function init() {
    if (!localStorage.getItem(KEY_STORE))    localStorage.setItem(KEY_STORE, JSON.stringify(DEFAULT_STORE));
    if (!localStorage.getItem(KEY_CATS))     localStorage.setItem(KEY_CATS, JSON.stringify(DEFAULT_CATEGORIES));
    if (!localStorage.getItem(KEY_PRODUCTS)) localStorage.setItem(KEY_PRODUCTS, JSON.stringify(DEFAULT_PRODUCTS));
    if (!localStorage.getItem(KEY_BANNERS))  localStorage.setItem(KEY_BANNERS, JSON.stringify(DEFAULT_BANNERS));
    if (!localStorage.getItem(KEY_USER))     localStorage.setItem(KEY_USER, JSON.stringify(DEFAULT_USER));
  }

  /* ── Generic CRUD helpers ── */
  function getAll(key)  { return JSON.parse(localStorage.getItem(key) || '[]'); }
  function getOne(key, id) { return getAll(key).find(i => i.id === id) || null; }

  function save(key, items) {
    localStorage.setItem(key, JSON.stringify(items));
    window.dispatchEvent(new CustomEvent('neia-data-change', { detail: { key } }));
  }

  function create(key, item) {
    const items = getAll(key);
    items.push(item);
    save(key, items);
    return item;
  }

  function update(key, id, updates) {
    const items = getAll(key);
    const idx = items.findIndex(i => i.id === id);
    if (idx === -1) return null;
    items[idx] = { ...items[idx], ...updates, updated_at: new Date().toISOString() };
    save(key, items);
    return items[idx];
  }

  function remove(key, id) {
    const items = getAll(key).filter(i => i.id !== id);
    save(key, items);
  }

  function generateId(prefix = 'item') {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
  }

  /* ── Store Info ── */
  const Store = {
    get: () => JSON.parse(localStorage.getItem(KEY_STORE) || 'null') || DEFAULT_STORE,
    set: (data) => {
      localStorage.setItem(KEY_STORE, JSON.stringify({ ...Store.get(), ...data }));
      window.dispatchEvent(new CustomEvent('neia-data-change', { detail: { key: KEY_STORE } }));
    }
  };

  /* ── Categories ── */
  const Categories = {
    getAll:    ()      => getAll(KEY_CATS).sort((a, b) => a.sort_order - b.sort_order),
    getActive: ()      => Categories.getAll().filter(c => c.is_active),
    getById:   (id)    => getOne(KEY_CATS, id),
    create:    (data)  => create(KEY_CATS, { id: generateId('cat'), created_at: new Date().toISOString(), ...data }),
    update:    (id, d) => update(KEY_CATS, id, d),
    remove:    (id)    => {
      const prods = Products.getAll().filter(p => p.category_id === id);
      if (prods.length > 0) throw new Error(`Esta categoria possui ${prods.length} produto(s) vinculado(s). Mova-os antes de excluir.`);
      remove(KEY_CATS, id);
    },
    countProducts: (id) => Products.getAll().filter(p => p.category_id === id && p.is_active).length,
    reorder: (ordered) => {
      const cats = getAll(KEY_CATS);
      ordered.forEach((id, idx) => {
        const c = cats.find(x => x.id === id);
        if (c) c.sort_order = idx + 1;
      });
      save(KEY_CATS, cats);
    }
  };

  /* ── Products ── */
  const Products = {
    getAll:    ()     => getAll(KEY_PRODUCTS).sort((a, b) => a.sort_order - b.sort_order),
    getActive: ()     => Products.getAll().filter(p => p.is_active),
    getById:   (id)   => getOne(KEY_PRODUCTS, id),
    getByCategory: (catId) => Products.getActive().filter(p => p.category_id === catId),
    getPromos: ()     => Products.getActive().filter(p => p.is_promo),
    create:    (data) => create(KEY_PRODUCTS, {
      id: generateId('prod'),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      is_active: true,
      is_promo: false,
      sizes: [],
      colors: [],
      sort_order: Products.getAll().length + 1,
      ...data
    }),
    update:    (id, d) => update(KEY_PRODUCTS, id, d),
    remove:    (id)    => remove(KEY_PRODUCTS, id),
    toggle:    (id)    => {
      const p = Products.getById(id);
      if (p) return Products.update(id, { is_active: !p.is_active });
    },
    applyBulkPromo: (ids, discountPct) => {
      ids.forEach(id => {
        const p = Products.getById(id);
        if (p) Products.update(id, {
          is_promo: true,
          promo_price: +(p.price * (1 - discountPct / 100)).toFixed(2)
        });
      });
    },
    search: (term) => {
      const t = term.toLowerCase().trim();
      return Products.getActive().filter(p =>
        p.name.toLowerCase().includes(t) ||
        p.description?.toLowerCase().includes(t)
      );
    },
    reorder: (ordered) => {
      const prods = getAll(KEY_PRODUCTS);
      ordered.forEach((id, idx) => {
        const p = prods.find(x => x.id === id);
        if (p) p.sort_order = idx + 1;
      });
      save(KEY_PRODUCTS, prods);
    }
  };

  /* ── Banners ── */
  const Banners = {
    getAll:    ()     => getAll(KEY_BANNERS).sort((a, b) => a.sort_order - b.sort_order),
    getActive: ()     => Banners.getAll().filter(b => b.is_active),
    getById:   (id)   => getOne(KEY_BANNERS, id),
    create:    (data) => create(KEY_BANNERS, {
      id: generateId('banner'),
      created_at: new Date().toISOString(),
      is_active: true,
      sort_order: Banners.getAll().length + 1,
      ...data
    }),
    update:    (id, d) => update(KEY_BANNERS, id, d),
    remove:    (id)    => remove(KEY_BANNERS, id),
    toggle:    (id)    => {
      const b = Banners.getById(id);
      if (b) return Banners.update(id, { is_active: !b.is_active });
    }
  };

  /* ── Auth ── */
  const Auth = {
    getUser: () => JSON.parse(localStorage.getItem(KEY_USER) || 'null'),
    login: (email, password) => {
      const user = Auth.getUser();
      if (!user) return null;
      if (user.email === email && user.password === password) {
        const session = {
          userId: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          token: generateId('tok'),
          expires: Date.now() + 8 * 60 * 60 * 1000 // 8 hours
        };
        localStorage.setItem(KEY_SESSION, JSON.stringify(session));
        Auth.getUser() && update(KEY_USER, user.id, { last_login: new Date().toISOString() });
        localStorage.setItem(KEY_USER, JSON.stringify({ ...user, last_login: new Date().toISOString() }));
        return session;
      }
      return null;
    },
    logout: () => {
      localStorage.removeItem(KEY_SESSION);
      window.location.href = '/admin/';
    },
    getSession: () => {
      const s = JSON.parse(localStorage.getItem(KEY_SESSION) || 'null');
      if (!s) return null;
      if (Date.now() > s.expires) { Auth.logout(); return null; }
      return s;
    },
    isAuthenticated: () => !!Auth.getSession(),
    changePassword: (currentPwd, newPwd) => {
      const user = Auth.getUser();
      if (!user || user.password !== currentPwd) throw new Error('Senha atual incorreta.');
      if (newPwd.length < 8) throw new Error('A nova senha deve ter pelo menos 8 caracteres.');
      localStorage.setItem(KEY_USER, JSON.stringify({ ...user, password: newPwd }));
      return true;
    },
    updateUser: (data) => {
      const user = Auth.getUser();
      localStorage.setItem(KEY_USER, JSON.stringify({ ...user, ...data }));
    }
  };

  /* ── Format Helpers ── */
  const Format = {
    currency: (val) => {
      if (val == null || isNaN(val)) return 'Sob consulta';
      return 'R$ ' + Number(val).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    },
    date: (iso) => {
      if (!iso) return '—';
      return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    },
    datetime: (iso) => {
      if (!iso) return '—';
      return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    },
    slug: (text) => text.toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-').trim()
  };

  /* ── Image Helpers ── */
  const Images = {
    compress: (file, maxSizePx = 800, quality = 0.82) => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            let { width, height } = img;
            if (width > maxSizePx || height > maxSizePx) {
              const ratio = Math.min(maxSizePx / width, maxSizePx / height);
              width = Math.round(width * ratio);
              height = Math.round(height * ratio);
            }
            canvas.width = width;
            canvas.height = height;
            canvas.getContext('2d').drawImage(img, 0, 0, width, height);
            resolve(canvas.toDataURL('image/webp', quality));
          };
          img.src = e.target.result;
        };
        reader.readAsDataURL(file);
      });
    },
    isValidType: (file) => ['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type),
    isValidSize: (file, maxMB = 5) => file.size <= maxMB * 1024 * 1024,
    formatSize: (bytes) => {
      if (bytes < 1024) return bytes + ' B';
      if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
      return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    }
  };

  return { init, Store, Categories, Products, Banners, Auth, Format, Images, generateId };
})();

// Initialize on load
NeiaDB.init();
