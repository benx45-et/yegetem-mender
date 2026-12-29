// Enhanced Profile Service with Debugging
class EnhancedProfileService {
    constructor() {
        this.userData = null;
        this.isEditingPersonalInfo = false;
        console.log('🔧 EnhancedProfileService constructor called');
    }

    // Initialize profile service
    init() {
        console.log('🔧 EnhancedProfileService init() called');
        this.setupEventListeners();
        this.loadUserProfile();
    }

    // Setup event listeners
    setupEventListeners() {
        console.log('🔧 Setting up event listeners...');
        
        // Check if buttons exist
        const editBtn = document.getElementById('editPersonalInfoBtn');
        const saveBtn = document.getElementById('savePersonalInfoBtn');
        const cancelBtn = document.getElementById('cancelPersonalInfoBtn');
        
        console.log('🔧 Button elements found:', {
            editBtn: editBtn ? 'EXISTS' : 'MISSING',
            saveBtn: saveBtn ? 'EXISTS' : 'MISSING',
            cancelBtn: cancelBtn ? 'EXISTS' : 'MISSING'
        });

        // Personal info editing - use direct event listeners
        if (editBtn) {
            editBtn.addEventListener('click', (e) => {
                console.log('🎯 EDIT BUTTON CLICKED!');
                e.preventDefault();
                e.stopPropagation();
                this.togglePersonalInfoEdit();
            });
        }

        if (saveBtn) {
            saveBtn.addEventListener('click', (e) => {
                console.log('🎯 SAVE BUTTON CLICKED!');
                e.preventDefault();
                e.stopPropagation();
                this.savePersonalInfo();
            });
        }

        if (cancelBtn) {
            cancelBtn.addEventListener('click', (e) => {
                console.log('🎯 CANCEL BUTTON CLICKED!');
                e.preventDefault();
                e.stopPropagation();
                this.cancelPersonalInfoEdit();
            });
        }

        // Other buttons
        const settingsBtn = document.getElementById('settingsBtn');
        const changePasswordBtn = document.getElementById('changePasswordBtn');
        const notificationsBtn = document.getElementById('notificationsBtn');

        if (settingsBtn) {
            settingsBtn.addEventListener('click', () => {
                console.log('🎯 SETTINGS BUTTON CLICKED!');
                this.openSettings();
            });
        }

        if (changePasswordBtn) {
            changePasswordBtn.addEventListener('click', () => {
                console.log('🎯 CHANGE PASSWORD BUTTON CLICKED!');
                this.openChangePassword();
            });
        }

        if (notificationsBtn) {
            notificationsBtn.addEventListener('click', () => {
                console.log('🎯 NOTIFICATIONS BUTTON CLICKED!');
                this.openNotifications();
            });
        }

        console.log('🔧 Event listeners setup complete');
    }

    // Toggle personal info edit mode
    togglePersonalInfoEdit() {
        console.log('🔄 togglePersonalInfoEdit called');
        
        this.isEditingPersonalInfo = !this.isEditingPersonalInfo;
        
        const viewMode = document.getElementById('personalInfoView');
        const editMode = document.getElementById('personalInfoEdit');
        const editBtn = document.getElementById('editPersonalInfoBtn');
        const actionButtons = document.getElementById('personalInfoActions');

        console.log('🔧 Elements found:', {
            viewMode: viewMode ? 'EXISTS' : 'MISSING',
            editMode: editMode ? 'EXISTS' : 'MISSING',
            editBtn: editBtn ? 'EXISTS' : 'MISSING',
            actionButtons: actionButtons ? 'EXISTS' : 'MISSING'
        });

        if (viewMode && editMode && editBtn && actionButtons) {
            if (this.isEditingPersonalInfo) {
                console.log('🔄 Switching to EDIT mode');
                viewMode.style.display = 'none';
                editMode.style.display = 'block';
                editBtn.style.display = 'none';
                actionButtons.style.display = 'flex';
                this.populatePersonalInfoForm();
            } else {
                console.log('🔄 Switching to VIEW mode');
                viewMode.style.display = 'grid';
                editMode.style.display = 'none';
                editBtn.style.display = 'inline-flex';
                actionButtons.style.display = 'none';
            }
        } else {
            console.error('❌ Missing required elements for edit mode');
        }
    }

