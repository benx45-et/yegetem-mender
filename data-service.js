// Unified Data Service - All user poem interactions
class PoemDataService {
    constructor() {
        this.localKeys = {
            likes: 'poemLikes',
            favorites: 'poemFavorites',
            ratings: 'poemRatings'
        };
    }

    // ===== LIKES =====
    async toggleLike(poemId, poemData = {}) {
        const user = authService?.getCurrentUser();
        const likes = this._getLocal(this.localKeys.likes);
        const isLiked = likes.includes(poemId);

        let newState;
        if (isLiked) {
            newState = false;
            this._setLocal(this.localKeys.likes, likes.filter(id => id !== poemId));
        } else {
            newState = true;
            this._setLocal(this.localKeys.likes, [...likes, poemId]);
        }

        if (user) {
            try {
                const ref = db.collection('poems').doc(String(poemId));
                await ref.set({
                    likeCount: firebase.firestore.FieldValue.increment(newState ? 1 : -1)
                }, { merge: true });
                await db.collection('userPoemActions').doc(`${user.uid}_${poemId}`).set({
                    userId: user.uid, poemId,
                    liked: newState,
                    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
                }, { merge: true });
            } catch (e) {
                console.warn('Like sync failed:', e);
            }
        }

        return { isLiked: newState };
    }

    isLiked(poemId) {
        return this._getLocal(this.localKeys.likes).includes(poemId);
    }

    // ===== FAVORITES =====
    async toggleFavorite(poemId, poemData = {}) {
        const user = authService?.getCurrentUser();
        const favorites = this._getLocal(this.localKeys.favorites);
        const isFavorited = favorites.includes(poemId);

        let newState;
        if (isFavorited) {
            newState = false;
            this._setLocal(this.localKeys.favorites, favorites.filter(id => id !== poemId));
        } else {
            newState = true;
            this._setLocal(this.localKeys.favorites, [...favorites, poemId]);
        }

        if (user) {
            try {
                if (newState) {
                    await db.collection('favorites').doc(`${user.uid}_${poemId}`).set({
                        userId: user.uid,
                        poemId,
                        title: poemData.title || '',
                        author: poemData.author || '',
                        image: poemData.image || '',
                        excerpt: poemData.excerpt || '',
                        savedAt: firebase.firestore.FieldValue.serverTimestamp()
                    });
                } else {
                    await db.collection('favorites').doc(`${user.uid}_${poemId}`).delete();
                }
            } catch (e) {
                console.warn('Favorite sync failed:', e);
            }
        }

        return { isFavorited: newState };
    }

    isFavorited(poemId) {
        return this._getLocal(this.localKeys.favorites).includes(poemId);
    }

    async getFavorites() {
        const user = authService?.getCurrentUser();
        if (!user) {
            return this._getLocal(this.localKeys.favorites);
        }
        try {
            const snap = await db.collection('favorites')
                .where('userId', '==', user.uid)
                .get();
            return snap.docs.map(d => d.data().poemId);
        } catch {
            return this._getLocal(this.localKeys.favorites);
        }
    }

    async getFavoriteDetails() {
        const user = authService?.getCurrentUser();
        if (!user) {
            return [];
        }
        try {
            const snap = await db.collection('favorites')
                .where('userId', '==', user.uid)
                .orderBy('savedAt', 'desc')
                .get();
            return snap.docs.map(d => ({
                id: d.data().poemId,
                ...d.data()
            }));
        } catch {
            return [];
        }
    }

    // ===== LOCAL STORAGE HELPERS =====
    _getLocal(key) {
        try {
            return JSON.parse(localStorage.getItem(key)) || [];
        } catch {
            return [];
        }
    }

    _setLocal(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    }
}

const poemDataService = new PoemDataService();