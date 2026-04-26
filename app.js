// Initialize Lucide icons
lucide.createIcons();

// --- Navbar Scroll Effect ---
window.addEventListener('scroll', () => {
    const nav = document.getElementById('main-nav');
    if (window.scrollY > 20) {
        nav.classList.add('shadow-md', 'py-1');
        nav.classList.remove('py-3');
    } else {
        nav.classList.remove('shadow-md', 'py-1');
        nav.classList.add('py-3');
    }
});

// --- Simple Intersection Observer for scroll animations ---
const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.1
};

const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.animationPlayState = 'running';
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

document.addEventListener('DOMContentLoaded', () => {
    const animatedElements = document.querySelectorAll('.fade-in-up');
    animatedElements.forEach(el => observer.observe(el));
    attachHomeCarouselCartActions();
    initializeSearch();
    initializeCorporateFormValidation();
    initializeCursorHearts();
    initializeHeroAutoSlider();
    initializeProductPreview();
    initializeFreeWheel();
});

const freeWheelPrizes = [
    'Mascarilla Facial',
    'Esponjas',
    'Espejo',
    'Ganchitos',
    'Aretes',
    'Regalo sorpresa'
];
let freeWheelRotation = 0;
let freeWheelSpinning = false;
let freeWheelSelectedPrize = null;
let freeWheelCanClaim = false;
let mobileFreeCtaDismissed = false;

function persistFreeWheelState() {
    const payload = {
        selectedPrize: freeWheelSelectedPrize,
        canClaim: freeWheelCanClaim,
        ctaDismissed: mobileFreeCtaDismissed
    };
    localStorage.setItem('momentosFreeWheelState', JSON.stringify(payload));
}

function restoreFreeWheelState() {
    const raw = localStorage.getItem('momentosFreeWheelState');
    if (!raw) return;
    try {
        const state = JSON.parse(raw);
        freeWheelSelectedPrize = state.selectedPrize || null;
        freeWheelCanClaim = Boolean(state.canClaim);
        mobileFreeCtaDismissed = Boolean(state.ctaDismissed);
    } catch (e) {
        localStorage.removeItem('momentosFreeWheelState');
    }
}

window.openFreeWheelFromMobile = function() {
    mobileFreeCtaDismissed = true;
    const mobileCta = document.getElementById('mobile-free-cta');
    if (mobileCta) mobileCta.classList.add('hidden');
    persistFreeWheelState();
    toggleFreeWheel(true);
};

window.toggleFreeWheel = function(forceOpen) {
    const overlay = document.getElementById('free-wheel-overlay');
    const modal = document.getElementById('free-wheel-modal');
    const mobileCta = document.getElementById('mobile-free-cta');
    if (!overlay || !modal) return;

    const shouldOpen = typeof forceOpen === 'boolean' ? forceOpen : overlay.classList.contains('hidden');
    if (shouldOpen) {
        overlay.classList.remove('hidden');
        modal.classList.remove('hidden');
        if (mobileCta) mobileCta.classList.add('hidden');
    } else {
        overlay.classList.add('hidden');
        modal.classList.add('hidden');
        if (mobileCta && !mobileFreeCtaDismissed) mobileCta.classList.remove('hidden');
    }
};

function initializeFreeWheel() {
    restoreFreeWheelState();
    const mobileCta = document.getElementById('mobile-free-cta');
    if (mobileCta && mobileFreeCtaDismissed) mobileCta.classList.add('hidden');
    if (freeWheelSelectedPrize) {
        const resultEl = document.getElementById('free-wheel-result');
        const spinBtn = document.getElementById('free-wheel-spin-btn');
        if (resultEl) {
            resultEl.className = `mt-4 text-sm font-semibold text-center ${freeWheelCanClaim ? 'text-emerald-700' : 'text-amber-700'}`;
            resultEl.innerText = freeWheelCanClaim
                ? `Te toco: ${freeWheelSelectedPrize} 🎉 Premio activado.`
                : `Te toco: ${freeWheelSelectedPrize}. Este premio puede reclamarse por una compra mayor a S/ 30.`;
        }
        if (spinBtn) {
            spinBtn.innerText = 'Reclamar';
            spinBtn.setAttribute('onclick', 'claimFreeWheelPrize()');
        }
    }
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') toggleFreeWheel(false);
    });
}

window.spinFreeWheel = function() {
    if (freeWheelSpinning) return;
    const resultEl = document.getElementById('free-wheel-result');
    const disc = document.getElementById('free-wheel-disc');
    const spinBtn = document.getElementById('free-wheel-spin-btn');
    if (!resultEl || !disc || !spinBtn) return;

    freeWheelSpinning = true;
    spinBtn.disabled = true;
    spinBtn.innerText = 'Girando...';
    spinBtn.setAttribute('onclick', 'spinFreeWheel()');
    resultEl.className = 'mt-4 text-sm font-semibold text-center text-stone-700';
    resultEl.innerText = 'Girando...';

    const prizeIndex = Math.floor(Math.random() * freeWheelPrizes.length);
    const sliceDeg = 360 / freeWheelPrizes.length;
    const targetDeg = (360 - (prizeIndex * sliceDeg + sliceDeg / 2)) % 360;
    freeWheelRotation += 1440 + targetDeg;
    disc.style.transform = `rotate(${freeWheelRotation}deg)`;

    setTimeout(() => {
        freeWheelSelectedPrize = freeWheelPrizes[prizeIndex];
        const cartTotal = globalCart.reduce((sum, item) => sum + (item.price * item.qty), 0);
        freeWheelCanClaim = cartTotal > 30;
        resultEl.className = `mt-4 text-sm font-semibold text-center ${freeWheelCanClaim ? 'text-emerald-700' : 'text-amber-700'}`;
        resultEl.innerText = freeWheelCanClaim
            ? `Te toco: ${freeWheelSelectedPrize} 🎉 Premio activado.`
            : `Te toco: ${freeWheelSelectedPrize}. Este premio puede reclamarse por una compra mayor a S/ 30.`;
        persistFreeWheelState();
        freeWheelSpinning = false;
        spinBtn.disabled = false;
        spinBtn.innerText = 'Reclamar';
        spinBtn.setAttribute('onclick', 'claimFreeWheelPrize()');
        renderCartSidebar();
    }, 3300);
};

