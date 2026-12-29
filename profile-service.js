// Profile Data Service
class ProfileService {
    constructor() {
        this.userData = null;
    }

    // Get user data for profile page
    async loadUserProfile() {
        try {
            const user = authService.getCurrentUser();
            if (!user) {
                console.log('No user logged in');
                return null;
            }

            const userDoc = await db.collection('users').doc(user.uid).get();
            
            if (userDoc.exists) {
                this.userData = userDoc.data();
                this.updateProfilePage(this.userData);
                return this.userData;
            } else {
                console.log('No user data found in Firestore');
                return null;
            }
        } catch (error) {
            console.error('Error loading user profile:', error);
            return null;
        }
    }

    // Update profile page with user data
    updateProfilePage(userData) {
        if (!window.location.pathname.includes('profile.html')) return;

        console.log('Updating profile page with:', userData);

        // Update basic info
        const profileName = document.getElementById('profileName');
        const profileEmail = document.getElementById('profileEmail');
        const profileAvatar = document.querySelector('.profile-avatar');
        const userInitials = document.getElementById('userInitials');

        if (profileName) {
            profileName.textContent = userData.displayName || 'User';
            console.log('Updated profile name:', userData.displayName);
        }
        
        if (profileEmail) {
            profileEmail.textContent = userData.email || 'No email';
            console.log('Updated profile email:', userData.email);
        }

        // Update avatar with initials
        if (profileAvatar) {
            const initials = getInitials(userData.displayName || 'User');
            profileAvatar.innerHTML = userData.photoURL ? 
                `<img src="${userData.photoURL}" alt="${userData.displayName}">` :
                `<span class="avatar-initials">${initials}</span>`;
            console.log('Updated profile avatar with initials:', initials);
        }

        if (userInitials) {
            userInitials.textContent = getInitials(userData.displayName || 'User');
        }

        // Update stats if they exist
        this.updateProfileStats(userData);
    }

    // Update profile statistics
    updateProfileStats(userData) {
        const joinDate = document.getElementById('joinDate');
        const lastLogin = document.getElementById('lastLogin');
        const favoritesCount = document.getElementById('favoritesCount');
        const poemsViewed = document.getElementById('poemsViewed');

        if (joinDate && userData.createdAt) {
            joinDate.textContent = this.formatDate(userData.createdAt);
        }

        if (lastLogin && userData.lastLogin) {
            lastLogin.textContent = this.formatDate(userData.lastLogin.toDate());
        }

        // Load favorites count
        this.loadFavoritesCount();
    }

    // Load user's favorites count
    async loadFavoritesCount() {
        try {
            const user = authService.getCurrentUser();
            if (!user) return;

            const favoritesSnapshot = await db.collection('favorites')
                .where('userId', '==', user.uid)
                .get();

            const favoritesCount = document.getElementById('favoritesCount');
            if (favoritesCount) {
                favoritesCount.textContent = favoritesSnapshot.size;
            }
        } catch (error) {
            console.error('Error loading favorites count:', error);
        }
    }

    // Format date for display
    formatDate(date) {
        if (!date) return 'Unknown';
        
        const options = { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric',
            timeZone: 'Africa/Addis_Ababa'
        };
        
        return new Date(date).toLocaleDateString('am-ET', options);
    }

    // Update user profile data
    async updateUserProfile(updates) {
        try {
            const user = authService.getCurrentUser();
            if (!user) {
                throw new Error('No user logged in');
            }

            await db.collection('users').doc(user.uid).set(updates, { merge: true });
            
            // Reload profile data
            await this.loadUserProfile();
            
            return { success: true };
        } catch (error) {
            console.error('Error updating profile:', error);
            return { success: false, error: error.message };
        }
    }
}

// Initialize Profile Service
const profileService = new ProfileService();