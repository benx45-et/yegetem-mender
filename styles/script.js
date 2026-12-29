// =============================================================
// FIXED script.js — correct paths to next/nextN.html
// =============================================================

const featuredPoems = [
    { id: 'next1', title: "ኢትዮጵያ", poet: "ቀነኒሳ ገብረ መድህን",
      content: `ኢትዮጵያ ሀገሬ እንደ እናት ሆነሽ ለኔ\nበደምህ ለተረገመው ነፃነት ስምህ ይብራ\nከጎኔ ተነሺ እንደ ቀድሞዋ እርሺ\nልጆችሽ አንቺን ይወዳሉ እስከ መጨረሻ ሕይወት`, likes: 125 },
    { id: 'next2', title: "የእናት ፍቅር", poet: "ለክለማ ተክለ ሃይማኖት",
      content: `እናቴ ሆይ ፍቅርሽ እንደ ወንዝ ሰጪ\nበልቤ ውስጥ ዘውትር የምትፈስሽ\nእጅሽ ለኔ መጠጊያ ሆነች ሁልጊዜ\nልብሽ ለኔ መሸሸጊያ ነው ለዘለአለም`, likes: 89 },
    { id: 'next3', title: "የሀገር ልቤ", poet: "ቀነኒሳ ገብረ መድህን",
      content: `ሀገሬ ሆይ ልቤ ውስጥ ነሽ\nከደምሽ የተገኘ ፍቅር አለኝ\nለአንቺ ስቄ ሁሌ እኖራለሁ\nስምሽን ሁሌ አከብራለሁ`, likes: 112 },
    { id: 'next4', title: "የፍቅር ማርያም", poet: "መንግስቱ ሸፈርው",
      content: `ፍቅር አትበላ አትጠጣ አትነግስም\nፍቅር ነገሮችን በሙሉ ያስተዋውቃል\nፍቅር ሲመጣ ልብ ይረጋጋል\nፍቅር ሲሄድ ልብ ይተርፋል`, likes: 98 }
];

const popularPoems = [
    { id: 'next4', title: "የፍቅር ማርያም", poet: "መንግስቱ ሸፈርው", excerpt: "ፍቅር አትበላ አትጠጣ አትነግስም...", image: "img/bg-hero-1.jpg", likes: 1562, favorites: 892, rank: 1 },
    { id: 'next3', title: "ኢትዮጵያዊት", poet: "ቀነኒሳ ገብረ መድህን", excerpt: "ኢትዮጵያዊት ሆይ አንቺ የኔ ነህ...", image: "img/bg-hero-1.jpg", likes: 1345, favorites: 756, rank: 2 },
    { id: 'next2', title: "የእናት ልብ", poet: "ለክለማ ተክለ ሃይማኖት", excerpt: "እናቴ ሆይ ልብሽ እንደ ባህር ሰጪ...", image: "img/bg-hero-2.jpg", likes: 1289, favorites: 689, rank: 3 },
    { id: 'next5', title: "የወንድም ኪዳን", poet: "ሙሉጌታ ተሾመ", excerpt: "ወንድሜ ሆይ አንተን ሳስብ...", image: "img/bg-hero-1.jpg", likes: 1156, favorites: 623, rank: 4 },
    { id: 'next6', title: "የጓደኛነት ቃል", poet: "አሰፋ ገብረመድህን", excerpt: "ጓደኛዬ ሆይ ፍቅርህ እውነተኛ ነው...", image: "img/bg-hero-1.jpg", likes: 1098, favorites: 587, rank: 5 },
    { id: 'next7', title: "የተፈጥሮ ሙዚቃ", poet: "አብይ አባይ", excerpt: "ተፈጥሮ ይናገራል በዝሆን ድምጹ...", image: "img/bg-hero-2.jpg", likes: 987, favorites: 512, rank: 6 },
    { id: 'next8', title: "የነፃነት ዜማ", poet: "ሳሙኤል አሰፋ", excerpt: "ነፃነት የሚያምር ነገር ነው...", image: "img/bg-hero-1.jpg", likes: 945, favorites: 498, rank: 7 },
    { id: 'next9', title: "የመምህር እጅ", poet: "ተስፋዬ ማሞ", excerpt: "መምህሬ ሆይ እጅህ አልጎደለም...", image: "img/bg-hero-1.jpg", likes: 876, favorites: 456, rank: 8 },
    { id: 'next10', title: "የእህት ፍቅር", poet: "ሚካኤል አሰፋ", excerpt: "እህቴ ሆይ አንቺ የኔ ነህ...", image: "img/bg-hero-2.jpg", likes: 823, favorites: 432, rank: 9 },
    { id: 'next11', title: "የትዝታ ሌሊት", poet: "ሄኖክ አደማ", excerpt: "ትዝታዎች እንደ ደመና ይመጣሉ...", image: "img/bg-hero-1.jpg", likes: 789, favorites: 412, rank: 10 },
    { id: 'next12', title: "የአባት ምስክር", poet: "ዳንኤል ካሳው", excerpt: "አባቴ ሆይ እጅህ ጠንካራ ነበር...", image: "img/bg-hero-1.jpg", likes: 756, favorites: 389, rank: 11 },
    { id: 'next13', title: "የፍቅር ጉዞ", poet: "አስናይ ሙላቸው", excerpt: "ፍቅር ጉዞ ነው መጨረሻ የሌለው...", image: "img/bg-hero-2.jpg", likes: 723, favorites: 367, rank: 12 }
];

