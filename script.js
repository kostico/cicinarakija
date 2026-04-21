/* ================================================================
   ČIČINA RAKIJA — script.js  (shared across all pages)
   ================================================================ */
'use strict';

/* ----------------------------------------------------------------
   PRODUCT DATA  — slike se postavljaju kao URL
   ---------------------------------------------------------------- */
const PRODUCTS = [
    {
        id:      'lozovaca',
        name:    'LOZOVAČA',
        desc:    'Čista i osvežavajuća rakija od najfinijeg sremskog grožđa. Tradicionalna metoda destilacije u bakarnom kotlu garantuje savršen ukus i aromu.',
        img:     'lozovaca.png',
        alc:     '19%',
        method:  'Bakarni kotao',
        badge:   'Najprodavanije',
        premium: false,
        prices:  { '0.5 L': 310, '1 L': 575 }
    },
    {
        id:      'sljivovica',
        name:    'ŠLJIVOVICA',
        desc:    'Kraljica među rakijama. Destilisana od najfinijih sremskih šljiva u bakarnom kotlu. Bogat ukus sa notama suve šljive.',
        img:     'sljivovica.png',
        alc:     '19%',
        method:  'Bakarni kotao',
        badge:   null,
        premium: false,
        prices:  { '0.5 L': 80, '1 L': 575 }
    },
    {
        id:      'sljivovica-prepecena',
        name:    'PREPEČENICA ŠLJIVA',
        desc:    'Dvostruko destilisana šljivovica za one koji cene snagu i karakter. Intenzivna aroma i dugi završetak.',
        img:     '',        /* dodajte URL slike ovde */
        alc:     '40%+',
        method:  'Dvostruka destilacija',
        badge:   'Premium',
        premium: true,
        prices:  { '1 L': 670 }
    },
    {
        id:      'travarica',
        name:    'TRAVARICA',
        desc:    'Aromatična rakija sa biljnim dodacima po staroj recepturi. Savršena digestivna rakija sa prepoznatljivim biljnim karakterom.',
        img:     '',        /* dodajte URL slike ovde */
        alc:     '40%',
        method:  'Biljni ekstrakt',
        badge:   null,
        premium: false,
        prices:  { '0.5 L': 85, '1 L': 320 }
    },
    {
        id:      'lozovaca-01',
        name:    'LOZOVAČA MINI',
        desc:    'Ista vrhunska lozovača u manjoj flašici. Idealna kao poklon ili za kušanje.',
        img:     '',        /* dodajte URL slike ovde */
        alc:     '19%',
        method:  'Bakarni kotao',
        badge:   null,
        premium: false,
        prices:  { '0.1 L': 290 }
    },
    {
        id:      'vodka',
        name:    'ČIČINA VODKA',
        desc:    'Domaća vodka vrhunskog kvaliteta. Trostruko filtrirana za kristalnu čistoću i mekan ukus.',
        img:     '',        /* dodajte URL slike ovde */
        alc:     '40%',
        method:  'Trostruka filtracija',
        badge:   null,
        premium: false,
        prices:  { '0.1 L': 1421, '0.5 L': 310 }
    },
    {
        id:      'palinkovac',
        name:    'PALINKOVAC',
        desc:    'Kajsijevača iz domaćih kajsija. Senzualna aroma i mek ukus koji osvaja na prvom gutljaju.',
        img:     '',        /* dodajte URL slike ovde */
        alc:     '40%',
        method:  'Tradicionalna metoda',
        badge:   null,
        premium: false,
        prices:  { '0.5 L': 380 }
    }
];

/* ----------------------------------------------------------------
   STATE
   ---------------------------------------------------------------- */
let cart = JSON.parse(localStorage.getItem('cr_cart') || '[]');
let checkoutStep = 1;
let toastTimer   = null;
let lightboxIndex = 0;
const galleryImages = [];

