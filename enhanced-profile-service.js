// Enhanced Profile Service with Personal Info Editing
class EnhancedProfileService {
    constructor() {
        this.userData = null;
        this.isEditingPersonalInfo = false;
    }

    // Initialize profile service
    init() {
        this.setupEventListeners();
        this.loadUserProfile();
    }

    // Setup event listeners
    setupEventListeners() {
        // Personal info editing
        document.addEventListener('click', (e) => {
            if (e.target.closest('#editPersonalInfoBtn')) {
                this.togglePersonalInfoEdit();
            }
            
            if (e.target.closest('#savePersonalInfoBtn')) {
                this.savePersonalInfo();
            }
            
            if (e.target.closest('#cancelPersonalInfoBtn')) {
                this.cancelPersonalInfoEdit();
            }
            
            // Other buttons
            if (e.target.closest('#settingsBtn')) {
                this.openSettings();
            }
            
            if (e.target.closest('#changePasswordBtn')) {
                this.openChangePassword();
            }
            
            if (e.target.closest('#notificationsBtn')) {
                this.openNotifications();
            }
        });
    }

    // Toggle personal info edit mode
    togglePersonalInfoEdit() {
        this.isEditingPersonalInfo = !this.isEditingPersonalInfo;
        
        const viewMode = document.getElementById('personalInfoView');
        const editMode = document.getElementById('personalInfoEdit');
        const editBtn = document.getElementById('editPersonalInfoBtn');
        const actionButtons = document.getElementById('personalInfoActions');

        if (viewMode && editMode && editBtn && actionButtons) {
            if (this.isEditingPersonalInfo) {
                viewMode.style.display = 'none';
                editMode.style.display = 'block';
                editBtn.style.display = 'none';
                actionButtons.style.display = 'flex';
                this.populatePersonalInfoForm();
            } else {
                viewMode.style.display = 'grid';
                editMode.style.display = 'none';
                editBtn.style.display = 'inline-flex';
                actionButtons.style.display = 'none';
            }
        }
    }

    // Populate personal info form with current data
    populatePersonalInfoForm() {
        if (!this.userData) return;

        const nameInput = document.getElementById('editName');
        const emailInput = document.getElementById('editEmail');
        const bioInput = document.getElementById('editBio');
        const phoneInput = document.getElementById('editPhone');
        const locationInput = document.getElementById('editLocation');

        if (nameInput) nameInput.value = this.userData.displayName || '';
        if (emailInput) emailInput.value = this.userData.email || '';
        if (bioInput) bioInput.value = this.userData.bio || '';
        if (phoneInput) phoneInput.value = this.userData.phone || '';
        if (locationInput) locationInput.value = this.userData.location || '';
    }

    // Save personal information
    async savePersonalInfo() {
        try {
            const user = authService.getCurrentUser();
            if (!user) {
                this.showError('እባክዎ መጀመሪያ ይግቡ።');
                return;
            }

            const nameInput = document.getElementById('editName');
            const bioInput = document.getElementById('editBio');
            const phoneInput = document.getElementById('editPhone');
            const locationInput = document.getElementById('editLocation');

            if (!nameInput) {
                this.showError('መስኮች አልተገኙም።');
                return;
            }

            const updates = {
                displayName: nameInput.value.trim(),
                bio: bioInput ? bioInput.value.trim() : '',
                phone: phoneInput ? phoneInput.value.trim() : '',
                location: locationInput ? locationInput.value.trim() : '',
                lastUpdated: firebase.firestore.FieldValue.serverTimestamp()
            };

            // Validate required fields
            if (!updates.displayName) {
                this.showError('እባክዎ ስምዎን ያስገቡ።');
                return;
            }

            // Show loading state
            const saveBtn = document.getElementById('savePersonalInfoBtn');
            if (saveBtn) {
                const originalText = saveBtn.innerHTML;
                saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> እየተቀመጠ...';
                saveBtn.disabled = true;
            }

            // Update profile in Firebase Auth
            await user.updateProfile({
                displayName: updates.displayName
            });

            // Update in Firestore
            await db.collection('users').doc(user.uid).set(updates, { merge: true });

            // Update local data
            this.userData = { ...this.userData, ...updates };
            
            // Update UI
            this.updatePersonalInfoView(this.userData);
            this.togglePersonalInfoEdit();
            
            this.showSuccess('መረጃዎት በተሳካ ሁኔታ ተስተካክለዋል! ✅');
            
        } catch (error) {
            console.error('Error saving personal info:', error);
            this.showError('መረጃ ማስተካከል አልተቻለም። እባክዎ እንደገና ይሞክሩ።');
        } finally {
            // Restore button state
            const saveBtn = document.getElementById('savePersonalInfoBtn');
            if (saveBtn) {
                saveBtn.innerHTML = '<i class="fas fa-save"></i> አስቀምጥ';
                saveBtn.disabled = false;
            }
        }
    }