let currentPoemIndex = 0;
let currentSlide = 0;
let slidesPerView = 3;
let carouselInterval = null;
let poemInterval = null;

function formatNumber(n) { return n >= 1000 ? (n / 1000).toFixed(1) + 'k' : String(n); }
function escapeHtml(s) {
    return String(s || '').replace(/[&<>"']/g, c => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
}

// -------- Featured --------
function initializeFeaturedPoems() {
    const now = new Date();
    const dayOfYear = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000);
    currentPoemIndex = dayOfYear % featuredPoems.length;
    displayCurrentPoem();
}

function displayCurrentPoem() {
    const poem = featuredPoems[currentPoemIndex];
    const el = document.getElementById('currentFeaturedPoem');
    if (!el) return;

    const titleEl = el.querySelector('.poem-title');
    const poetEl = el.querySelector('.poet-name');
    const contentEl = el.querySelector('.poem-content p');
    const likeBtn = el.querySelector('.like-btn');
    const likeCount = el.querySelector('.like-count');
    const likeIcon = likeBtn?.querySelector('i');
    const favBtn = el.querySelector('.favorite-btn');
    const favIcon = favBtn?.querySelector('i');

    if (titleEl) titleEl.textContent = poem.title;
    if (poetEl) poetEl.textContent = `በ ${poem.poet}`;
    if (contentEl) contentEl.innerHTML = poem.content.replace(/\n/g, '<br>');
    if (likeBtn) likeBtn.dataset.poemId = poem.id;
    if (favBtn) favBtn.dataset.poemId = poem.id;

    const liked = typeof poemDataService !== 'undefined' && poemDataService.isLiked(poem.id);
    const favorited = typeof poemDataService !== 'undefined' && poemDataService.isFavorited(poem.id);

    if (likeCount) likeCount.textContent = poem.likes + (liked ? 1 : 0);
    if (likeIcon) { likeIcon.classList.toggle('fas', liked); likeIcon.classList.toggle('far', !liked); }
    if (likeBtn) likeBtn.classList.toggle('liked', liked);
    if (favIcon) { favIcon.classList.toggle('fas', favorited); favIcon.classList.toggle('far', !favorited); }
    if (favBtn) favBtn.classList.toggle('favorited', favorited);
}

// -------- Carousel --------
function initializePopularCarousel() {
    updateSlidesPerView();
    renderPopularCarousel();
    setupCarouselControls();
    startCarouselAutoPlay();
}

function updateSlidesPerView() {
    const w = window.innerWidth;
    slidesPerView = w < 768 ? 1 : w < 1024 ? 2 : 3;
}

function renderPopularCarousel() {
    const track = document.getElementById('popularCarousel');
    const inds = document.getElementById('carouselIndicators');
    if (!track || !inds) return;
    track.innerHTML = ''; inds.innerHTML = '';
    const total = Math.ceil(popularPoems.length / slidesPerView);
    for (let i = 0; i < total; i++) {
        const slide = document.createElement('div');
        slide.className = 'carousel-slide';
        slide.style.cssText = 'display:flex;gap:20px;min-width:100%;';
        for (let j = 0; j < slidesPerView; j++) {
            const idx = i * slidesPerView + j;
            if (idx < popularPoems.length) slide.appendChild(createPopularPoemCard(popularPoems[idx]));
        }
        track.appendChild(slide);
        const ind = document.createElement('div');
        ind.className = `indicator ${i === 0 ? 'active' : ''}`;
        ind.addEventListener('click', () => goToSlide(i));
        inds.appendChild(ind);
    }
    updateCarouselPosition();
}

function createPopularPoemCard(poem) {
    const card = document.createElement('div');
    card.className = 'popular-poem-card';
    card.style.cursor = 'pointer';
    card.innerHTML = `
        <div class="popular-poem-image">
            <img src="${poem.image}" alt="${escapeHtml(poem.title)}" onerror="this.src='img/default-poem.jpg'">
            <div class="popular-badge">#${poem.rank}</div>
        </div>
        <div class="popular-poem-info">
            <h3 class="popular-poem-title">${escapeHtml(poem.title)}</h3>
            <p class="popular-poem-excerpt">${escapeHtml(poem.excerpt)}</p>
            <div class="popular-poem-stats">
                <div class="stat-item"><i class="fas fa-heart"></i><span>${formatNumber(poem.likes)}</span></div>
                <div class="stat-item"><i class="fas fa-bookmark"></i><span>${formatNumber(poem.favorites)}</span></div>
            </div>
        </div>`;
    card.addEventListener('click', () => { window.location.href = `next/${poem.id}.html`; });
    return card;
}

function setupCarouselControls() {
    document.querySelector('.prev-btn')?.addEventListener('click', () => navigateCarousel(-1));
    document.querySelector('.next-btn')?.addEventListener('click', () => navigateCarousel(1));
    const track = document.getElementById('popularCarousel');
    if (track) {
        let sx = 0, cx = 0;
        track.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
        track.addEventListener('touchmove', e => { cx = e.touches[0].clientX; }, { passive: true });
        track.addEventListener('touchend', () => {
            const d = sx - cx;
            if (Math.abs(d) > 50) navigateCarousel(d > 0 ? 1 : -1);
        });
    }
}

function navigateCarousel(dir) {
    const total = Math.ceil(popularPoems.length / slidesPerView);
    currentSlide = (currentSlide + dir + total) % total;
    updateCarouselPosition();
}

function goToSlide(i) {
    const total = Math.ceil(popularPoems.length / slidesPerView);
    currentSlide = Math.max(0, Math.min(i, total - 1));
    updateCarouselPosition();
}

function updateCarouselPosition() {
    const track = document.getElementById('popularCarousel');
    if (track) track.style.transform = `translateX(-${currentSlide * 100}%)`;
    document.querySelectorAll('.indicator').forEach((ind, i) => ind.classList.toggle('active', i === currentSlide));
    const total = Math.ceil(popularPoems.length / slidesPerView);
    const prev = document.querySelector('.prev-btn'), next = document.querySelector('.next-btn');
    if (prev) prev.disabled = currentSlide === 0;
    if (next) next.disabled = currentSlide === total - 1;
}

function startCarouselAutoPlay() { stopCarouselAutoPlay(); carouselInterval = setInterval(() => navigateCarousel(1), 5000); }
function stopCarouselAutoPlay() { if (carouselInterval) { clearInterval(carouselInterval); carouselInterval = null; } }

// -------- Events --------
function setupEventListeners() {
    document.addEventListener('click', async (e) => {
        const likeBtn = e.target.closest('.like-btn');
        if (likeBtn) {
            e.preventDefault();
            const poemId = likeBtn.dataset.poemId || featuredPoems[currentPoemIndex].id;
            if (typeof poemDataService === 'undefined') return;
            const r = await poemDataService.toggleLike(poemId);
            const icon = likeBtn.querySelector('i');
            const cnt = likeBtn.querySelector('.like-count');
            const cur = parseInt(cnt?.textContent || '0');
            if (r.isLiked) {
                icon.classList.replace('far', 'fas');
                likeBtn.classList.add('liked');
                if (cnt) cnt.textContent = cur + 1;
                if (typeof showNotification === 'function') showNotification('ወደድኩት! ❤️', 'success');
            } else {
                icon.classList.replace('fas', 'far');
                likeBtn.classList.remove('liked');
                if (cnt) cnt.textContent = Math.max(0, cur - 1);
            }
            return;
        }

        const favBtn = e.target.closest('.favorite-btn');
        if (favBtn) {
            e.preventDefault();
            const poemId = favBtn.dataset.poemId || featuredPoems[currentPoemIndex].id;
            if (typeof poemDataService === 'undefined') return;
            const r = await poemDataService.toggleFavorite(poemId);
            const icon = favBtn.querySelector('i');
            if (r.isFavorited) {
                icon.classList.replace('far', 'fas');
                favBtn.classList.add('favorited');
                if (typeof showNotification === 'function') showNotification('ተቀምጧል! 🔖', 'success');
            } else {
                icon.classList.replace('fas', 'far');
                favBtn.classList.remove('favorited');
            }
            return;
        }

        if (e.target.closest('.share-btn')) {
            e.preventDefault();
            document.getElementById('shareModal')?.classList.add('active');
            return;
        }

        const shareOpt = e.target.closest('.share-option');
        if (shareOpt) {
            e.preventDefault();
            const p = shareOpt.dataset.share || shareOpt.querySelector('span')?.textContent || '';
            const url = encodeURIComponent(location.href);
            const text = encodeURIComponent(document.title);
            const links = {
                facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
                telegram: `https://t.me/share/url?url=${url}&text=${text}`,
                twitter: `https://twitter.com/intent/tweet?url=${url}&text=${text}`,
                whatsapp: `https://wa.me/?text=${text}%20${url}`
            };
            if (links[p]) window.open(links[p], '_blank', 'noopener,noreferrer');
            else if (p === 'copy' || p.includes('ሊንክ')) {
                try { await navigator.clipboard.writeText(location.href); if (typeof showNotification === 'function') showNotification('ሊንክ ተገልብጧል! 🔗', 'success'); }
                catch { if (typeof showNotification === 'function') showNotification('ሊንክ ማገልበጥ አልተቻለም', 'error'); }
            }
            document.getElementById('shareModal')?.classList.remove('active');
            return;
        }

        if (e.target.closest('.modal-close') || e.target.classList.contains('modal')) {
            document.querySelectorAll('.modal.active').forEach(m => m.classList.remove('active'));
        }
    });

    const carousel = document.querySelector('.popular-carousel');
    carousel?.addEventListener('mouseenter', stopCarouselAutoPlay);
    carousel?.addEventListener('mouseleave', startCarouselAutoPlay);

    window.addEventListener('beforeunload', () => { if (poemInterval) clearInterval(poemInterval); stopCarouselAutoPlay(); });
    window.addEventListener('resize', () => { updateSlidesPerView(); renderPopularCarousel(); });
}

function startAutoUpdate() {
    if (poemInterval) clearInterval(poemInterval);
    poemInterval = setInterval(() => {
        currentPoemIndex = (currentPoemIndex + 1) % featuredPoems.length;
        displayCurrentPoem();
    }, 30000);
}

async function loadRecentlyRead() {
    const container = document.getElementById('recentlyReadGrid');
    if (!container || typeof historyService === 'undefined') return;
    try {
        const recent = await historyService.getRecentlyRead(4);
        if (!recent.length) {
            container.innerHTML = '<p style="text-align:center;color:var(--text-light);padding:20px">ያነቧቸው ግጥሞች እዚህ ይታያሉ።</p>';
            return;
        }
        container.innerHTML = recent.map(p => `
            <a class="poem-card" href="next/${p.poemId}.html" style="text-decoration:none;color:inherit;">
                <div class="poem-info">
                    <h3 class="poem-title">${escapeHtml(p.title)}</h3>
                    <p class="poem-excerpt">በ ${escapeHtml(p.author)}</p>
                </div>
            </a>`).join('');
    } catch (e) { console.warn('Recently read failed:', e); }
}

function setupMobileNav() {
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    if (!navToggle || !navMenu) return;
    navToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        navMenu.classList.toggle('active');
        const icon = navToggle.querySelector('i');
        if (icon) { icon.classList.toggle('fa-bars'); icon.classList.toggle('fa-times'); }
    });
    document.addEventListener('click', (e) => {
        if (!navMenu.contains(e.target) && !navToggle.contains(e.target)) {
            navMenu.classList.remove('active');
            const icon = navToggle.querySelector('i');
            if (icon) { icon.classList.add('fa-bars'); icon.classList.remove('fa-times'); }
        }
    });
}