window.claimFreeWheelPrize = function() {
    if (!freeWheelSelectedPrize) return;
    toggleFreeWheel(false);
    if (!isCartOpen) toggleCart();
    else renderCartSidebar();
};

window.toggleProductPreview = function(forceOpen) {
    const overlay = document.getElementById('product-preview-overlay');
    const modal = document.getElementById('product-preview-modal');
    if (!overlay || !modal) return;

    const shouldOpen = typeof forceOpen === 'boolean' ? forceOpen : overlay.classList.contains('hidden');
    if (shouldOpen) {
        overlay.classList.remove('hidden');
        modal.classList.remove('hidden');
    } else {
        overlay.classList.add('hidden');
        modal.classList.add('hidden');
    }
};

window.openProductPreview = function(imgSrc, titleText) {
    const img = document.getElementById('product-preview-image');
    const title = document.getElementById('product-preview-title');
    if (!img || !title) return;
    img.src = imgSrc;
    title.innerText = titleText || 'Vista del producto';
    toggleProductPreview(true);
};

function initializeProductPreview() {
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') toggleProductPreview(false);
    });
}

function initializeHeroAutoSlider() {
    const heroImage = document.getElementById('hero-main-image');
    if (!heroImage) return;

    const slides = [
        'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=900&fit=crop',
        'https://images.unsplash.com/photo-1558301211-0d8c8ddee6ec?q=80&w=900&fit=crop',
        'https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?q=80&w=900&fit=crop',
        'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=900&fit=crop'
    ];

    let current = 0;
    heroImage.style.transition = 'opacity 450ms ease';

    setInterval(() => {
        current = (current + 1) % slides.length;
        heroImage.style.opacity = '0';
        setTimeout(() => {
            heroImage.src = slides[current];
            heroImage.style.opacity = '1';
        }, 220);
    }, 3000);
}

function initializeCursorHearts() {
    let lastTime = 0;
    let lastX = 0;
    let lastY = 0;
    const hearts = ['❤', '♥', '♡'];

    document.addEventListener('mousemove', event => {
        const now = Date.now();
        const dx = Math.abs(event.clientX - lastX);
        const dy = Math.abs(event.clientY - lastY);
        if (now - lastTime < 40 || (dx + dy) < 8) return;

        lastTime = now;
        lastX = event.clientX;
        lastY = event.clientY;

        const heart = document.createElement('span');
        heart.className = 'cursor-heart';
        heart.textContent = hearts[Math.floor(Math.random() * hearts.length)];
        heart.style.left = `${event.clientX}px`;
        heart.style.top = `${event.clientY}px`;
        document.body.appendChild(heart);

        setTimeout(() => heart.remove(), 900);
    }, { passive: true });
}

function triggerHeartBurst(sourceEl) {
    if (!sourceEl || !sourceEl.getBoundingClientRect) return;
    const rect = sourceEl.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const burst = document.createElement('div');
    burst.className = 'heart-burst';
    burst.style.left = `${centerX}px`;
    burst.style.top = `${centerY}px`;

    const hearts = ['❤', '♥', '♡', '💖'];
    const particles = 16;
    for (let i = 0; i < particles; i++) {
        const particle = document.createElement('span');
        particle.className = 'heart-particle';
        particle.textContent = hearts[Math.floor(Math.random() * hearts.length)];
        particle.style.setProperty('--angle', `${(360 / particles) * i}deg`);
        particle.style.setProperty('--distance', `${24 + Math.random() * 26}px`);
        particle.style.color = i % 2 === 0 ? '#e11d48' : '#fb7185';
        burst.appendChild(particle);
    }

    document.body.appendChild(burst);
    setTimeout(() => burst.remove(), 900);
}

// --- Horizontal Scroll functions (Carousels) ---
window.scrollSlider = function(direction, id) {
    const container = document.getElementById(id);
    const scrollAmount = 300;
    if (container) {
        container.scrollBy({
            left: direction === 'left' ? -scrollAmount : scrollAmount,
            behavior: 'smooth'
        });
    }
};

// --- SINGLE PAGE APPLICATION LOGIC --- //