    // Cancel personal info edit
    cancelPersonalInfoEdit() {
        this.togglePersonalInfoEdit();
        this.showInfo('ማስተካከያ ተሰርዟል።');
    }

    // Update personal info view
    updatePersonalInfoView(userData) {
        if (!userData) return;

        const elements = {
            infoName: userData.displayName || 'User',
            infoEmail: userData.email || 'No email',
            infoBio: userData.bio || 'ምንም ባዮግራፊ የለም።',
            infoPhone: userData.phone || 'አልተገለጸም',
            infoLocation: userData.location || 'አልተገለጸም',
            profileName: userData.displayName || 'User',
            profileEmail: userData.email || 'No email'
        };

        Object.keys(elements).forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = elements[id];
            }
        });

        // Update timestamps
        this.updateTimestamps(userData);

        // Update avatar with new initials
        this.updateAvatar(userData);
    }

    // Load user profile data
    async loadUserProfile() {
        try {
            const user = authService.getCurrentUser();
            if (!user) {
                console.log('No user logged in');
                this.showLoginPrompt();
                return null;
            }

            const userDoc = await db.collection('users').doc(user.uid).get();
            
            if (userDoc.exists) {
                this.userData = userDoc.data();
                this.updateProfilePage(this.userData);
                return this.userData;
            } else {
                console.log('No user data found in Firestore');
                await this.createUserProfile(user);
                return null;
            }
        } catch (error) {
            console.error('Error loading user profile:', error);
            this.showError('መረጃ ማምጣት አልተቻለም። እባክዎ እንደገና ይሞክሩ።');
            return null;
        }
    }

    // Create user profile if doesn't exist
    async createUserProfile(user) {
        try {
            const userData = {
                uid: user.uid,
                email: user.email,
                displayName: user.displayName || 'User',
                photoURL: user.photoURL || '',
                bio: '',
                phone: '',
                location: '',
                initials: this.getInitials(user.displayName || 'User'),
                createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                lastLogin: firebase.firestore.FieldValue.serverTimestamp(),
                preferences: {
                    notifications: true,
                    emailUpdates: true,
                    language: 'am',
                    theme: 'light'
                }
            };

            await db.collection('users').doc(user.uid).set(userData);
            this.userData = userData;
            this.updateProfilePage(this.userData);
        } catch (error) {
            console.error('Error creating user profile:', error);
        }
    }

    // Update entire profile page
    updateProfilePage(userData) {
        if (!userData) return;

        console.log('Updating profile page with:', userData);

        // Update personal information
        this.updatePersonalInfoView(userData);

        // Update avatar
        this.updateAvatar(userData);

        // Update stats
        this.updateProfileStats(userData);
    }

    // Update avatar
    updateAvatar(userData) {
        const profileAvatar = document.querySelector('.profile-avatar');
        const userInitials = document.getElementById('userInitials');
        const profileAvatarInitials = document.getElementById('profileAvatarInitials');

        const initials = this.getInitials(userData.displayName || 'User');

        if (profileAvatar) {
            profileAvatar.innerHTML = userData.photoURL ? 
                `<img src="${userData.photoURL}" alt="${userData.displayName}">` :
                `<span class="avatar-initials">${initials}</span>`;
        }

        if (userInitials) userInitials.textContent = initials;
        if (profileAvatarInitials) profileAvatarInitials.textContent = initials;
    }

    // Update profile statistics
    updateProfileStats(userData) {
        // Load favorites count
        this.loadFavoritesCount();

        // Load poems viewed count
        this.loadPoemsViewedCount();
    }

    // Update timestamps
    updateTimestamps(userData) {
        const joinDate = document.getElementById('joinDate');
        const lastLogin = document.getElementById('lastLogin');

        if (joinDate && userData.createdAt) {
            joinDate.textContent = this.formatDate(userData.createdAt);
        }

        if (lastLogin && userData.lastLogin) {
            lastLogin.textContent = this.formatDate(userData.lastLogin);
        }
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

    // Load poems viewed count
    async loadPoemsViewedCount() {
        try {
            const user = authService.getCurrentUser();
            if (!user) return;

            // This would come from your analytics or reading history
            const poemsViewed = document.getElementById('poemsViewed');
            if (poemsViewed) {
                // Placeholder - implement actual counting logic
                poemsViewed.textContent = '12'; // Example number
            }
        } catch (error) {
            console.error('Error loading poems viewed count:', error);
        }
    }

    // Open settings modal
    openSettings() {
        const modal = document.getElementById('settingsModal');
        if (modal) {
            this.loadSettings();
            modal.classList.add('active');
        }
    }

    // Open change password modal
    openChangePassword() {
        const modal = document.getElementById('changePasswordModal');
        if (modal) {
            modal.classList.add('active');
        }
    }

    // Open notifications settings
    openNotifications() {
        const modal = document.getElementById('notificationsModal');
        if (modal) {
            this.loadNotificationSettings();
            modal.classList.add('active');
        }
    }

    // Load user settings
    async loadSettings() {
        try {
            const user = authService.getCurrentUser();
            if (!user || !this.userData) return;

            const preferences = this.userData.preferences || {
                language: 'am',
                theme: 'light',
                fontSize: 'medium'
            };

            // Populate settings form
            if (document.getElementById('languageSelect')) {
                document.getElementById('languageSelect').value = preferences.language;
            }
            if (document.getElementById('themeSelect')) {
                document.getElementById('themeSelect').value = preferences.theme;
            }
            if (document.getElementById('fontSizeSelect')) {
                document.getElementById('fontSizeSelect').value = preferences.fontSize;
            }

        } catch (error) {
            console.error('Error loading settings:', error);
        }
    }

    // Load notification settings
    async loadNotificationSettings() {
        try {
            const user = authService.getCurrentUser();
            if (!user || !this.userData) return;

            const notifications = this.userData.notifications || {
                email: true,
                push: true,
                newPoems: true,
                favorites: true
            };

            // Populate notification settings
            if (document.getElementById('emailNotifications')) {
                document.getElementById('emailNotifications').checked = notifications.email;
            }
            if (document.getElementById('pushNotifications')) {
                document.getElementById('pushNotifications').checked = notifications.push;
            }
            if (document.getElementById('newPoemsNotification')) {
                document.getElementById('newPoemsNotification').checked = notifications.newPoems;
            }
            if (document.getElementById('favoritesNotification')) {
                document.getElementById('favoritesNotification').checked = notifications.favorites;
            }

        } catch (error) {
            console.error('Error loading notification settings:', error);
        }
    }

    // Utility functions
    getInitials(name) {
        if (!name) return 'U';
        return name.split(' ').map(word => word[0]).join('').toUpperCase().substring(0, 2);
    }

    formatDate(date) {
        if (!date) return 'Unknown';
        
        try {
            const dateObj = date.toDate ? date.toDate() : new Date(date);
            const options = { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric',
                timeZone: 'Africa/Addis_Ababa'
            };
            
            return dateObj.toLocaleDateString('am-ET', options);
        } catch (error) {
            console.error('Error formatting date:', error);
            return 'Unknown';
        }
    }

    showLoginPrompt() {
        const loadingState = document.getElementById('loadingState');
        const profileContent = document.getElementById('profileContent');
        const loginPrompt = document.getElementById('loginPrompt');
        
        if (loadingState) loadingState.style.display = 'none';
        if (profileContent) profileContent.style.display = 'none';
        if (loginPrompt) loginPrompt.style.display = 'block';
    }

    showError(message) {
        showNotification(message, 'error');
    }

    showSuccess(message) {
        showNotification(message, 'success');
    }

    showInfo(message) {
        showNotification(message, 'info');
    }
}

// Initialize Enhanced Profile Service
const enhancedProfileService = new EnhancedProfileService();