function setupSearch() {
    const input = document.querySelector('.search-input');
    const btn = document.querySelector('.search-btn');
    if (!input || !btn) return;
    const go = () => {
        const q = input.value.trim();
        if (q) window.location.href = `next/all-poems.html?q=${encodeURIComponent(q)}`;
    };
    btn.addEventListener('click', go);
    input.addEventListener('keypress', e => { if (e.key === 'Enter') go(); });
}

function setupScrollAnimations() {
    if (!('IntersectionObserver' in window)) return;
    const obs = new IntersectionObserver((entries) => {
        entries.forEach(en => {
            if (en.isIntersecting) {
                en.target.style.opacity = '1';
                en.target.style.transform = 'translateY(0)';
                obs.unobserve(en.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
    document.querySelectorAll('.category-card, .poem-card, .section-title, .popular-poem-card').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        obs.observe(el);
    });
}

document.addEventListener('DOMContentLoaded', async () => {
    if (typeof authService !== 'undefined' && authService.ready) {
        try { await authService.ready(); } catch { /* ignore */ }
    }
    initializeFeaturedPoems();
    initializePopularCarousel();
    setupEventListeners();
    setupMobileNav();
    setupSearch();
    setupScrollAnimations();
    startAutoUpdate();
    loadRecentlyRead();

    if (typeof authService !== 'undefined') {
        authService.ready().then(() => displayCurrentPoem()).catch(() => {});
    }
});