    // Populate personal info form with current data
    populatePersonalInfoForm() {
        console.log('📝 populatePersonalInfoForm called');
        
        if (!this.userData) {
            console.warn('⚠️ No user data available');
            return;
        }

        const nameInput = document.getElementById('editName');
        const emailInput = document.getElementById('editEmail');
        const bioInput = document.getElementById('editBio');
        const phoneInput = document.getElementById('editPhone');
        const locationInput = document.getElementById('editLocation');

        console.log('🔧 Form inputs found:', {
            nameInput: nameInput ? 'EXISTS' : 'MISSING',
            emailInput: emailInput ? 'EXISTS' : 'MISSING',
            bioInput: bioInput ? 'EXISTS' : 'MISSING',
            phoneInput: phoneInput ? 'EXISTS' : 'MISSING',
            locationInput: locationInput ? 'EXISTS' : 'MISSING'
        });

        if (nameInput) nameInput.value = this.userData.displayName || '';
        if (emailInput) emailInput.value = this.userData.email || '';
        if (bioInput) bioInput.value = this.userData.bio || '';
        if (phoneInput) phoneInput.value = this.userData.phone || '';
        if (locationInput) locationInput.value = this.userData.location || '';

        console.log('📝 Form populated with data:', this.userData);
    }

    // Save personal information
    async savePersonalInfo() {
        console.log('💾 savePersonalInfo called');
        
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

            console.log('📦 Updates to save:', updates);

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
            console.log('🔥 Updating Firebase Auth profile...');
            await user.updateProfile({
                displayName: updates.displayName
            });

            // Update in Firestore
            console.log('🔥 Updating Firestore...');
            await db.collection('users').doc(user.uid).set(updates, { merge: true });

            // Update local data
            this.userData = { ...this.userData, ...updates };
            
            // Update UI
            this.updatePersonalInfoView(this.userData);
            this.togglePersonalInfoEdit();
            
            this.showSuccess('መረጃዎት በተሳካ ሁኔታ ተስተካክለዋል! ✅');
            
        } catch (error) {
            console.error('❌ Error saving personal info:', error);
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
        console.log('❌ cancelPersonalInfoEdit called');
        this.togglePersonalInfoEdit();
        this.showInfo('ማስተካከያ ተሰርዟል።');
    }

