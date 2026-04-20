/* ================================================================
   ČIČINA RAKIJA — script.js
   ================================================================ */

'use strict';

/* ----------------------------------------------------------------
   PRODUCT DATA
   ---------------------------------------------------------------- */
const PRODUCTS = [
    {
        id:      'sljivovica',
        name:    'ŠLJIVOVICA',
        desc:    'Kraljica među rakijama. Destilisana od najfinijih sremskih šljiva, odležala u hrastovom buretu. Bogat ukus sa notama suve šljive i vanile.',
        img:     'https://images.unsplash.com/photo-1587735243615-c03f25aaff15?w=700',
        alc:     '42%',
        method:  'Dvostruka destilacija',
        badge:   'Najprodavanije',
        premium: false,
        prices:  { '0.5 L': 1800, '0.75 L': 2500, '1 L': 3200 }
    },
    {
        id:      'kajsijevaca',
        name:    'KAJSIJEVAČA',
        desc:    'Senzualna i aromatična. Destilisana od slatkih sremskih kajsija, sa blagim i zavodljivim mirisom koji ostavlja nezaboravan utisak.',
        img:     'https://images.unsplash.com/photo-1619546952812-07d04c87f3b7?w=700',
        alc:     '40%',
        method:  'Tradicionalna metoda',
        badge:   null,
        premium: false,
        prices:  { '0.5 L': 1900, '0.75 L': 2700, '1 L': 3400 }
    },
    {
        id:      'dunjevaca',
        name:    'DUNJEVAČA',
        desc:    'Retka i ekskluzivna. Zlatno-žuta boja i intenzivan miris dunje čine ovu rakiju posebnom. Limitirana proizvodnja za istinske poznavaoce.',
        img:     'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=700',
        alc:     '40%',
        method:  'Limitirana serija',
        badge:   'Premium',
        premium: true,
        prices:  { '0.5 L': 2200, '0.75 L': 3100, '1 L': 4000 }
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
   CUSTOM CURSOR
   ---------------------------------------------------------------- */
(function initCursor() {
    const cursor   = $('cursor');
    const follower = $('cursorFollower');
    if (!cursor || !follower) return;

    let fx = 0, fy = 0;
    let cx = 0, cy = 0;

    document.addEventListener('mousemove', e => {
        cx = e.clientX;
        cy = e.clientY;
        cursor.style.left = cx + 'px';
        cursor.style.top  = cy + 'px';
    });

    function animateFollower() {
        fx += (cx - fx) * 0.12;
        fy += (cy - fy) * 0.12;
        follower.style.left = fx + 'px';
        follower.style.top  = fy + 'px';
        requestAnimationFrame(animateFollower);
    }
    animateFollower();
})();

/* ----------------------------------------------------------------
   PAGE LOADER
   ---------------------------------------------------------------- */
(function initLoader() {
    const loader = $('loader');
    const fill   = $('loaderFill');
    if (!loader) return;

    let progress = 0;
    const interval = setInterval(() => {
        progress += Math.random() * 15 + 5;
        if (progress >= 100) {
            progress = 100;
            clearInterval(interval);
            setTimeout(() => loader.classList.add('hidden'), 300);
        }
        if (fill) fill.style.width = progress + '%';
    }, 80);
})();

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

    $('ageYes').addEventListener('click', () => {
        localStorage.setItem('cr_age', '1');
        gate.style.opacity = '0';
        gate.style.transform = 'scale(1.03)';
        gate.style.transition = 'opacity 0.7s, transform 0.7s';
        setTimeout(() => gate.classList.add('hidden'), 700);
    });

    $('ageNo').addEventListener('click', () => {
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

    // Scroll effects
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

    // Mobile hamburger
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

    // Smooth scroll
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
   HERO ANIMATIONS
   ---------------------------------------------------------------- */
(function initHero() {
    const items = qsa('.reveal-hero');
    items.forEach(el => {
        const delay = parseInt(el.dataset.delay) || 0;
        setTimeout(() => el.classList.add('visible'), delay + 300);
    });

    // Parallax on hero background
    const heroBg = $('heroBg');
    if (heroBg) {
        window.addEventListener('scroll', () => {
            const y = window.scrollY;
            if (y < window.innerHeight * 1.2) {
                heroBg.style.transform = `scale(1) translateY(${y * 0.25}px)`;
            }
        }, { passive: true });
    }

    // Hide scroll hint after scroll
    const scrollHint = $('scrollHint');
    if (scrollHint) {
        window.addEventListener('scroll', () => {
            scrollHint.style.opacity = window.scrollY > 100 ? '0' : '1';
        }, { passive: true, once: false });
    }
})();

/* ----------------------------------------------------------------
   SCROLL REVEAL
   ---------------------------------------------------------------- */
(function initReveal() {
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const el    = entry.target;
            const delay = parseInt(el.dataset.delay) || 0;
            setTimeout(() => el.classList.add('visible'), delay);
            observer.unobserve(el);
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

    qsa('.reveal').forEach(el => observer.observe(el));
})();

/* ----------------------------------------------------------------
   RENDER PRODUCTS
   ---------------------------------------------------------------- */
(function renderProducts() {
    const grid = $('productsGrid');
    if (!grid) return;

    grid.innerHTML = PRODUCTS.map((p, i) => {
        const minPrice = Math.min(...Object.values(p.prices));
        const sizeOptions = Object.entries(p.prices)
            .map(([size, price]) => `<option value="${size}" data-price="${price}">${size} — ${formatPrice(price)}</option>`)
            .join('');

        return `
        <div class="product-card reveal" data-delay="${i * 120}">
            <div class="prod-img">
                <img src="${p.img}" alt="${p.name}" loading="lazy">
                ${p.badge
                    ? `<div class="prod-badge ${p.premium ? 'premium' : ''}">${p.badge}</div>`
                    : ''}
            </div>
            <div class="prod-body">
                <h3 class="prod-name">${p.name}</h3>
                <div class="prod-rule"></div>
                <p class="prod-desc">${p.desc}</p>
                <div class="prod-meta">
                    <span class="prod-tag"><i class="fas fa-percentage"></i> ${p.alc}</span>
                    <span class="prod-tag"><i class="fas fa-flask"></i> ${p.method}</span>
                </div>

                <div class="prod-order-row">
                    <div class="prod-price">
                        <small>Cena od</small>
                        ${formatPrice(minPrice)}
                    </div>
                    <select class="prod-size-sel" id="size-${p.id}" aria-label="Veličina">
                        ${sizeOptions}
                    </select>
                </div>

                <div class="prod-add-row">
                    <div class="qty-ctrl">
                        <button type="button" aria-label="Umanji" onclick="changeQty('qty-${p.id}', -1)">−</button>
                        <input type="number" id="qty-${p.id}" value="1" min="1" max="99" aria-label="Količina">
                        <button type="button" aria-label="Povećaj" onclick="changeQty('qty-${p.id}', 1)">+</button>
                    </div>
                    <button class="add-to-cart-btn" onclick="addToCart('${p.id}')" type="button">
                        <i class="fas fa-shopping-bag"></i>
                        <span>Dodaj u korpu</span>
                    </button>
                </div>
            </div>
        </div>`;
    }).join('');

    // Re-observe new .reveal elements
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const delay = parseInt(entry.target.dataset.delay) || 0;
            setTimeout(() => entry.target.classList.add('visible'), delay);
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

    qsa('#productsGrid .reveal').forEach(el => observer.observe(el));
})();

/* ----------------------------------------------------------------
   QTY CONTROL (global — called from onclick attributes)
   ---------------------------------------------------------------- */
window.changeQty = function(inputId, delta) {
    const inp = $(inputId);
    if (!inp) return;
    inp.value = Math.max(1, parseInt(inp.value || 1) + delta);
};

/* ----------------------------------------------------------------
   CART — ADD
   ---------------------------------------------------------------- */
window.addToCart = function(productId) {
    const p       = PRODUCTS.find(x => x.id === productId);
    if (!p) return;

    const sizeEl  = $('size-' + productId);
    const qtyEl   = $('qty-' + productId);
    const size    = sizeEl ? sizeEl.value : Object.keys(p.prices)[0];
    const price   = sizeEl
        ? parseInt(sizeEl.options[sizeEl.selectedIndex].dataset.price)
        : Object.values(p.prices)[0];
    const qty     = Math.max(1, parseInt(qtyEl ? qtyEl.value : 1));
    const key     = productId + '|' + size;

    const existing = cart.find(c => c.key === key);
    if (existing) {
        existing.qty += qty;
    } else {
        cart.push({ key, id: productId, name: p.name, img: p.img, size, price, qty });
    }

    saveCart();
    renderCart();
    showToast(`${p.name} (${size}) dodato u korpu`);

    // Bump cart count
    const cnt = $('cartCount');
    if (cnt) {
        cnt.classList.remove('bump');
        void cnt.offsetWidth;
        cnt.classList.add('bump');
    }
};

/* ----------------------------------------------------------------
   CART — RENDER
   ---------------------------------------------------------------- */
function saveCart() {
    localStorage.setItem('cr_cart', JSON.stringify(cart));
}

function renderCart() {
    const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
    const count = cart.reduce((s, i) => s + i.qty, 0);

    const countEl = $('cartCount');
    const totalEl = $('cartTotalEl');
    const checkoutBtn = $('goCheckout');
    const itemsEl = $('cartItemsEl');

    if (countEl) countEl.textContent = count;
    if (totalEl) totalEl.textContent = formatPrice(total);
    if (checkoutBtn) checkoutBtn.disabled = cart.length === 0;

    if (!itemsEl) return;

    if (cart.length === 0) {
        itemsEl.innerHTML = `
            <div class="cart-empty">
                <i class="fas fa-wine-bottle"></i>
                <p>Vaša korpa je prazna.<br>Izaberite rakiju iz naše ponude.</p>
            </div>`;
        return;
    }

    itemsEl.innerHTML = cart.map(item => `
        <div class="cart-item" id="ci-${item.key.replace('|','-')}">
            <img class="ci-img" src="${item.img}" alt="${item.name}">
            <div class="ci-info">
                <div class="ci-name">${item.name}</div>
                <div class="ci-size">${item.size}</div>
                <div class="ci-bottom">
                    <div class="item-qty">
                        <button type="button" onclick="cartQty('${item.key}', -1)" aria-label="Umanji">−</button>
                        <span>${item.qty}</span>
                        <button type="button" onclick="cartQty('${item.key}', 1)" aria-label="Povećaj">+</button>
                    </div>
                    <div class="ci-price">${formatPrice(item.price * item.qty)}</div>
                    <button class="remove-btn" type="button" onclick="removeItem('${item.key}')" aria-label="Ukloni">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

window.cartQty = function(key, delta) {
    const item = cart.find(c => c.key === key);
    if (!item) return;
    item.qty = Math.max(1, item.qty + delta);
    saveCart();
    renderCart();
};

window.removeItem = function(key) {
    const el = document.getElementById('ci-' + key.replace('|', '-'));
    if (el) {
        el.style.transition = 'opacity 0.3s, transform 0.3s';
        el.style.opacity = '0';
        el.style.transform = 'translateX(30px)';
        setTimeout(() => {
            cart = cart.filter(c => c.key !== key);
            saveCart();
            renderCart();
        }, 300);
    } else {
        cart = cart.filter(c => c.key !== key);
        saveCart();
        renderCart();
    }
};

// Initialize cart display
renderCart();

/* ----------------------------------------------------------------
   CART SIDEBAR — OPEN / CLOSE
   ---------------------------------------------------------------- */
(function initCartSidebar() {
    const sidebar   = $('cartSidebar');
    const overlay   = $('cartOverlay');
    const toggleBtn = $('cartToggle');
    const closeBtn  = $('cartClose');
    const checkoutBtn = $('goCheckout');

    if (!sidebar) return;

    function openCart() {
        sidebar.classList.add('open');
        overlay.classList.add('open');
        document.body.style.overflow = 'hidden';
    }

    function closeCart() {
        sidebar.classList.remove('open');
        overlay.classList.remove('open');
        document.body.style.overflow = '';
    }

    if (toggleBtn)    toggleBtn.addEventListener('click', openCart);
    if (closeBtn)     closeBtn.addEventListener('click', closeCart);
    if (overlay)      overlay.addEventListener('click', closeCart);
    if (checkoutBtn)  checkoutBtn.addEventListener('click', () => { closeCart(); openCheckout(); });
})();

/* ----------------------------------------------------------------
   CHECKOUT — OPEN / CLOSE / STEPS
   ---------------------------------------------------------------- */
function openCheckout() {
    const modal           = $('checkoutModal');
    const checkoutOverlay = $('checkoutOverlay');
    if (!modal) return;

    checkoutStep = 1;
    renderSteps();
    renderStep(1);
    $('orderConfirm').classList.remove('show');
    $('stepsEl').style.display = '';

    modal.classList.add('open');
    checkoutOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
}

function closeCheckout() {
    $('checkoutModal').classList.remove('open');
    $('checkoutOverlay').classList.remove('open');
    document.body.style.overflow = '';
}

function renderSteps() {
    qsa('.step').forEach(s => {
        const n = parseInt(s.dataset.step);
        s.classList.toggle('active', n === checkoutStep);
        s.classList.toggle('done',   n < checkoutStep);
    });

    // Connector lines
    qsa('.step-connector').forEach((c, i) => {
        c.classList.toggle('done', i + 1 < checkoutStep);
    });
}

function renderStep(n) {
    qsa('.form-step').forEach(s => s.classList.remove('active'));
    const el = $('step' + n);
    if (el) el.classList.add('active');
    checkoutStep = n;
    renderSteps();

    if (n === 4) buildReview();
}

function goStep(n) { renderStep(n); }

// Wire up close buttons
document.addEventListener('DOMContentLoaded', () => {
    const closeBtn = $('checkoutClose');
    const overlay  = $('checkoutOverlay');
    if (closeBtn) closeBtn.addEventListener('click', closeCheckout);
    if (overlay)  overlay.addEventListener('click', e => { if (e.target === overlay) closeCheckout(); });

    // Step 1 → 2
    const step1Next = $('step1Next');
    if (step1Next) step1Next.addEventListener('click', () => {
        const del = getDeliveryMethod();
        toggleAddressSection(del);
        goStep(2);
    });

    // Step 2 ← →
    const step2Prev = $('step2Prev');
    const step2Next = $('step2Next');
    if (step2Prev) step2Prev.addEventListener('click', () => goStep(1));
    if (step2Next) step2Next.addEventListener('click', validateStep2);

    // Step 3 ← →
    const step3Prev = $('step3Prev');
    const step3Next = $('step3Next');
    if (step3Prev) step3Prev.addEventListener('click', () => goStep(2));
    if (step3Next) step3Next.addEventListener('click', () => goStep(4));

    // Step 4 ← Submit
    const step4Prev  = $('step4Prev');
    const submitBtn  = $('submitOrder');
    if (step4Prev) step4Prev.addEventListener('click', () => goStep(3));
    if (submitBtn) submitBtn.addEventListener('click', submitOrder);

    // Confirm close
    const confirmClose = $('confirmClose');
    if (confirmClose) confirmClose.addEventListener('click', closeCheckout);

    // Delivery change → toggle address
    qsa('input[name="delivery"]').forEach(r => {
        r.addEventListener('change', () => toggleAddressSection(r.value));
    });
});

function toggleAddressSection(delivery) {
    const section = $('addressSection');
    if (!section) return;
    section.style.display = delivery === 'pickup' ? 'none' : '';
}

/* ----------------------------------------------------------------
   STEP 2 VALIDATION
   ---------------------------------------------------------------- */
function validateStep2() {
    const delivery  = getDeliveryMethod();
    const required  = ['firstName', 'lastName', 'phone', 'email'];
    if (delivery === 'courier') required.push('street', 'city', 'postal');

    let valid = true;

    required.forEach(f => {
        const input = $(f);
        const errEl = $('err-' + f);
        if (!input) return;
        const empty = !input.value.trim();
        input.classList.toggle('invalid', empty);
        if (errEl) errEl.classList.toggle('show', empty);
        if (empty) valid = false;
    });

    // Email format check
    const emailEl  = $('email');
    const emailErr = $('err-email');
    if (emailEl && emailEl.value && !/\S+@\S+\.\S+/.test(emailEl.value)) {
        emailEl.classList.add('invalid');
        if (emailErr) { emailErr.textContent = 'Unesite validan e-mail'; emailErr.classList.add('show'); }
        valid = false;
    }

    if (valid) goStep(3);
    else {
        // Shake effect on first invalid input
        const firstInvalid = document.querySelector('.invalid');
        if (firstInvalid) {
            firstInvalid.style.animation = 'none';
            void firstInvalid.offsetWidth;
            firstInvalid.style.animation = 'fieldShake 0.4s ease';
        }
    }
}

/* ----------------------------------------------------------------
   BUILD REVIEW (STEP 4)
   ---------------------------------------------------------------- */
function buildReview() {
    const delivery  = getDeliveryMethod();
    const payment   = getPaymentMethod();
    const deliveryLabels = { courier: 'Kurirska služba', pickup: 'Lično preuzimanje' };
    const payLabels      = { cod: 'Pouzeće', transfer: 'Bankovna uplata', card: 'Kartica' };
    const deliveryCost   = delivery === 'courier' ? 490 : 0;
    const itemsTotal     = cart.reduce((s, i) => s + i.price * i.qty, 0);

    // Summary items
    const summaryItems = $('summaryItems');
    if (summaryItems) {
        summaryItems.innerHTML = cart.map(i => `
            <div class="os-row">
                <span>${i.name} (${i.size}) × ${i.qty}</span>
                <span>${formatPrice(i.price * i.qty)}</span>
            </div>`).join('');
    }

    const setText = (id, val) => { const el = $(id); if (el) el.textContent = val; };

    setText('summaryDelivery', deliveryCost === 0 ? 'Besplatno' : formatPrice(deliveryCost));
    setText('summaryTotal',    formatPrice(itemsTotal + deliveryCost));

    const addr = delivery === 'courier'
        ? `${val('street')}, ${val('postal')} ${val('city')}`
        : 'Lično preuzimanje — Kukujevci';

    setText('revName',  `${val('firstName')} ${val('lastName')}`);
    setText('revPhone', val('phone'));
    setText('revAddr',  addr);
    setText('revDel',   deliveryLabels[delivery] + (deliveryCost ? ` (${formatPrice(deliveryCost)})` : ' (besplatno)'));
    setText('revPay',   payLabels[payment]);
}

function val(id) {
    const el = $(id);
    return el ? el.value.trim() : '';
}

/* ----------------------------------------------------------------
   SUBMIT ORDER
   ---------------------------------------------------------------- */
function submitOrder() {
    // Hide steps & form
    const stepsEl = $('stepsEl');
    if (stepsEl) stepsEl.style.display = 'none';
    qsa('.form-step').forEach(s => s.classList.remove('active'));

    // Show confirmation
    const confirmEl = $('orderConfirm');
    if (confirmEl) confirmEl.classList.add('show');

    // Generate order number
    const num = 'CR-' + Date.now().toString().slice(-6);
    const numEl = $('confirmNum');
    if (numEl) numEl.textContent = 'Broj porudžbine: #' + num;

    // Clear cart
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

    // Collect gallery items
    qsa('.gallery-item').forEach((item, i) => {
        const img = item.querySelector('img');
        if (img) galleryImages.push({ src: img.src, alt: img.alt });

        item.addEventListener('click', () => {
            lightboxIndex = i;
            showLightbox();
        });
    });

    function showLightbox() {
        const data = galleryImages[lightboxIndex];
        if (!data) return;

        lightboxImg.style.opacity = '0';
        lightboxImg.style.transform = 'scale(0.95)';

        setTimeout(() => {
            lightboxImg.src = data.src;
            lightboxImg.alt = data.alt;
            lightboxImg.style.opacity = '1';
            lightboxImg.style.transform = 'scale(1)';
            lightboxImg.style.transition = 'opacity 0.35s, transform 0.35s';
        }, 200);

        if (counter) counter.textContent = (lightboxIndex + 1) + ' / ' + galleryImages.length;

        lightbox.classList.add('open');
        document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
        lightbox.classList.remove('open');
        document.body.style.overflow = '';
    }

    function prevImage() {
        lightboxIndex = (lightboxIndex - 1 + galleryImages.length) % galleryImages.length;
        showLightbox();
    }

    function nextImage() {
        lightboxIndex = (lightboxIndex + 1) % galleryImages.length;
        showLightbox();
    }

    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (prevBtn)  prevBtn.addEventListener('click', prevImage);
    if (nextBtn)  nextBtn.addEventListener('click', nextImage);

    lightbox.addEventListener('click', e => {
        if (e.target === lightbox) closeLightbox();
    });

    // Keyboard
    document.addEventListener('keydown', e => {
        if (!lightbox.classList.contains('open')) return;
        if (e.key === 'Escape')      closeLightbox();
        if (e.key === 'ArrowLeft')   prevImage();
        if (e.key === 'ArrowRight')  nextImage();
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
   PRODUCT CARD TILT EFFECT
   ---------------------------------------------------------------- */
(function initTilt() {
    function applyTilt(card) {
        card.addEventListener('mousemove', e => {
            const rect   = card.getBoundingClientRect();
            const x      = e.clientX - rect.left;
            const y      = e.clientY - rect.top;
            const cx     = rect.width  / 2;
            const cy     = rect.height / 2;
            const rotX   = ((y - cy) / cy) * -4;
            const rotY   = ((x - cx) / cx) *  4;
            card.style.transform = `translateY(-10px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
            card.style.transition = 'transform 0.1s ease';
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
            card.style.transition = 'all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
        });
    }

    // Use MutationObserver to catch cards added by renderProducts
    const observer = new MutationObserver(() => {
        qsa('.product-card').forEach(card => {
            if (!card.dataset.tilt) {
                card.dataset.tilt = '1';
                applyTilt(card);
            }
        });
    });

    const grid = $('productsGrid');
    if (grid) observer.observe(grid, { childList: true });
})();

/* ----------------------------------------------------------------
   CSS ANIMATION INJECTION (field shake)
   ---------------------------------------------------------------- */
(function injectKeyframes() {
    const style = document.createElement('style');
    style.textContent = `
        @keyframes fieldShake {
            0%, 100% { transform: translateX(0); }
            20%       { transform: translateX(-6px); }
            40%       { transform: translateX(6px); }
            60%       { transform: translateX(-4px); }
            80%       { transform: translateX(4px); }
        }
    `;
    document.head.appendChild(style);
})();

/* ----------------------------------------------------------------
   CONSOLE EASTER EGG
   ---------------------------------------------------------------- */
console.log('%cČičina Rakija 🥂', 'font-size:2.5rem;font-weight:700;color:#c4892a;text-shadow:2px 2px 4px rgba(0,0,0,0.5);');
console.log('%cDomaća rakija iz srca Srema — Kukujevci', 'font-size:1rem;color:#ede5d2;');
console.log('%cWebsite crafted with ❤️ and rakija', 'font-size:0.85rem;color:#8a7050;font-style:italic;');