// Database
const db = {
    tortas: [
        { id: 't1', name: 'Red Velvet "Amour"', price: 160.00, tag: 'TOP SELLER', img: 'https://images.unsplash.com/photo-1558301211-0d8c8ddee6ec?q=80&w=400&fit=crop' },
        { id: 't2', name: 'Bodas "Eternity"', price: 320.00, tag: 'EXCLUSIVO', img: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=400&fit=crop' },
        { id: 't3', name: 'Chocolate "Noir"', price: 140.00, img: 'https://images.unsplash.com/photo-1557308536-ee471ef2c390?q=80&w=400&fit=crop' },
        { id: 't4', name: 'Fresa "Love"', price: 130.00, img: 'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?q=80&w=400&fit=crop' },
        { id: 't5', name: 'Vainilla "Imperial"', price: 150.00, img: 'https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?q=80&w=400&fit=crop' }
    ],
    boxes: [
        { id: 'b1', name: 'Box "Spa & Relax"', price: 240.00, tag: 'NUEVO', img: 'https://images.unsplash.com/photo-1620916297397-a4a5402a3c6c?q=80&w=400&fit=crop' },
        { id: 'b2', name: 'Box "Gold Edition"', price: 280.00, img: 'https://images.unsplash.com/photo-1607525381832-7caced2e71e7?q=80&w=400&fit=crop' },
        { id: 'b3', name: 'Box "Red Roses"', price: 210.00, img: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=400&fit=crop' },
        { id: 'b4', name: 'Box "Beauty"', price: 195.00, img: 'https://images.unsplash.com/photo-1513201099705-a9746e1e201f?q=80&w=400&fit=crop' },
        { id: 'b5', name: 'Box "Choco Trufas"', price: 160.00, img: 'https://images.unsplash.com/photo-1555047204-f51c5e58cdec?q=80&w=400&fit=crop' }
    ],
    desayunos: [
        { id: 'd1', name: 'Desayuno "Buenos Días"', price: 185.00, tag: 'POPULAR', img: 'https://images.unsplash.com/photo-1540331547168-8b63109225b7?q=80&w=400&fit=crop' },
        { id: 'd2', name: 'Desayuno "Romántico"', price: 210.00, img: 'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?q=80&w=400&fit=crop' },
        { id: 'd3', name: 'Brunch "Gourmet"', price: 250.00, img: 'https://images.unsplash.com/photo-1506084868230-bb9d95c24759?q=80&w=400&fit=crop' },
        { id: 'd4', name: 'Coffee Lover Box', price: 140.00, img: 'https://images.unsplash.com/photo-1495474472202-4acdd7107ff7?q=80&w=400&fit=crop' }
    ],
    arreglos: [
        { id: 'a1', name: 'Ramo "Pasión"', price: 190.00, tag: 'SAN VALENTÍN', img: 'https://images.unsplash.com/photo-1563241527-3004b7be0ffd?q=80&w=400&fit=crop' },
        { id: 'a2', name: 'Orquídeas Blancas', price: 220.00, img: 'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?q=80&w=400&fit=crop' },
        { id: 'a3', name: 'Rosas "Eternas"', price: 280.00, tag: 'EXCLUSIVO', img: 'https://images.unsplash.com/photo-1452827073306-6e6e6e23297a?q=80&w=400&fit=crop' },
        { id: 'a4', name: 'Tulipanes de Amor', price: 175.00, img: 'https://images.unsplash.com/photo-1562690868-60bbe7293e94?q=80&w=400&fit=crop' }
    ],
    giftsets: [
        { id: 'g1', name: 'Set "Joya & Rosas"', price: 350.00, tag: 'VIP', img: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=400&fit=crop' },
        { id: 'g2', name: 'Set "Ritual de Baño"', price: 190.00, img: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?q=80&w=400&fit=crop' }
    ]
};

const categoryTitles = {
    tortas: 'Tortas Premium',
    boxes: 'Luxury Boxes',
    desayunos: 'Desayunos VIP',
    arreglos: 'Arreglos Florales',
    giftsets: 'Gift Sets'
};

function normalizeText(text) {
    return (text || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
}

function getAllSearchableProducts() {
    return Object.keys(db).flatMap(categoryKey =>
        db[categoryKey].map(product => ({
            ...product,
            categoryKey: categoryKey,
            categoryTitle: categoryTitles[categoryKey] || categoryKey
        }))
    );
}

function renderSearchResults(results, query) {
    const resultsContainer = document.getElementById('search-results');
    if (!resultsContainer) return;

    if (!query) {
        resultsContainer.innerHTML = '<p class="text-sm text-stone-500">Empieza a escribir para buscar en todo el catálogo.</p>';
        return;
    }

    if (results.length === 0) {
        resultsContainer.innerHTML = '<p class="text-sm text-stone-500">No encontramos productos con ese nombre.</p>';
        return;
    }

    resultsContainer.innerHTML = '';
    results.forEach(item => {
        resultsContainer.insertAdjacentHTML('beforeend', `
            <div class="flex items-center gap-3 p-3 rounded-xl border border-stone-100 hover:border-stone-200 mb-3">
                <img src="${item.img}" alt="${item.name}" class="w-14 h-14 rounded-lg object-cover">
                <div class="flex-1 min-w-0">
                    <p class="font-bold text-sm text-brand-black truncate">${item.name}</p>
                    <p class="text-xs text-stone-500">${item.categoryTitle}</p>
                    <p class="text-sm font-bold text-rose-600">S/ ${item.price.toFixed(2)}</p>
                </div>
                <button type="button" onclick="addToCart('${item.categoryKey}', '${item.id}', this)" class="shrink-0 bg-brand-black text-white text-xs font-bold px-3 py-2 rounded-full hover:bg-rose-600 transition">
                    Agregar
                </button>
            </div>
        `);
    });
}

window.toggleSearch = function(forceOpen) {
    const overlay = document.getElementById('search-overlay');
    const modal = document.getElementById('search-modal');
    const input = document.getElementById('search-input');
    if (!overlay || !modal || !input) return;

    const shouldOpen = typeof forceOpen === 'boolean' ? forceOpen : overlay.classList.contains('hidden');

    if (shouldOpen) {
        overlay.classList.remove('hidden');
        modal.classList.remove('hidden');
        setTimeout(() => input.focus(), 0);
    } else {
        overlay.classList.add('hidden');
        modal.classList.add('hidden');
    }
};

window.runSearch = function() {
    const input = document.getElementById('search-input');
    if (!input) return;

    const query = normalizeText(input.value.trim());
    const products = getAllSearchableProducts();
    const results = products.filter(item => normalizeText(item.name).includes(query)).slice(0, 20);
    renderSearchResults(results, query);
    lucide.createIcons();
};

function initializeSearch() {
    const input = document.getElementById('search-input');
    if (!input) return;

    input.addEventListener('input', runSearch);
    input.addEventListener('keydown', e => {
        if (e.key === 'Escape') toggleSearch(false);
    });

    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') toggleSearch(false);
    });
}

const policyContent = {
    delivery: {
        title: 'Zonas de Reparto',
        body: 'Gratis para propietarios del Condominio Los Nogales Besco (Av. Nogales 251, El Agustino). En otros distritos, los precios varian segun distrito.'
    },
    returns: {
        title: 'Políticas de Devolución',
        body: 'El usuario tiene permitido devolver el producto dentro de las 4 horas recibidas. El producto debe estar intacto. En caso de alimentos, debe enviar fotos y videos con pruebas; caso contrario no se realiza la devolucion. El cliente debe asumir el costo del delivery en caso no tenga alguna queja valida.'
    },
    terms: {
        title: 'Términos y Condiciones',
        body: 'Los pedidos personalizados se producen bajo solicitud y pueden variar levemente en tonos o decoracion. El cliente debe revisar y confirmar datos antes del pago. Toda fecha de entrega es estimada y puede modificarse por factores externos como trafico o clima. Al usar este sitio y comprar, aceptas estas condiciones.'
    }
};

window.togglePolicyModal = function(forceOpen) {
    const overlay = document.getElementById('policy-overlay');
    const modal = document.getElementById('policy-modal');
    if (!overlay || !modal) return;

    const shouldOpen = typeof forceOpen === 'boolean' ? forceOpen : overlay.classList.contains('hidden');
    if (shouldOpen) {
        overlay.classList.remove('hidden');
        modal.classList.remove('hidden');
    } else {
        overlay.classList.add('hidden');
        modal.classList.add('hidden');
    }
};

window.openPolicyModal = function(policyKey) {
    const titleEl = document.getElementById('policy-modal-title');
    const bodyEl = document.getElementById('policy-modal-body');
    const content = policyContent[policyKey];
    if (!titleEl || !bodyEl || !content) return;

    titleEl.innerText = content.title;
    bodyEl.innerText = content.body;
    togglePolicyModal(true);
};

function setFieldError(fieldId, hasError) {
    const input = document.getElementById(fieldId);
    const error = document.getElementById(fieldId + '-error');
    if (!input || !error) return;

    if (hasError) {
        input.classList.remove('border-stone-200');
        input.classList.add('border-red-500', 'bg-red-50');
        error.classList.remove('hidden');
    } else {
        input.classList.remove('border-red-500', 'bg-red-50');
        input.classList.add('border-stone-200');
        error.classList.add('hidden');
    }
}

function initializeCorporateFormValidation() {
    const fields = ['b2b-name', 'b2b-company', 'b2b-phone', 'b2b-email', 'b2b-message'];
    const successMessage = document.getElementById('b2b-success-message');
    fields.forEach(fieldId => {
        const input = document.getElementById(fieldId);
        if (!input) return;

        input.addEventListener('input', () => {
            const hasError = !input.value.trim();
            setFieldError(fieldId, hasError);
            if (successMessage) successMessage.classList.add('hidden');
        });
    });
}

const homeSliderCategoryMap = {
    'slider-tortas': 'tortas',
    'slider-boxes': 'boxes',
    'slider-desayunos': 'desayunos',
    'slider-arreglos': 'arreglos',
    'slider-giftsets': 'giftsets'
};

function attachHomeCarouselCartActions() {
    const sliders = document.querySelectorAll('#home-carousels [id^="slider-"]');
    sliders.forEach(slider => {
        const category = homeSliderCategoryMap[slider.id];
        if (!category || !db[category]) return;

        const cards = slider.querySelectorAll(':scope > div');
        cards.forEach(card => {
            const titleEl = card.querySelector('h4');
            const buttonEl = card.querySelector('button');
            if (!titleEl || !buttonEl) return;

            const productName = titleEl.textContent.trim();
            const product = db[category].find(p => p.name === productName);

            if (product) {
                buttonEl.type = 'button';
                buttonEl.onclick = function() {
                    addToCart(category, product.id, buttonEl);
                };
                buttonEl.disabled = false;

                const imageWrap = card.querySelector('.image-zoom-container');
                const imageEl = card.querySelector('img');
                if (imageWrap && imageEl && !imageWrap.querySelector('.product-eye-btn')) {
                    imageWrap.insertAdjacentHTML('beforeend', `
                        <button type="button" class="product-eye-btn absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-white/90 text-brand-black border border-stone-200 shadow-sm flex items-center justify-center hover:bg-white transition" onclick="openProductPreview('${product.img}', '${product.name.replace(/'/g, "\\'")}')">
                            <i data-lucide="eye" size="16"></i>
                        </button>
                    `);
                }
            } else {
                buttonEl.type = 'button';
                buttonEl.onclick = function() {
                    alert('Este producto no está disponible en el carrito por ahora.');
                };
            }
        });
    });
}

// State
let isEmpresasMode = false;
let currentCategory = 'tortas';
let currentProducts = [];

window.showHome = function() {
    isEmpresasMode = false;
    document.getElementById('home-hero').classList.remove('hidden');
    document.getElementById('home-carousels').classList.remove('hidden');
    document.getElementById('home-cta').classList.remove('hidden');
    
    document.getElementById('normal-categories-bar').classList.remove('hidden');
    document.getElementById('category-view').classList.add('hidden');
    document.getElementById('builder-view').classList.add('hidden');
    
    if(typeof setActiveCategoryButton === 'function') setActiveCategoryButton('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

window.navToCategory = function(catKey) {
    isEmpresasMode = false;
    window.showCategory(catKey);
}

window.navToBuilder = function() {
    isEmpresasMode = false;
    window.showBuilder();
}

window.setActiveCategoryButton = function(activeId) {
    const buttons = ['cat-btn-tortas', 'cat-btn-boxes', 'cat-btn-desayunos', 'cat-btn-arreglos', 'cat-btn-giftsets', 'cat-btn-builder'];
    buttons.forEach(id => {
        const btn = document.getElementById(id);
        if(!btn) return;
        
        btn.classList.remove('text-rose-600', 'text-brand-black');
        btn.classList.add('text-stone-400');
        
        const iconContainer = btn.querySelector('.cat-icon');
        if(iconContainer) {
            iconContainer.classList.remove('bg-rose-100', 'bg-brand-black', 'text-white', 'text-rose-600');
            iconContainer.classList.add('bg-stone-100', 'text-stone-600');
        }
        
        const ping = btn.querySelector('.cat-ping');
        if(ping) ping.classList.remove('hidden');
    });
    
    if (!activeId) return;
    
    const activeBtn = document.getElementById(activeId);
    if(activeBtn) {
        activeBtn.classList.remove('text-stone-400');
        const iconContainer = activeBtn.querySelector('.cat-icon');
        if(iconContainer) iconContainer.classList.remove('bg-stone-100', 'text-stone-600');
        
        if (activeId === 'cat-btn-builder') {
            activeBtn.classList.add('text-rose-600');
            if(iconContainer) iconContainer.classList.add('bg-rose-100', 'text-rose-600');
            const ping = activeBtn.querySelector('.cat-ping');
            if(ping) ping.classList.add('hidden');
        } else {
            activeBtn.classList.add('text-brand-black');
            if(iconContainer) iconContainer.classList.add('bg-brand-black', 'text-white');
        }
    }
}

window.showEmpresas = function() {
    isEmpresasMode = true;
    window.showCategory('tortas');
}

window.showCategory = function(catKey) {
    document.getElementById('home-hero').classList.add('hidden');
    document.getElementById('home-carousels').classList.add('hidden');
    document.getElementById('home-cta').classList.add('hidden');
    
    document.getElementById('builder-view').classList.add('hidden');
    
    document.getElementById('normal-categories-bar').classList.remove('hidden');
    document.getElementById('category-view').classList.remove('hidden');
    
    currentCategory = catKey;
    currentProducts = [...db[catKey]];
    
    // Update Title
    const baseTitle = categoryTitles[catKey];
    document.getElementById('cv-title').innerText = isEmpresasMode ? baseTitle + ' (Por Mayor)' : baseTitle;
    
    // Reset filter UI
    document.getElementById('sort-filter').value = 'relevance';
    
    renderGrid();
    
    if(typeof setActiveCategoryButton === 'function') setActiveCategoryButton('cat-btn-' + catKey);
    
    // Scroll a bit gracefully
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

window.sortProducts = function(val) {
    if (val === 'asc') {
        currentProducts.sort((a, b) => a.price - b.price);
    } else if (val === 'desc') {
        currentProducts.sort((a, b) => b.price - a.price);
    } else {
        // relevance (original order)
        currentProducts = [...db[currentCategory]];
    }
    renderGrid();
}

function renderGrid() {
    const grid = document.getElementById('cv-grid');
    grid.innerHTML = '';
    
    currentProducts.forEach(p => {
        let tagHtml = '';
        if (isEmpresasMode) {
            tagHtml = `<span class="absolute top-4 left-4 z-10 px-3 py-1.5 bg-brand-black text-white text-[10px] tracking-wider font-bold rounded-full shadow-md">POR MAYOR</span>`;
        } else if (p.tag) {
            const bg = (p.tag === 'TOP SELLER' || p.tag.includes('VALEN') || p.tag === 'POPULAR') ? 'bg-rose-600' : 'bg-brand-black';
            tagHtml = `<span class="absolute top-4 left-4 z-10 px-3 py-1.5 ${bg} text-white text-[10px] tracking-wider font-bold rounded-full shadow-md">${p.tag}</span>`;
        }
        
        let buttonActionText = isEmpresasMode ? '<i data-lucide="calculator" size="16"></i> Cotizar Ahora' : '<i data-lucide="shopping-bag" size="16"></i> Agregar';
        let priceDisplay = isEmpresasMode ? 'Por Cotizar' : `S/ ${p.price.toFixed(2)}`;
        
        const card = `
        <div class="group relative fade-in-up" style="animation-play-state: running; opacity: 1; transform: none;">
            <div class="w-full aspect-[4/5] rounded-2xl overflow-hidden bg-stone-200 mb-4 relative shadow-sm border border-stone-100">
                ${tagHtml}
                <button type="button" class="product-eye-btn absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-white/90 text-brand-black border border-stone-200 shadow-sm flex items-center justify-center hover:bg-white transition" onclick="openProductPreview('${p.img}', '${p.name.replace(/'/g, "\\'")}')">
                    <i data-lucide="eye" size="16"></i>
                </button>
                <img src="${p.img}" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt="${p.name}">
                <div class="absolute inset-0 bg-brand-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                    <button onclick="addToCart(currentCategory, '${p.id}', this)" class="w-full bg-white/95 backdrop-blur-md text-brand-black py-2.5 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-rose-600 hover:text-white transition transform translate-y-4 group-hover:translate-y-0 duration-300 shadow-xl text-sm">
                        ${buttonActionText}
                    </button>
                </div>
            </div>
            <div>
                <h4 class="font-bold text-brand-black text-lg mb-1 serif">${p.name}</h4>
                <span class="font-bold text-rose-600">${priceDisplay}</span>
            </div>
        </div>
        `;
        grid.insertAdjacentHTML('beforeend', card);
    });
    lucide.createIcons();
}

// --- BUILDER (PERSONALIZADO) LOGIC ---
const builderItems = [
    { id: 'i1', category: 'decoracion', name: 'Globo Burbuja Personalizado', price: 25.00, img: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=200&fit=crop' },
    { id: 'i2', category: 'decoracion', name: 'Foto Polaroid Vintage', price: 5.00, img: 'https://images.unsplash.com/photo-1522204523234-8729aa6e3d5f?q=80&w=200&fit=crop' },
    { id: 'i4', category: 'peluches', name: 'Peluche de Oso Premium', price: 45.00, img: 'https://images.unsplash.com/photo-1513201099705-a9746e1e201f?q=80&w=200&fit=crop' },
    { id: 'i5', category: 'dulces', name: 'Caja de Chocolates Trufados', price: 35.00, img: 'https://images.unsplash.com/photo-1555047204-f51c5e58cdec?q=80&w=200&fit=crop' },
    { id: 'i8', category: 'skincare', name: 'Set Skin Care Essencial', price: 90.00, img: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?q=80&w=200&fit=crop' },
    { id: 'i9', category: 'makeup', name: 'Paleta Sombras Profesionales', price: 120.00, img: 'https://images.unsplash.com/photo-1512496015851-a1fb8cbd0dd3?q=80&w=200&fit=crop' },
    { id: 'i10', category: 'bolsos', name: 'Bolso Cruzado de Cuero', price: 150.00, img: 'https://images.unsplash.com/photo-1584916201218-f4242ceb4809?q=80&w=200&fit=crop' },
    { id: 'i11', category: 'licores', name: 'Vino Tinto Reserva', price: 80.00, img: 'https://images.unsplash.com/photo-1575204128521-08db392942ba?q=80&w=200&fit=crop' }
];

let currentBuilderCategory = 'all';

window.filterBuilder = function(cat) {
    currentBuilderCategory = cat;
    renderBuilderCatalog();
    const mobileSelect = document.getElementById('builder-mobile-select');
    if (mobileSelect) mobileSelect.value = cat;
    
    // Update active styles on sidebar buttons
    const btns = document.querySelectorAll('#builder-categories-list button');
    btns.forEach(btn => {
        if(btn.dataset.cat === cat) {
            btn.className = "w-full text-left px-3 py-2 rounded-lg text-sm font-bold bg-rose-50 text-rose-600 transition";
        } else {
            btn.className = "w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-stone-600 hover:bg-stone-100 transition";
        }
    });
}

let myBox = [];
let builderBoxCount = 1;

// --- CART STATE ---
let globalCart = [];
let isCartOpen = false;

window.showBuilder = function() {
    document.getElementById('home-hero').classList.add('hidden');
    document.getElementById('home-carousels').classList.add('hidden');
    document.getElementById('home-cta').classList.add('hidden');
    
    document.getElementById('normal-categories-bar').classList.remove('hidden');
    document.getElementById('category-view').classList.add('hidden');
    document.getElementById('builder-view').classList.remove('hidden');
    
    renderBuilderCatalog();
    renderMyBox();
    
    if(typeof setActiveCategoryButton === 'function') setActiveCategoryButton('cat-btn-builder');
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

window.updateBuilderBoxQty = function(delta) {
    builderBoxCount += delta;
    if (builderBoxCount < 1) builderBoxCount = 1;
    document.getElementById('box-qty-display').innerText = builderBoxCount;
    renderMyBox();
}

window.updateItemQty = function(id, delta) {
    const boxIdx = myBox.findIndex(m => m.id === id);
    if (boxIdx > -1) {
        myBox[boxIdx].qty += delta;
        if (myBox[boxIdx].qty <= 0) {
            myBox.splice(boxIdx, 1);
        }
    } else if (delta > 0) {
        const item = builderItems.find(i => i.id === id);
        myBox.push({ id: id, item: item, qty: delta });
    }
    renderBuilderCatalog();
    renderMyBox();
}

function renderBuilderCatalog() {
    const list = document.getElementById('builder-catalog');
    list.innerHTML = '';
    
    // Filter items based on current category
    const itemsToRender = currentBuilderCategory === 'all' 
        ? builderItems 
        : builderItems.filter(i => i.category === currentBuilderCategory);
        
    itemsToRender.forEach(item => {
        const boxItem = myBox.find(m => m.id === item.id);
        const qty = boxItem ? boxItem.qty : 0;
        const isInBox = qty > 0;
        
        const priceDisplay = isEmpresasMode ? '+ Por Cotizar' : `+ S/ ${item.price.toFixed(2)}`;
        
        const card = `
        <div class="flex items-center gap-3 sm:gap-4 bg-white p-3 sm:p-4 rounded-2xl shadow-sm border transition-all ${isInBox ? 'border-rose-600 ring-1 ring-rose-200' : 'border-stone-100'} overflow-hidden">
            <img src="${item.img}" class="w-14 h-14 sm:w-20 sm:h-20 rounded-xl object-cover shrink-0" alt="">
            <div class="flex-1 min-w-0">
                <h5 class="font-bold text-brand-black text-xs sm:text-sm leading-tight break-words">${item.name}</h5>
                <p class="text-rose-600 font-bold text-xs mt-1 shrink-0">${priceDisplay}</p>
            </div>
            <div class="flex items-center bg-stone-50 border ${isInBox ? 'border-rose-200' : 'border-stone-200'} rounded-full h-8 sm:h-9 shrink-0">
                <button onclick="updateItemQty('${item.id}', -1)" class="w-6 sm:w-8 h-full rounded-full flex items-center justify-center ${isInBox ? 'text-rose-600 hover:bg-rose-100' : 'text-stone-400 hover:bg-stone-200'} focus:outline-none transition"><i data-lucide="minus" size="12"></i></button>
                <span class="font-bold ${isInBox ? 'text-rose-600' : 'text-stone-400'} w-4 sm:w-5 text-center text-xs sm:text-sm">${qty}</span>
                <button onclick="updateItemQty('${item.id}', 1)" class="w-6 sm:w-8 h-full rounded-full flex items-center justify-center ${isInBox ? 'text-rose-600 hover:bg-rose-100' : 'text-stone-400 hover:bg-stone-200'} focus:outline-none transition"><i data-lucide="plus" size="12"></i></button>
            </div>
        </div>
        `;
        list.insertAdjacentHTML('beforeend', card);
    });
    lucide.createIcons();
}

function renderMyBox() {
    const boxList = document.getElementById('my-box-list');
    const boxTotal = document.getElementById('my-box-total');
    const emptyState = document.getElementById('my-box-empty');
    
    if (myBox.length === 0) {
        emptyState.classList.remove('hidden');
        boxList.innerHTML = '';
        boxTotal.innerText = isEmpresasMode ? 'Por Cotizar' : 'S/ 0.00';
        return;
    }
    
    emptyState.classList.add('hidden');
    boxList.innerHTML = '';
    
    let sum = 0;
    myBox.forEach(m => {
        const lineTotal = m.item.price * m.qty;
        sum += lineTotal;
        const itemPriceDisplay = isEmpresasMode ? 'Por cotizar' : `S/ ${lineTotal.toFixed(2)}`;
        boxList.insertAdjacentHTML('beforeend', `
            <div class="flex justify-between items-center py-3 border-b border-stone-100 last:border-0 fade-in-up" style="animation-play-state: running;">
                <span class="text-sm font-medium text-stone-700"><span class="font-bold text-rose-600 mr-1">${m.qty}x</span> ${m.item.name}</span>
                <span class="text-sm font-bold text-brand-black">${itemPriceDisplay}</span>
            </div>
        `);
    });
    
    let packagingCost = 0;
    if (sum < 30 && sum > 0 && !isEmpresasMode) {
        packagingCost = 5;
        boxList.insertAdjacentHTML('beforeend', `
            <div class="flex justify-between items-center py-3 border-b border-stone-100 last:border-0 fade-in-up" style="animation-play-state: running;">
                <span class="text-sm font-medium text-stone-500 italic"><i data-lucide="package" size="14" class="inline mr-1 text-stone-400"></i> Empaque + Dedicatoria</span>
                <span class="text-sm font-bold text-stone-600">S/ 5.00</span>
            </div>
        `);
    } else if (sum >= 30 && !isEmpresasMode) {
        boxList.insertAdjacentHTML('beforeend', `
            <div class="flex justify-between items-center py-3 border-b border-stone-100 last:border-0 fade-in-up" style="animation-play-state: running;">
                <span class="text-sm font-medium text-emerald-700 italic"><i data-lucide="package-check" size="14" class="inline mr-1"></i> Empaque + Dedicatoria</span>
                <span class="text-xs sm:text-sm font-extrabold uppercase tracking-wide text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full">Gratis</span>
            </div>
        `);
    } else if (isEmpresasMode && sum > 0) {
        boxList.insertAdjacentHTML('beforeend', `
            <div class="flex justify-between items-center py-3 border-b border-stone-100 last:border-0 fade-in-up" style="animation-play-state: running;">
                <span class="text-sm font-medium text-stone-500 italic"><i data-lucide="package" size="14" class="inline mr-1"></i> Empaque Especial</span>
                <span class="text-sm font-bold text-stone-600">Por Cotizar</span>
            </div>
        `);
    }
    
    const finalTotal = (sum + packagingCost) * builderBoxCount;
    boxTotal.innerText = isEmpresasMode ? 'Por Cotizar' : `S/ ${finalTotal.toFixed(2)}`;
    
    // Update button text via DOM
    const btnFinish = document.getElementById('btn-finish-builder');
    if (btnFinish) {
        btnFinish.innerHTML = isEmpresasMode ? 'Solicitar Cotización al Mayor <i data-lucide="mail" size="18"></i>' : 'Agregar al Carrito <i data-lucide="shopping-cart" size="18"></i>';
        lucide.createIcons();
    }
}

// --- CART LOGIC ---
window.toggleCart = function() {
    isCartOpen = !isCartOpen;
    const drawer = document.getElementById('cart-drawer');
    const overlay = document.getElementById('cart-drawer-overlay');
    if (isCartOpen) {
        drawer.classList.remove('translate-x-full');
        overlay.classList.remove('hidden');
        renderCartSidebar();
    } else {
        drawer.classList.add('translate-x-full');
        overlay.classList.add('hidden');
    }
}

window.addToCart = function(productKey, productId, sourceEl = null) {
    let item = null;
    let isBuilder = (productKey === 'builder');
    
    if (isBuilder) {
        if(myBox.length === 0) {
            alert('Tu caja personalizada está vacía.');
            return;
        }
        item = {
            id: 'builder-' + Date.now(),
            name: 'Regalo Personalizado',
            image: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=200',
            price: (() => {
                let basePrice = myBox.reduce((s, m) => s + (m.item.price * m.qty), 0);
                let pCost = (basePrice < 30 && basePrice > 0) ? 5 : 0;
                return basePrice + (isEmpresasMode ? 0 : pCost);
            })(),
            qty: builderBoxCount,
            isBuilder: true,
            packagingCost: (() => {
                let basePrice = myBox.reduce((s, m) => s + (m.item.price * m.qty), 0);
                return (basePrice < 30 && basePrice > 0) ? 5 : 0;
            })(),
            items: JSON.parse(JSON.stringify(myBox))
        };
    } else {
        const prod = db[productKey].find(p => p.id === productId);
        if(!prod) return;
        item = {
            id: prod.id,
            name: prod.name,
            image: prod.img,
            price: prod.price,
            qty: 1,
            isBuilder: false
        };
    }

    if (!isBuilder) {
        const existing = globalCart.find(i => i.id === item.id && !i.isBuilder);
        if (existing) {
            existing.qty++;
        } else {
            globalCart.push(item);
        }
    } else {
        globalCart.push(item);
        // Reset builder!
        myBox = [];
        builderBoxCount = 1;
        document.getElementById('box-qty-display').innerText = builderBoxCount;
        renderMyBox();
        renderBuilderCatalog();
    }
    
    triggerHeartBurst(sourceEl);
    updateCartUI();
    if (!isCartOpen) toggleCart();
    else renderCartSidebar();
}

window.removeFromCart = function(cartId) {
    globalCart = globalCart.filter(item => item.id !== cartId);
    updateCartUI();
    renderCartSidebar();
}

window.updateCartQty = function(cartId, delta) {
    const item = globalCart.find(i => i.id === cartId);
    if(item) {
        item.qty += delta;
        if(item.qty <= 0) {
            removeFromCart(cartId);
            return;
        }
        updateCartUI();
        renderCartSidebar();
    }
}

function updateCartUI() {
    const badge = document.getElementById('cart-floating-badge');
    const totalItems = globalCart.reduce((sum, item) => sum + item.qty, 0);
    if(totalItems > 0) {
        badge.innerText = totalItems;
        badge.classList.remove('hidden');
    } else {
        badge.classList.add('hidden');
    }
}

window.renderCartSidebar = function() {
    const container = document.getElementById('cart-items-container');
    const b2cForm = document.getElementById('btn-checkout-whatsapp');
    const b2bForm = document.getElementById('b2b-checkout-form');
    const totalEl = document.getElementById('cart-total');
    const totalsSec = document.getElementById('cart-totals-section');
    
    if (isEmpresasMode) {
        b2cForm.classList.add('hidden');
        b2bForm.classList.remove('hidden');
        totalsSec.classList.add('hidden');
    } else {
        b2cForm.classList.remove('hidden');
        b2bForm.classList.add('hidden');
        totalsSec.classList.remove('hidden');
    }

    container.innerHTML = '';
    const cartTotalValue = globalCart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    
    if (globalCart.length === 0) {
        totalEl.innerText = 'S/ 0.00';
        container.innerHTML = `
            <div class="text-center text-stone-400 mt-10 flex flex-col items-center">
                <div class="w-16 h-16 bg-stone-100 rounded-full flex justify-center items-center mb-4 text-stone-300">
                    <i data-lucide="shopping-bag" size="24"></i>
                </div>
                <p class="font-medium text-stone-500">Tu carrito está vacío</p>
                <p class="text-xs mt-2">Agrega productos o arma un regalo.</p>
            </div>
        `;
        if (freeWheelSelectedPrize) {
            const canClaimEmpty = cartTotalValue > 30;
            container.innerHTML += `
                <div class="mt-4 p-3 rounded-xl border ${canClaimEmpty ? 'border-emerald-200 bg-emerald-50' : 'border-amber-200 bg-amber-50'}">
                    <p class="text-xs uppercase tracking-wide font-bold ${canClaimEmpty ? 'text-emerald-700' : 'text-amber-700'}">Premio GRATIS</p>
                    <p class="text-sm font-semibold text-brand-black mt-1">${freeWheelSelectedPrize}</p>
                    <p class="text-[11px] mt-1 ${canClaimEmpty ? 'text-emerald-700' : 'text-amber-700'}">
                        ${canClaimEmpty ? 'Premio activado para reclamar.' : 'Se activa con compra mayor a S/ 30.'}
                    </p>
                </div>
            `;
        }
        lucide.createIcons();
        return;
    }

    let totalPrice = 0;
    
    globalCart.forEach(item => {
        totalPrice += item.price * item.qty;
        
        let subItemsHtml = '';
        if(item.isBuilder) {
            subItemsHtml = `<ul class="text-[10px] text-stone-500 mt-2 space-y-1 block bg-stone-50 p-2 rounded-md">`;
            item.items.forEach(m => {
                subItemsHtml += `<li class="flex gap-2"><b>${m.qty}x</b> <span>${m.item.name}</span></li>`;
            });
            subItemsHtml += `</ul>`;
        }
        
        const priceDisplay = isEmpresasMode ? `<span class="text-xs font-bold text-rose-500 uppercase">Por Cotizar</span>` : `<span class="font-bold text-rose-600">S/ ${(item.price * item.qty).toFixed(2)}</span>`;

        container.innerHTML += `
            <div class="flex gap-4 p-4 border border-stone-100 rounded-xl bg-white shadow-sm hover:shadow-md transition">
                <img src="${item.image}" class="w-20 h-20 object-cover rounded-lg">
                <div class="flex-1 flex flex-col justify-between">
                    <div>
                        <div class="flex justify-between items-start">
                            <h4 class="font-bold text-sm text-brand-black pr-2 leading-tight">${item.name}</h4>
                            <button onclick="removeFromCart('${item.id}')" class="text-stone-300 hover:text-red-500 transition-colors"><i data-lucide="trash-2" size="16"></i></button>
                        </div>
                        ${subItemsHtml}
                    </div>
                    <div class="flex justify-between items-end mt-3">
                        <div class="flex items-center gap-2 bg-stone-50 rounded-full px-1.5 py-1.5 border border-stone-200">
                            <button onclick="updateCartQty('${item.id}', -1)" class="w-5 h-5 rounded-full flex items-center justify-center text-stone-500 hover:bg-white hover:shadow-sm transition"><i data-lucide="minus" size="10"></i></button>
                            <span class="text-xs font-bold w-4 text-center">${item.qty}</span>
                            <button onclick="updateCartQty('${item.id}', 1)" class="w-5 h-5 rounded-full flex items-center justify-center text-stone-500 hover:bg-white hover:shadow-sm transition"><i data-lucide="plus" size="10"></i></button>
                        </div>
                        ${priceDisplay}
                    </div>
                </div>
            </div>
        `;
    });

    if (freeWheelSelectedPrize) {
        const canClaim = totalPrice > 30;
        freeWheelCanClaim = canClaim;
        persistFreeWheelState();
        container.innerHTML += `
            <div class="p-4 rounded-xl border ${canClaim ? 'border-emerald-200 bg-emerald-50' : 'border-amber-200 bg-amber-50'}">
                <div class="flex items-center justify-between gap-2">
                    <p class="text-xs uppercase tracking-wide font-bold ${canClaim ? 'text-emerald-700' : 'text-amber-700'}">Premio GRATIS</p>
                    <span class="text-[11px] font-bold ${canClaim ? 'text-emerald-700' : 'text-amber-700'}">${canClaim ? 'ACTIVO' : 'BLOQUEADO'}</span>
                </div>
                <p class="text-sm font-semibold text-brand-black mt-1">${freeWheelSelectedPrize}</p>
                <p class="text-[11px] mt-1 ${canClaim ? 'text-emerald-700' : 'text-amber-700'}">
                    ${canClaim ? 'Listo para reclamar sin costo.' : 'Se activa cuando tu compra sea mayor a S/ 30.'}
                </p>
            </div>
        `;
    }
    
    totalEl.innerText = `S/ ${totalPrice.toFixed(2)}`;
    lucide.createIcons();
}

window.checkoutConsumer = function() {
    if(globalCart.length === 0) return;
    
    let text = "Hola MOMENTOS\nme gustaría solicitar el siguiente pedido:\n\n";
    let total = 0;
    
    globalCart.forEach((item, index) => {
        text += `*${item.qty}x ${item.name}*\n`;
        if(item.isBuilder) {
            text += `Incluye:\n`;
            item.items.forEach(m => {
                text += `- ${m.qty}x ${m.item.name}\n`;
            });
            if (item.packagingCost > 0) {
                text += `- Costo de Empaque y Dedicatoria: S/ 5.00\n`;
            } else {
                text += `- Empaque y Dedicatoria: Gratis\n`;
            }
        } else {
            text += `Precio unitario: S/${item.price.toFixed(2)}\n`;
        }
        text += `*Subtotal:* S/ ${(item.price * item.qty).toFixed(2)}\n`;
        if (index < globalCart.length - 1) text += `\n`; // Espaciado entre items
        total += item.price * item.qty;
    });

    if (freeWheelSelectedPrize) {
        const canClaim = total > 30;
        if (canClaim) {
            text += `\n*Premio GRATIS:* ${freeWheelSelectedPrize}\n`;
        }
    }
    
    text += `\n*TOTAL ESTIMADO:* S/ ${total.toFixed(2)}\n\nPor favor envíenme los detalles para realizar el pago.`;
    
    const encodeUrl = `https://wa.me/51930665123?text=${encodeURIComponent(text)}`;
    window.open(encodeUrl, '_blank');
}

window.checkoutCorporate = function() {
    if(globalCart.length === 0) return;
    
    const name = document.getElementById('b2b-name').value.trim();
    const company = document.getElementById('b2b-company').value.trim();
    const phone = document.getElementById('b2b-phone').value.trim();
    const email = document.getElementById('b2b-email').value.trim();
    const message = document.getElementById('b2b-message').value.trim();

    const hasMissingFields = !name || !company || !phone || !email || !message;
    setFieldError('b2b-name', !name);
    setFieldError('b2b-company', !company);
    setFieldError('b2b-phone', !phone);
    setFieldError('b2b-email', !email);
    setFieldError('b2b-message', !message);
    if(hasMissingFields) {
        const successMessage = document.getElementById('b2b-success-message');
        if (successMessage) successMessage.classList.add('hidden');
        return;
    }

    const successMessage = document.getElementById('b2b-success-message');
    if (successMessage) successMessage.classList.remove('hidden');
    
    // Clear cart and form
    globalCart = [];
    document.getElementById('b2b-name').value = '';
    document.getElementById('b2b-company').value = '';
    document.getElementById('b2b-phone').value = '';
    document.getElementById('b2b-email').value = '';
    document.getElementById('b2b-message').value = '';
    setFieldError('b2b-name', false);
    setFieldError('b2b-company', false);
    setFieldError('b2b-phone', false);
    setFieldError('b2b-email', false);
    setFieldError('b2b-message', false);

    updateCartUI();
    renderCartSidebar();
}