/* ----------------------------------------------------------------
   UTILS
   ---------------------------------------------------------------- */
const $ = id => document.getElementById(id);
const qsa = sel => document.querySelectorAll(sel);

function formatPrice(n) {
    return n.toLocaleString('sr-RS') + ' RSD';
}
function getDeliveryMethod() {
    const el = document.querySelector('input[name="delivery"]:checked');
    return el ? el.value : 'courier';
}
function getPaymentMethod() {
    const el = document.querySelector('input[name="payment"]:checked');
    return el ? el.value : 'cod';
}

/* ----------------------------------------------------------------
   AGE GATE
   ---------------------------------------------------------------- */
(function initAgeGate() {
    const gate = $('ageGate');
    if (!gate) return;

    if (localStorage.getItem('cr_age') === '1') {
        gate.classList.add('hidden');
        return;
    }
    const yes = $('ageYes');
    const no  = $('ageNo');
    if (yes) yes.addEventListener('click', () => {
        localStorage.setItem('cr_age', '1');
        gate.style.opacity = '0';
        gate.style.transition = 'opacity 0.5s';
        setTimeout(() => gate.classList.add('hidden'), 500);
    });
    if (no) no.addEventListener('click', () => {
        window.location.href = 'https://www.google.com';
    });
})();

/* ----------------------------------------------------------------
   NAVIGATION
   ---------------------------------------------------------------- */
(function initNavbar() {
    const navbar    = $('navbar');
    const progress  = $('navProgress');
    const hamburger = $('hamburger');
    const navLinks  = $('navLinks');
    if (!navbar) return;

    function onScroll() {
        const scrolled = window.scrollY;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        navbar.classList.toggle('scrolled', scrolled > 80);
        if (progress && maxScroll > 0) {
            progress.style.width = (scrolled / maxScroll * 100) + '%';
        }
        updateActiveLink();
    }
    window.addEventListener('scroll', onScroll, { passive: true });

    function updateActiveLink() {
        const sections = qsa('section[id]');
        let current = '';
        sections.forEach(s => {
            if (window.scrollY >= s.offsetTop - 200) current = s.id;
        });
        qsa('.nav-link').forEach(l => {
            l.classList.toggle('active', l.getAttribute('href') === '#' + current);
        });
    }

    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('open');
            navLinks.classList.toggle('open');
            document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
        });
        qsa('.nav-link').forEach(l => {
            l.addEventListener('click', () => {
                hamburger.classList.remove('open');
                navLinks.classList.remove('open');
                document.body.style.overflow = '';
            });
        });
    }

    // Smooth scroll only for hash links on same page
    qsa('a[href^="#"]').forEach(a => {
        a.addEventListener('click', e => {
            const href = a.getAttribute('href');
            if (href.length > 1) {
                const target = document.querySelector(href);
                if (target) {
                    e.preventDefault();
                    window.scrollTo({ top: target.offsetTop - 75, behavior: 'smooth' });
                }
            }
        });
    });
})();

/* ----------------------------------------------------------------
   HERO REVEAL
   ---------------------------------------------------------------- */
(function initHeroReveal() {
    const items = qsa('.reveal-hero');
    items.forEach(el => {
        const delay = parseInt(el.dataset.delay) || 0;
        setTimeout(() => el.classList.add('visible'), delay + 200);
    });
})();

/* ----------------------------------------------------------------
   SCROLL REVEAL
   ---------------------------------------------------------------- */
(function initReveal() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                const delay = parseInt(e.target.dataset.delay) || 0;
                setTimeout(() => e.target.classList.add('visible'), delay);
                observer.unobserve(e.target);
            }
        });
    }, { threshold: 0.12 });

    qsa('.reveal').forEach(el => observer.observe(el));
})();

/* ----------------------------------------------------------------
   RENDER PRODUCTS
   ---------------------------------------------------------------- */
