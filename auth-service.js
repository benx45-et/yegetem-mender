// Fixed Auth Service
class AuthService {
    constructor() {
        this.user = null;
        this._readyResolvers = [];
        this._isReady = false;
        this.initAuthListener();
    }

    // Wait until auth state is known
    ready() {
        if (this._isReady) return Promise.resolve(this.user);
        return new Promise(resolve => this._readyResolvers.push(resolve));
    }

    initAuthListener() {
        auth.onAuthStateChanged((user) => {
            console.log('🔐 Auth state:', user ? user.email : 'guest');
            this.user = user;
            this._isReady = true;
            this._readyResolvers.forEach(r => r(user));
            this._readyResolvers = [];
            this.updateUI();

            // Track login time
            if (user) {
                db.collection('users').doc(user.uid).set({
                    lastLogin: firebase.firestore.FieldValue.serverTimestamp()
                }, { merge: true }).catch(() => {});
            }
        });
    }

    async signUpWithEmail(email, password, name) {
        try {
            const cred = await auth.createUserWithEmailAndPassword(email, password);
            await cred.user.updateProfile({ displayName: name });
            await this.saveUserToFirestore(cred.user, name);
            return { success: true, user: cred.user };
        } catch (error) {
            let msg = 'ስህተት ተከስቷል';
            switch (error.code) {
                case 'auth/email-already-in-use': msg = 'ይህ ኢሜይል ተመዝግቧል'; break;
                case 'auth/invalid-email': msg = 'ትክክል ያልሆነ ኢሜይል'; break;
                case 'auth/weak-password': msg = 'የይለፍ ቃል በጣም ቀላል ነው'; break;
                default: msg = error.message;
            }
            return { success: false, error: msg };
        }
    }

    async saveUserToFirestore(user, name) {
        await db.collection('users').doc(user.uid).set({
            uid: user.uid,
            email: user.email,
            displayName: name,
            photoURL: user.photoURL || '',
            initials: this.getInitials(name),
            lastLogin: firebase.firestore.FieldValue.serverTimestamp(),
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true });
    }

    async signOut() {
        try {
            await auth.signOut();
            this.user = null;
            this.updateUI();
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    getCurrentUser() { return this.user; }
    isLoggedIn() { return this.user !== null; }

    updateUI() {
        const registerBtn = document.getElementById('registerBtn');
        const userMenu = document.getElementById('userMenu');
        const userAvatarSmall = document.querySelector('.user-avatar-small');

        if (this.user && registerBtn && userMenu) {
            registerBtn.style.display = 'none';
            userMenu.style.display = 'flex';

            const displayName = this.user.displayName || this.user.email.split('@')[0] || 'User';
            const initials = this.getInitials(displayName);

            if (userAvatarSmall) {
                userAvatarSmall.innerHTML = `<span>${initials}</span>`;
            }

            ['userName', 'dropdownName'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.textContent = displayName;
            });
            ['userEmail', 'dropdownEmail'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.textContent = this.user.email;
            });
            ['userAvatar', 'dropdownInitials', 'profileAvatarInitials'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.innerHTML = `<span>${initials}</span>`;
            });
            const initEl = document.getElementById('userInitials');
            if (initEl) initEl.textContent = initials;
        } else if (registerBtn && userMenu) {
            registerBtn.style.display = 'flex';
            userMenu.style.display = 'none';
        }
    }

    handleProfilePageAccess() {
        if (!window.location.pathname.includes('profile.html')) return;
        if (!this.user) this.showLoginPrompt();
        else this.loadProfileData();
    }

    showLoginPrompt() {
        ['loadingState', 'profileContent'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.style.display = 'none';
        });
        const lp = document.getElementById('loginPrompt');
        if (lp) lp.style.display = 'block';
    }

    async loadProfileData() {
        try {
            const doc = await db.collection('users').doc(this.user.uid).get();
            if (doc.exists) this.updateProfilePage(doc.data());
        } catch (e) {
            console.error('Profile load failed:', e);
        }
    }

    updateProfilePage(userData) {
        const el = (id) => document.getElementById(id);
        if (el('profileName')) el('profileName').textContent = userData.displayName || 'User';
        if (el('profileEmail')) el('profileEmail').textContent = userData.email || '';
        const initials = this.getInitials(userData.displayName || 'User');
        if (el('profileAvatarInitials')) el('profileAvatarInitials').textContent = initials;
        ['loadingState'].forEach(id => el(id) && (el(id).style.display = 'none'));
        if (el('profileContent')) el('profileContent').style.display = 'grid';
        if (el('loginPrompt')) el('loginPrompt').style.display = 'none';
    }

    getInitials(name) {
        if (!name) return 'U';
        return name.split(' ').map(w => w[0]).join('').toUpperCase().substring(0, 2);
    }
}

const authService = new AuthService();