    // Update personal info view
    updatePersonalInfoView(userData) {
        console.log('👀 updatePersonalInfoView called with:', userData);
        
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
                console.log(`✅ Updated ${id}: ${elements[id]}`);
            } else {
                console.warn(`⚠️ Element not found: ${id}`);
            }
        });

        // Update timestamps
        this.updateTimestamps(userData);

        // Update avatar with new initials
        this.updateAvatar(userData);
    }

    // Load user profile data
    async loadUserProfile() {
        console.log('📥 loadUserProfile called');
        
        try {
            const user = authService.getCurrentUser();
            if (!user) {
                console.log('❌ No user logged in');
                this.showLoginPrompt();
                return null;
            }

            console.log('👤 User found:', user.uid);
            
            const userDoc = await db.collection('users').doc(user.uid).get();
            
            if (userDoc.exists) {
                this.userData = userDoc.data();
                console.log('✅ User data loaded:', this.userData);
                this.updateProfilePage(this.userData);
                return this.userData;
            } else {
                console.log('⚠️ No user data found in Firestore, creating...');
                await this.createUserProfile(user);
                return null;
            }
        } catch (error) {
            console.error('❌ Error loading user profile:', error);
            this.showError('መረጃ ማምጣት አልተቻለም። እባክዎ እንደገና ይሞክሩ።');
            return null;
        }
    }

    // Create user profile if doesn't exist
    async createUserProfile(user) {
        console.log('👤 createUserProfile called for:', user.uid);
        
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
            console.log('✅ User profile created:', this.userData);
            this.updateProfilePage(this.userData);
        } catch (error) {
            console.error('❌ Error creating user profile:', error);
        }
    }

    // Update entire profile page
    updateProfilePage(userData) {
        console.log('🔄 updateProfilePage called with:', userData);
        
        if (!userData) return;

        // Update personal information
        this.updatePersonalInfoView(userData);

        // Update avatar
        this.updateAvatar(userData);

        // Update stats
        this.updateProfileStats(userData);
    }

    // Update avatar
    updateAvatar(userData) {
        console.log('🎨 updateAvatar called');
        
        const profileAvatar = document.querySelector('.profile-avatar');
        const userInitials = document.getElementById('userInitials');
        const profileAvatarInitials = document.getElementById('profileAvatarInitials');

        const initials = this.getInitials(userData.displayName || 'User');

        if (profileAvatar) {
            profileAvatar.innerHTML = userData.photoURL ? 
                `<img src="${userData.photoURL}" alt="${userData.displayName}">` :
                `<span class="avatar-initials">${initials}</span>`;
            console.log('✅ Avatar updated with initials:', initials);
        }

        if (userInitials) {
            userInitials.textContent = initials;
            console.log('✅ User initials updated:', initials);
        }
        if (profileAvatarInitials) {
            profileAvatarInitials.textContent = initials;
            console.log('✅ Profile avatar initials updated:', initials);
        }
    }

    // Update profile statistics
    updateProfileStats(userData) {
        console.log('📊 updateProfileStats called');
        // Load favorites count
        this.loadFavoritesCount();

        // Load poems viewed count
        this.loadPoemsViewedCount();
    }

    // Update timestamps
    updateTimestamps(userData) {
        console.log('⏰ updateTimestamps called');
        
        const joinDate = document.getElementById('joinDate');
        const lastLogin = document.getElementById('lastLogin');

        if (joinDate && userData.createdAt) {
            joinDate.textContent = this.formatDate(userData.createdAt);
            console.log('✅ Join date updated:', joinDate.textContent);
        }

        if (lastLogin && userData.lastLogin) {
            lastLogin.textContent = this.formatDate(userData.lastLogin);
            console.log('✅ Last login updated:', lastLogin.textContent);
        }
    }

    // Load user's favorites count
    async loadFavoritesCount() {
        console.log('❤️ loadFavoritesCount called');
        
        try {
            const user = authService.getCurrentUser();
            if (!user) return;

            const favoritesSnapshot = await db.collection('favorites')
                .where('userId', '==', user.uid)
                .get();

            const favoritesCount = document.getElementById('favoritesCount');
            if (favoritesCount) {
                favoritesCount.textContent = favoritesSnapshot.size;
                console.log('✅ Favorites count updated:', favoritesSnapshot.size);
            }
        } catch (error) {
            console.error('❌ Error loading favorites count:', error);
        }
    }

    // Load poems viewed count
    async loadPoemsViewedCount() {
        console.log('📖 loadPoemsViewedCount called');
        
        try {
            const user = authService.getCurrentUser();
            if (!user) return;

            const poemsViewed = document.getElementById('poemsViewed');
            if (poemsViewed) {
                // Placeholder - implement actual counting logic
                poemsViewed.textContent = '12'; // Example number
                console.log('✅ Poems viewed count updated: 12');
            }
        } catch (error) {
            console.error('❌ Error loading poems viewed count:', error);
        }
    }

    // Open settings modal
    openSettings() {
        console.log('⚙️ openSettings called');
        
        const modal = document.getElementById('settingsModal');
        if (modal) {
            this.loadSettings();
            modal.classList.add('active');
            console.log('✅ Settings modal opened');
        } else {
            console.error('❌ Settings modal not found');
        }
    }

    // Open change password modal
    openChangePassword() {
        console.log('🔑 openChangePassword called');
        
        const modal = document.getElementById('changePasswordModal');
        if (modal) {
            modal.classList.add('active');
            console.log('✅ Change password modal opened');
        } else {
            console.error('❌ Change password modal not found');
        }
    }

    // Open notifications settings
    openNotifications() {
        console.log('🔔 openNotifications called');
        
        const modal = document.getElementById('notificationsModal');
        if (modal) {
            this.loadNotificationSettings();
            modal.classList.add('active');
            console.log('✅ Notifications modal opened');
        } else {
            console.error('❌ Notifications modal not found');
        }
    }

    // Load user settings
    async loadSettings() {
        console.log('📥 loadSettings called');
        
        try {
            const user = authService.getCurrentUser();
            if (!user || !this.userData) return;

            const preferences = this.userData.preferences || {
                language: 'am',
                theme: 'light',
                fontSize: 'medium'
            };

            console.log('⚙️ Loading settings:', preferences);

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

            console.log('✅ Settings form populated');

        } catch (error) {
            console.error('❌ Error loading settings:', error);
        }
    }

    // Load notification settings
    async loadNotificationSettings() {
        console.log('📥 loadNotificationSettings called');
        
        try {
            const user = authService.getCurrentUser();
            if (!user || !this.userData) return;

            const notifications = this.userData.notifications || {
                email: true,
                push: true,
                newPoems: true,
                favorites: true
            };

            console.log('🔔 Loading notification settings:', notifications);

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

            console.log('✅ Notification settings form populated');

        } catch (error) {
            console.error('❌ Error loading notification settings:', error);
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
            console.error('❌ Error formatting date:', error);
            return 'Unknown';
        }
    }

    showLoginPrompt() {
        console.log('🔐 showLoginPrompt called');
        
        const loadingState = document.getElementById('loadingState');
        const profileContent = document.getElementById('profileContent');
        const loginPrompt = document.getElementById('loginPrompt');
        
        if (loadingState) loadingState.style.display = 'none';
        if (profileContent) profileContent.style.display = 'none';
        if (loginPrompt) loginPrompt.style.display = 'block';
        
        console.log('✅ Login prompt shown');
    }

    showError(message) {
        console.error('❌ Error:', message);
        showNotification(message, 'error');
    }

    showSuccess(message) {
        console.log('✅ Success:', message);
        showNotification(message, 'success');
    }

    showInfo(message) {
        console.log('ℹ️ Info:', message);
        showNotification(message, 'info');
    }
}

// Initialize Enhanced Profile Service
const enhancedProfileService = new EnhancedProfileService();