function renderProducts(containerId, filterFn) {
    const grid = $(containerId);
    if (!grid) return;

    const list = filterFn ? PRODUCTS.filter(filterFn) : PRODUCTS;

    grid.innerHTML = list.map(p => {
        const sizes = Object.keys(p.prices);
        const firstSize = sizes[0];
        const firstPrice = p.prices[firstSize];

        const imgHtml = p.img
            ? `<img src="${p.img}" alt="Čičina rakija ${p.name} - domaća rakija Kukujevci Srem" loading="lazy">`
            : `<div class="product-placeholder">
                <i class="fas fa-wine-bottle"></i>
                <span>Slika uskoro</span>
               </div>`;

        const badgeHtml = p.badge
            ? `<div class="product-badge ${p.premium ? 'premium-badge' : ''}">${p.badge}</div>`
            : '';

        const sizeBtns = sizes.map((s, i) =>
            `<button class="size-btn ${i===0?'active':''}" data-size="${s}" data-price="${p.prices[s]}" data-product="${p.id}">${s}</button>`
        ).join('');

        return `
        <div class="product-card reveal" data-product-id="${p.id}">
            <div class="product-img-wrap">
                ${imgHtml}
                ${badgeHtml}
            </div>
            <div class="product-info">
                <div class="product-name">${p.name}</div>
                <div class="product-meta">
                    <span class="product-alc">${p.alc} alc.</span>
                    <span class="product-method">${p.method}</span>
                </div>
                <p class="product-desc">${p.desc}</p>
                <div class="product-sizes">
                    <span class="size-label">ODABERITE VELIČINU</span>
                    <div class="size-opts">${sizeBtns}</div>
                </div>
                <div class="product-footer">
                    <div class="product-price" id="price-${p.id}">
                        ${formatPrice(firstPrice)}
                    </div>
                    <button class="btn-add" data-id="${p.id}" data-size="${firstSize}" data-price="${firstPrice}">
                        <i class="fas fa-shopping-bag"></i> Dodaj
                    </button>
                </div>
            </div>
        </div>`;
    }).join('');

    // Re-init reveal for dynamically added cards
    qsa('.product-card.reveal').forEach(el => {
        const observer = new IntersectionObserver(entries => {
            entries.forEach(e => {
                if (e.isIntersecting) {
                    e.target.classList.add('visible');
                    observer.unobserve(e.target);
                }
            });
        }, { threshold: 0.1 });
        observer.observe(el);
    });

    // Size button clicks
    grid.addEventListener('click', e => {
        const sizeBtn = e.target.closest('.size-btn');
        if (sizeBtn) {
            const productId = sizeBtn.dataset.product;
            const card = sizeBtn.closest('.product-card');
            card.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
            sizeBtn.classList.add('active');

            const price = parseInt(sizeBtn.dataset.price);
            const size  = sizeBtn.dataset.size;
            const priceEl = $('price-' + productId);
            if (priceEl) priceEl.textContent = formatPrice(price);

            const addBtn = card.querySelector('.btn-add');
            if (addBtn) {
                addBtn.dataset.size  = size;
                addBtn.dataset.price = price;
            }
            return;
        }

        const addBtn = e.target.closest('.btn-add');
        if (addBtn) {
            const id    = addBtn.dataset.id;
            const size  = addBtn.dataset.size;
            const price = parseInt(addBtn.dataset.price);
            const prod  = PRODUCTS.find(p => p.id === id);
            if (prod) addToCart(prod, size, price);
        }
    });
}

/* ----------------------------------------------------------------
   CART
   ---------------------------------------------------------------- */
function saveCart() {
    localStorage.setItem('cr_cart', JSON.stringify(cart));
}

function addToCart(product, size, price) {
    const existing = cart.find(i => i.id === product.id && i.size === size);
    if (existing) {
        existing.qty++;
    } else {
        cart.push({ id: product.id, name: product.name, img: product.img, size, price, qty: 1 });
    }
    saveCart();
    renderCart();
    showToast(`${product.name} (${size}) dodato u korpu`);
}

