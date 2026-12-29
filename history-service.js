// Reading History Service - Tracks user poem reading history
class HistoryService {
    constructor() {
        this.collection = 'readingHistory';
        this.localKey = 'readingHistory';
        this.maxLocalEntries = 200;
    }

    // Record a poem read
    async recordRead(poemId, poemData = {}) {
        const user = authService?.getCurrentUser();
        const entry = {
            poemId,
            title: poemData.title || 'Unknown',
            author: poemData.author || 'Unknown',
            image: poemData.image || '',
            excerpt: poemData.excerpt || '',
            readAt: new Date().toISOString(),
            userId: user ? user.uid : 'guest'
        };

        // Always save to localStorage for offline
        this._saveLocal(entry);

        // If logged in, sync to Firestore
        if (user) {
            try {
                const docId = `${user.uid}_${poemId}`;
                await db.collection(this.collection).doc(docId).set({
                    ...entry,
                    readAt: firebase.firestore.FieldValue.serverTimestamp(),
                    readCount: firebase.firestore.FieldValue.increment(1)
                }, { merge: true });
            } catch (e) {
                console.warn('Could not sync history to Firestore:', e);
            }
        }
    }

    _saveLocal(entry) {
        let history = this._getLocal();
        // Remove duplicate for same poem, add to front
        history = history.filter(h => h.poemId !== entry.poemId);
        history.unshift(entry);
        // Cap size
        if (history.length > this.maxLocalEntries) {
            history = history.slice(0, this.maxLocalEntries);
        }
        localStorage.setItem(this.localKey, JSON.stringify(history));
    }

    _getLocal() {
        try {
            return JSON.parse(localStorage.getItem(this.localKey)) || [];
        } catch {
            return [];
        }
    }

    // Get reading history (merged local + cloud)
    async getHistory(limit = 50) {
        const user = authService?.getCurrentUser();
        const local = this._getLocal();

        if (!user) return local.slice(0, limit);

        try {
            const snapshot = await db.collection(this.collection)
                .where('userId', '==', user.uid)
                .orderBy('readAt', 'desc')
                .limit(limit)
                .get();

            const cloud = snapshot.docs.map(doc => {
                const data = doc.data();
                return {
                    ...data,
                    readAt: data.readAt?.toDate?.()?.toISOString() || data.readAt
                };
            });

            // Merge, dedupe by poemId (prefer cloud)
            const map = new Map();
            [...local, ...cloud].forEach(item => {
                if (!map.has(item.poemId)) map.set(item.poemId, item);
            });

            return Array.from(map.values())
                .sort((a, b) => new Date(b.readAt) - new Date(a.readAt))
                .slice(0, limit);
        } catch (e) {
            console.warn('Cloud history fetch failed, using local:', e);
            return local.slice(0, limit);
        }
    }

    // Get recently read (last N unique poems)
    async getRecentlyRead(count = 6) {
        const history = await this.getHistory(count);
        return history;
    }

    // Clear history
    async clearHistory() {
        const user = authService?.getCurrentUser();
        localStorage.removeItem(this.localKey);

        if (user) {
            try {
                const snapshot = await db.collection(this.collection)
                    .where('userId', '==', user.uid)
                    .get();
                const batch = db.batch();
                snapshot.docs.forEach(doc => batch.delete(doc.ref));
                await batch.commit();
            } catch (e) {
                console.warn('Could not clear cloud history:', e);
            }
        }
    }

    // Get read count for a poem
    async getReadCount(poemId) {
        const user = authService?.getCurrentUser();
        if (!user) return 0;
        try {
            const doc = await db.collection(this.collection)
                .doc(`${user.uid}_${poemId}`)
                .get();
            return doc.exists ? (doc.data().readCount || 1) : 0;
        } catch {
            return 0;
        }
    }
}

const historyService = new HistoryService();