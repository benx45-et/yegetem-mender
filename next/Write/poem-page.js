// ============ POEM PAGE LOGIC ============
(function () {
    'use strict';

    function $(sel, ctx = document) { return ctx.querySelector(sel); }
    function $$(sel, ctx = document) { return Array.from(ctx.querySelectorAll(sel)); }

    function escapeHtml(s) {
        return String(s || '').replace(/[&<>"']/g, c => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        }[c]));
    }

    function showToast(msg, type = 'info') {
        if (typeof showNotification === 'function') return showNotification(msg, type);
        const n = document.createElement('div');
        n.textContent = msg;
        n.style.cssText = `position:fixed;bottom:30px;left:50%;transform:translateX(-50%);
            padding:12px 24px;border-radius:25px;color:#fff;font-weight:500;z-index:99999;
            background:${type === 'success' ? '#27ae60' : type === 'error' ? '#e74c3c' : '#3498db'};
            box-shadow:0 4px 20px rgba(0,0,0,.2);`;
        document.body.appendChild(n);
        setTimeout(() => { n.style.opacity = '0'; n.style.transition = 'opacity .3s'; }, 3000);
        setTimeout(() => n.remove(), 3400);
    }

    function getPoemMeta() {
        const body = document.body;
        const title = body.dataset.poemTitle ||
            document.querySelector('.poem-title-modern, .title, h1')?.textContent?.trim() ||
            document.title.split(' - ')[0] || 'Unknown Poem';

        const authorRaw = document.querySelector('.author-name, .author, .poet-name')?.textContent?.trim() || 'Unknown Author';
        const author = authorRaw.replace(/^በ\s*/, '');

        const contentEl = document.querySelector('.poem-content-modern, .description, .poem-content');
        const content = contentEl?.textContent?.trim() || '';
        const excerpt = content.split('\n').filter(l => l.trim())[0]?.slice(0, 150) || '';

        return {
            poemId: body.dataset.poemId || location.pathname.split('/').pop().replace('.html', '') || 'unknown',
            title,
            author,
            excerpt,
            image: document.querySelector('meta[property="og:image"]')?.content || '../../img/default-poem.jpg',
            content
        };
    }

    const POEM = getPoemMeta();

    // ---------- History ----------
    function recordHistory() {
        const doRecord = () => {
            if (typeof historyService !== 'undefined') {
                historyService.recordRead(POEM.poemId, {
                    title: POEM.title,
                    author: POEM.author,
                    excerpt: POEM.excerpt,
                    image: POEM.image
                }).catch(e => console.warn('History record failed:', e));
            } else {
                try {
                    const key = 'readingHistory';
                    let h = JSON.parse(localStorage.getItem(key)) || [];
                    h = h.filter(x => x.poemId !== POEM.poemId);
                    h.unshift({
                        poemId: POEM.poemId, title: POEM.title, author: POEM.author,
                        excerpt: POEM.excerpt, image: POEM.image,
                        readAt: new Date().toISOString(), userId: 'guest'
                    });
                    localStorage.setItem(key, JSON.stringify(h.slice(0, 200)));
                } catch { /* ignore */ }
            }
        };
        if (typeof authService !== 'undefined' && authService.ready) {
            authService.ready().then(doRecord).catch(doRecord);
        } else {
            doRecord();
        }
    }

    // ---------- View counter ----------
    function bumpViewCount() {
        try {
            const key = `viewed_${POEM.poemId}`;
            if (!sessionStorage.getItem(key)) {
                sessionStorage.setItem(key, '1');
                if (typeof db !== 'undefined') {
                    db.collection('poems').doc(POEM.poemId).set({
                        viewCount: firebase.firestore.FieldValue.increment(1)
                    }, { merge: true }).catch(() => {});
                }
                const lk = 'localViewCounts';
                const counts = JSON.parse(localStorage.getItem(lk) || '{}');
                counts[POEM.poemId] = (counts[POEM.poemId] || 0) + 1;
                localStorage.setItem(lk, JSON.stringify(counts));
            }
            const lk = 'localViewCounts';
            const counts = JSON.parse(localStorage.getItem(lk) || '{}');
            const el = $('#viewCount');
            if (el) el.textContent = counts[POEM.poemId] || 1;
        } catch { /* ignore */ }
    }

    function computeReadTime() {
        const words = POEM.content.trim().split(/\s+/).filter(Boolean).length;
        const mins = Math.max(1, Math.round(words / 200));
        const el = $('#readTime');
        if (el) el.textContent = `${mins} ደቂቃ`;
    }

    function initReadingProgress() {
        const bar = $('#readingProgress');
        if (!bar) return;
        const update = () => {
            const doc = document.documentElement;
            const st = window.scrollY || doc.scrollTop;
            const sh = doc.scrollHeight - doc.clientHeight;
            const pct = sh > 0 ? (st / sh) * 100 : 0;
            bar.style.width = `${Math.min(100, pct)}%`;
        };
        window.addEventListener('scroll', update, { passive: true });
        window.addEventListener('resize', update);
        update();
    }

    // ---------- UI state ----------
    function updateLikeUI(btn, liked) {
        const icon = btn.querySelector('i');
        if (!icon) return;
        if (liked) {
            icon.classList.remove('far'); icon.classList.add('fas');
            btn.classList.add('liked');
            btn.setAttribute('aria-pressed', 'true');
        } else {
            icon.classList.remove('fas'); icon.classList.add('far');
            btn.classList.remove('liked');
            btn.setAttribute('aria-pressed', 'false');
        }
    }

    function updateFavoriteUI(btn, favorited) {
        const icon = btn.querySelector('i');
        const textEl = btn.querySelector('.favorite-text');
        if (!icon) return;
        if (favorited) {
            icon.classList.remove('far'); icon.classList.add('fas');
            btn.classList.add('favorited');
            if (textEl) textEl.textContent = 'ተቀምጧል';
            btn.setAttribute('aria-pressed', 'true');
        } else {
            icon.classList.remove('fas'); icon.classList.add('far');
            btn.classList.remove('favorited');
            if (textEl) textEl.textContent = 'አስቀምጥ';
            btn.setAttribute('aria-pressed', 'false');
        }
    }

    async function syncInteractionState() {
        const likeBtn = $('.like-btn');
        const favoriteBtn = $('.favorite-btn');
        try {
            if (typeof authService !== 'undefined' && authService.ready) {
                await authService.ready();
            }
            if (typeof poemDataService !== 'undefined') {
                if (likeBtn) updateLikeUI(likeBtn, poemDataService.isLiked(POEM.poemId));
                if (favoriteBtn) updateFavoriteUI(favoriteBtn, poemDataService.isFavorited(POEM.poemId));
            }
            // Get real likeCount from Firestore
            if (typeof db !== 'undefined') {
                try {
                    const doc = await db.collection('poems').doc(POEM.poemId).get();
                    const data = doc.exists ? doc.data() : {};
                    const countEl = $('.like-count');
                    if (countEl && typeof data.likeCount === 'number') {
                        countEl.textContent = data.likeCount;
                    }
                } catch { /* offline */ }
            }
        } catch (e) { console.warn('State sync failed:', e); }
    }

    async function handleLike(btn) {
        if (typeof poemDataService === 'undefined') { showToast('ገጹን እንደገና ይጫኑ', 'error'); return; }
        const result = await poemDataService.toggleLike(POEM.poemId, { title: POEM.title, author: POEM.author });
        updateLikeUI(btn, result.isLiked);
        try {
            if (typeof db !== 'undefined') {
                const doc = await db.collection('poems').doc(POEM.poemId).get();
                const data = doc.exists ? doc.data() : {};
                const countEl = btn.querySelector('.like-count');
                if (countEl && typeof data.likeCount === 'number') countEl.textContent = data.likeCount;
            }
        } catch { /* offline */ }
        showToast(result.isLiked ? 'ወደድኩት! ❤️' : 'ተመለሰ', 'success');
    }

    async function handleFavorite(btn) {
        if (typeof poemDataService === 'undefined') { showToast('ገጹን እንደገና ይጫኑ', 'error'); return; }
        const result = await poemDataService.toggleFavorite(POEM.poemId, {
            title: POEM.title, author: POEM.author, excerpt: POEM.excerpt, image: POEM.image
        });
        updateFavoriteUI(btn, result.isFavorited);
        showToast(result.isFavorited ? 'ተቀምጧል! 🔖' : 'ከተቀመጡት ተወግዷል', result.isFavorited ? 'success' : 'info');
    }

    function openShareModal() { $('#shareModal')?.classList.add('active'); }
    function closeShareModal() { $('#shareModal')?.classList.remove('active'); }

    async function shareTo(platform) {
        const url = encodeURIComponent(location.href);
        const text = encodeURIComponent(`"${POEM.title}" — ${POEM.author}`);
        const links = {
            facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
            telegram: `https://t.me/share/url?url=${url}&text=${text}`,
            twitter: `https://twitter.com/intent/tweet?url=${url}&text=${text}`,
            whatsapp: `https://wa.me/?text=${text}%20${url}`
        };
        if (platform === 'copy') {
            try {
                await navigator.clipboard.writeText(location.href);
                showToast('ሊንክ ተገልብጧል! 🔗', 'success');
                const copyBtn = $('.copy-btn');
                if (copyBtn) {
                    copyBtn.classList.add('copy-success');
                    setTimeout(() => copyBtn.classList.remove('copy-success'), 1500);
                }
            } catch { showToast('ሊንክ ማገልበጥ አልተቻለም', 'error'); }
        } else if (links[platform]) {
            window.open(links[platform], '_blank', 'noopener,noreferrer,width=600,height=500');
        }
        closeShareModal();
    }

    // ---------- Related poems ----------
    // IMPORTANT: poem links inside next/ folder are like ../nextX.html
    function getPoemHref(poemId) {
        // If already a filename like "last1", convert to ../last1.html (sibling in next/)
        // If it's "next5", it's ../next5.html
        const id = String(poemId);
        if (id.includes('/')) return id; // already a path
        return `../${id}.html`;
    }

    async function loadRelatedPoems() {
        const container = $('#relatedPoems');
        if (!container) return;

        try {
            if (typeof historyService !== 'undefined') {
                const recent = await historyService.getRecentlyRead(8);
                const filtered = recent.filter(p => p.poemId !== POEM.poemId);
                if (filtered.length > 0) {
                    renderRelated(container, filtered.slice(0, 4));
                    return;
                }
            }
            // Fallback static suggestions
            const fallback = [
                { poemId: 'next2', title: 'የእናት ፍቅር', author: 'ለክለማ ተክለ ሃይማኖት', excerpt: 'እናቴ ሆይ ፍቅርሽ እንደ ወንዝ ሰጪ...' },
                { poemId: 'next3', title: 'የሀገር ልቤ', author: 'ቀነኒሳ ገብረ መድህን', excerpt: 'ኢትዮጵያ ሀገሬ እንደ እናት...' },
                { poemId: 'next4', title: 'የፍቅር ማርያም', author: 'መንግስቱ ሸፈርው', excerpt: 'ፍቅር አትበላ አትጠጣ...' }
            ];
            renderRelated(container, fallback);
        } catch (e) { console.warn('Related load failed:', e); }
    }

    function renderRelated(container, poems) {
        container.innerHTML = poems.map(p => `
            <a class="related-card" href="${getPoemHref(p.poemId)}">
                <div class="related-card-title">${escapeHtml(p.title)}</div>
                <div class="related-card-author">በ ${escapeHtml(p.author)}</div>
                <div class="related-card-excerpt">${escapeHtml(p.excerpt || '')}</div>
            </a>
        `).join('');
    }

    // ---------- Events ----------
    function bindEvents() {
        const likeBtn = $('.like-btn');
        const favoriteBtn = $('.favorite-btn');
        const shareBtn = $('.share-btn');
        const copyBtn = $('.copy-btn');

        likeBtn?.addEventListener('click', e => { e.preventDefault(); handleLike(likeBtn); });
        favoriteBtn?.addEventListener('click', e => { e.preventDefault(); handleFavorite(favoriteBtn); });
        shareBtn?.addEventListener('click', e => { e.preventDefault(); openShareModal(); });
        copyBtn?.addEventListener('click', e => { e.preventDefault(); shareTo('copy'); });

        $$('.share-option').forEach(btn => {
            btn.addEventListener('click', () => shareTo(btn.dataset.share));
        });

        const shareModal = $('#shareModal');
        shareModal?.addEventListener('click', e => {
            if (e.target === shareModal) closeShareModal();
        });

        document.addEventListener('keydown', e => {
            if (e.key === 'Escape') {
                closeShareModal();
                $('#authModal')?.classList.remove('active');
                $('#userDropdown')?.classList.remove('show');
            }
        });

        // Mobile nav
        const navToggle = $('#navToggle');
        const navMenu = $('#navMenu');
        navToggle?.addEventListener('click', e => {
            e.stopPropagation();
            navMenu.classList.toggle('active');
            const icon = navToggle.querySelector('i');
            if (icon) {
                icon.classList.toggle('fa-bars');
                icon.classList.toggle('fa-times');
            }
        });

        // User menu toggle
        window.toggleUserMenu = function () {
            $('#userDropdown')?.classList.toggle('show');
        };

        // Close dropdown outside
        document.addEventListener('click', e => {
            const dd = $('#userDropdown');
            const avatar = e.target.closest('.user-avatar-small');
            if (dd && !avatar && !dd.contains(e.target)) {
                dd.classList.remove('show');
            }
        });
    }

    function boot() {
        console.log('📖 Poem page:', POEM.title);
        computeReadTime();
        bumpViewCount();
        recordHistory();
        initReadingProgress();
        bindEvents();

        const syncWhenReady = () => {
            if (typeof authService !== 'undefined' && authService.ready) {
                authService.ready().then(syncInteractionState).catch(syncInteractionState);
            } else {
                setTimeout(syncInteractionState, 500);
            }
        };
        syncWhenReady();

        setTimeout(loadRelatedPoems, 800);

        if (typeof auth !== 'undefined' && auth.onAuthStateChanged) {
            auth.onAuthStateChanged(() => setTimeout(syncInteractionState, 300));
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }
})();