function renderCart() {
    const el    = $('cartItemsEl');
    const count = $('cartCount');
    const total = $('cartTotalEl');
    const btn   = $('goCheckout');

    const totalQty   = cart.reduce((s, i) => s + i.qty, 0);
    const totalPrice = cart.reduce((s, i) => s + i.price * i.qty, 0);

    if (count) count.textContent = totalQty;
    if (total) total.textContent = formatPrice(totalPrice);
    if (btn)   btn.disabled = cart.length === 0;

    if (!el) return;

    if (cart.length === 0) {
        el.innerHTML = `<div class="cart-empty"><i class="fas fa-shopping-bag"></i><p>Vaša korpa je prazna</p></div>`;
        return;
    }

    el.innerHTML = cart.map(item => `
        <div class="cart-item" data-item-id="${item.id}" data-item-size="${item.size}">
            <div class="ci-img">
                ${item.img
                    ? `<img src="${item.img}" alt="${item.name}">`
                    : `<i class="fas fa-wine-bottle" style="color:rgba(196,137,42,0.3);font-size:1.8rem;"></i>`}
            </div>
            <div class="ci-info">
                <div class="ci-name">${item.name}</div>
                <div class="ci-size">${item.size}</div>
                <div class="ci-controls">
                    <button class="ci-qty-btn ci-minus"><i class="fas fa-minus"></i></button>
                    <span class="ci-qty">${item.qty}</span>
                    <button class="ci-qty-btn ci-plus"><i class="fas fa-plus"></i></button>
                    <button class="ci-remove" title="Ukloni"><i class="fas fa-trash-alt"></i></button>
                </div>
            </div>
            <div class="ci-price">${formatPrice(item.price * item.qty)}</div>
        </div>`).join('');

    el.querySelectorAll('.cart-item').forEach(row => {
        const id   = row.dataset.itemId;
        const size = row.dataset.itemSize;

        row.querySelector('.ci-minus').addEventListener('click', () => {
            const idx = cart.findIndex(i => i.id === id && i.size === size);
            if (idx > -1) {
                if (cart[idx].qty > 1) cart[idx].qty--;
                else cart.splice(idx, 1);
                saveCart(); renderCart();
            }
        });
        row.querySelector('.ci-plus').addEventListener('click', () => {
            const idx = cart.findIndex(i => i.id === id && i.size === size);
            if (idx > -1) { cart[idx].qty++; saveCart(); renderCart(); }
        });
        row.querySelector('.ci-remove').addEventListener('click', () => {
            const idx = cart.findIndex(i => i.id === id && i.size === size);
            if (idx > -1) { cart.splice(idx, 1); saveCart(); renderCart(); }
        });
    });
}

/* ----------------------------------------------------------------
   CART SIDEBAR TOGGLE
   ---------------------------------------------------------------- */
(function initCartSidebar() {
    const sidebar  = $('cartSidebar');
    const overlay  = $('cartOverlay');
    const toggleBtn= $('cartToggle');
    const closeBtn = $('cartClose');
    const checkoutBtn = $('goCheckout');

    function openCart() {
        if (sidebar)  sidebar.classList.add('open');
        if (overlay)  overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
    function closeCart() {
        if (sidebar)  sidebar.classList.remove('open');
        if (overlay)  overlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (toggleBtn) toggleBtn.addEventListener('click', openCart);
    if (closeBtn)  closeBtn.addEventListener('click', closeCart);
    if (overlay)   overlay.addEventListener('click', closeCart);

    if (checkoutBtn) checkoutBtn.addEventListener('click', () => {
        closeCart();
        openCheckout();
    });

    renderCart();
})();

/* ----------------------------------------------------------------
   CHECKOUT
   ---------------------------------------------------------------- */
function openCheckout() {
    const modal   = $('checkoutModal');
    const overlay = $('checkoutOverlay');
    if (!modal) return;
    checkoutStep = 1;
    goStep(1);
    modal.classList.add('open');
    if (overlay) overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}
function closeCheckout() {
    const modal   = $('checkoutModal');
    const overlay = $('checkoutOverlay');
    if (modal)   modal.classList.remove('open');
    if (overlay) overlay.classList.remove('active');
    document.body.style.overflow = '';
}

function goStep(n) {
    checkoutStep = n;
    qsa('.form-step').forEach(s => s.classList.remove('active'));
    qsa('.step').forEach(s => {
        const sn = parseInt(s.dataset.step);
        s.classList.toggle('active', sn === n);
        s.classList.toggle('done', sn < n);
    });
    const stepEl = $('step' + n);
    if (stepEl) stepEl.classList.add('active');
    if (n === 4) buildReview();
}

(function initCheckout() {
    const closeBtn = $('checkoutClose');
    const overlay  = $('checkoutOverlay');
    if (closeBtn) closeBtn.addEventListener('click', closeCheckout);
    if (overlay)  overlay.addEventListener('click', closeCheckout);

    const s1n = $('step1Next'), s2p = $('step2Prev'), s2n = $('step2Next'),
          s3p = $('step3Prev'), s3n = $('step3Next'), s4p = $('step4Prev'),
          sub = $('submitOrder'), confClose = $('confirmClose');

    if (s1n) s1n.addEventListener('click', () => goStep(2));
    if (s2p) s2p.addEventListener('click', () => goStep(1));
    if (s2n) s2n.addEventListener('click', validateStep2);
    if (s3p) s3p.addEventListener('click', () => goStep(2));
    if (s3n) s3n.addEventListener('click', () => goStep(4));
    if (s4p) s4p.addEventListener('click', () => goStep(3));
    if (sub) sub.addEventListener('click', submitOrder);
    if (confClose) confClose.addEventListener('click', closeCheckout);

    // Toggle address visibility
    qsa('input[name="delivery"]').forEach(radio => {
        radio.addEventListener('change', () => {
            const addr = $('addressSection');
            if (addr) addr.style.display = radio.value === 'courier' ? '' : 'none';
        });
    });
})();

function validateStep2() {
    const delivery = getDeliveryMethod();
    let valid = true;

    const required = ['firstName', 'lastName', 'phone', 'email'];
    if (delivery === 'courier') required.push('street', 'city', 'postal');

    required.forEach(id => {
        const el  = $(id);
        const err = $('err-' + id);
        if (!el) return;
        const empty = el.value.trim() === '';
        el.classList.toggle('invalid', empty);
        if (err) err.classList.toggle('show', empty);
        if (empty) valid = false;
    });

    if (valid) goStep(3);
}

function buildReview() {
    const delivery  = getDeliveryMethod();
    const payment   = getPaymentMethod();
    const dlabels   = { courier: 'Kurirska služba', pickup: 'Lično preuzimanje' };
    const plabels   = { cod: 'Pouzeće', transfer: 'Bankovna uplata', card: 'Kartica' };
    const dcost     = delivery === 'courier' ? 490 : 0;
    const itemTotal = cart.reduce((s, i) => s + i.price * i.qty, 0);

    const si = $('summaryItems');
    if (si) si.innerHTML = cart.map(i =>
        `<div class="os-row"><span>${i.name} (${i.size}) × ${i.qty}</span><span>${formatPrice(i.price * i.qty)}</span></div>`
    ).join('');

    const set = (id, v) => { const el=$(id); if(el) el.textContent=v; };
    set('summaryDelivery', dcost ? formatPrice(dcost) : 'Besplatno');
    set('summaryTotal', formatPrice(itemTotal + dcost));

    const addr = delivery === 'courier'
        ? `${val('street')}, ${val('postal')} ${val('city')}`
        : 'Lično preuzimanje — Kukujevci';

    set('revName',  `${val('firstName')} ${val('lastName')}`);
    set('revPhone', val('phone'));
    set('revAddr',  addr);
    set('revDel',   dlabels[delivery] + (dcost ? ` (${formatPrice(dcost)})` : ' (besplatno)'));
    set('revPay',   plabels[payment]);
}

function val(id) { const el=$(id); return el ? el.value.trim() : ''; }

function submitOrder() {
    const stepsEl = $('stepsEl');
    if (stepsEl) stepsEl.style.display = 'none';
    qsa('.form-step').forEach(s => s.classList.remove('active'));
    const confirmEl = $('orderConfirm');
    if (confirmEl) confirmEl.classList.add('show');
    const num = 'CR-' + Date.now().toString().slice(-6);
    const numEl = $('confirmNum');
    if (numEl) numEl.textContent = 'Broj porudžbine: #' + num;
    cart = [];
    saveCart();
    renderCart();
}

/* ----------------------------------------------------------------
   GALLERY LIGHTBOX
   ---------------------------------------------------------------- */
(function initLightbox() {
    const lightbox    = $('lightbox');
    const lightboxImg = $('lightboxImg');
    const closeBtn    = $('lightboxClose');
    const prevBtn     = $('lightboxPrev');
    const nextBtn     = $('lightboxNext');
    const counter     = $('lightboxCounter');
    if (!lightbox) return;

    qsa('.gallery-item').forEach((item, i) => {
        const img = item.querySelector('img');
        if (img) galleryImages.push({ src: img.src, alt: img.alt });
        item.addEventListener('click', () => { lightboxIndex = i; showLightbox(); });
    });

    function showLightbox() {
        const data = galleryImages[lightboxIndex];
        if (!data) return;
        lightboxImg.style.opacity = '0';
        setTimeout(() => {
            lightboxImg.src = data.src;
            lightboxImg.alt = data.alt;
            lightboxImg.style.opacity = '1';
            lightboxImg.style.transition = 'opacity 0.3s';
        }, 200);
        if (counter) counter.textContent = (lightboxIndex + 1) + ' / ' + galleryImages.length;
        lightbox.classList.add('open');
        document.body.style.overflow = 'hidden';
    }
    function closeLightbox() { lightbox.classList.remove('open'); document.body.style.overflow = ''; }
    function prevImage() { lightboxIndex = (lightboxIndex - 1 + galleryImages.length) % galleryImages.length; showLightbox(); }
    function nextImage() { lightboxIndex = (lightboxIndex + 1) % galleryImages.length; showLightbox(); }

    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (prevBtn)  prevBtn.addEventListener('click', prevImage);
    if (nextBtn)  nextBtn.addEventListener('click', nextImage);
    lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
    document.addEventListener('keydown', e => {
        if (!lightbox.classList.contains('open')) return;
        if (e.key === 'Escape')     closeLightbox();
        if (e.key === 'ArrowLeft')  prevImage();
        if (e.key === 'ArrowRight') nextImage();
    });
})();

/* ----------------------------------------------------------------
   TOAST
   ---------------------------------------------------------------- */
function showToast(message) {
    const toast = $('toast');
    const msg   = $('toastMsg');
    if (!toast || !msg) return;
    msg.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}

/* ----------------------------------------------------------------
   PRODUCT FILTER (proizvodi.html)
   ---------------------------------------------------------------- */
(function initFilter() {
    qsa('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            qsa('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const filter = btn.dataset.filter;
            renderProducts('productsGrid', filter === 'all' ? null : p => p.id.includes(filter) || p.name.toLowerCase().includes(filter));
        });
    });
})();

/* ----------------------------------------------------------------
   INIT
   ---------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
    if ($('productsGrid')) renderProducts('productsGrid');
    if ($('productsGridHome')) renderProducts('productsGridHome', null);
});
