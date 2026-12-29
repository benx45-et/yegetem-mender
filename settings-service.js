// Settings Service for User Preferences
class SettingsService {
    constructor() {
        this.currentUser = null;
    }

    // Initialize settings service
    init() {
        this.setupEventListeners();
    }

    // Setup event listeners for settings
    setupEventListeners() {
        // Settings modal
        document.addEventListener('click', (e) => {
            if (e.target.closest('#saveSettingsBtn')) {
                this.saveSettings();
            }
            
            if (e.target.closest('#closeSettingsBtn') || e.target.closest('#closeSettings')) {
                this.closeSettings();
            }
            
            if (e.target.closest('#resetSettingsBtn')) {
                this.resetSettings();
            }
        });

        // Change password modal
        document.addEventListener('click', (e) => {
            if (e.target.closest('#savePasswordBtn')) {
                this.changePassword();
            }
            
            if (e.target.closest('#closePasswordBtn') || e.target.closest('#closePassword')) {
                this.closeChangePassword();
            }
        });

        // Notifications modal
        document.addEventListener('click', (e) => {
            if (e.target.closest('#saveNotificationsBtn')) {
                this.saveNotificationSettings();
            }
            
            if (e.target.closest('#closeNotificationsBtn') || e.target.closest('#closeNotifications')) {
                this.closeNotifications();
            }
        });

        // Close modals when clicking outside
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.closeAllModals();
            }
        });
    }

    // Save user settings
    async saveSettings() {
        try {
            const user = authService.getCurrentUser();
            if (!user) {
                showNotification('እባክዎ መጀመሪያ ይግቡ።', 'error');
                return;
            }

            const settings = {
                language: document.getElementById('languageSelect').value,
                theme: document.getElementById('themeSelect').value,
                fontSize: document.getElementById('fontSizeSelect').value
            };

            await db.collection('users').doc(user.uid).set({
                preferences: settings,
                lastUpdated: firebase.firestore.FieldValue.serverTimestamp()
            }, { merge: true });

            // Apply theme immediately
            this.applyTheme(settings.theme);
            
            // Apply font size
            this.applyFontSize(settings.fontSize);

            showNotification('ቅንብሮች ተስተካክለዋል! ✅', 'success');
            this.closeSettings();

        } catch (error) {
            console.error('Error saving settings:', error);
            showNotification('ቅንብሮች ማስቀመጥ አልተቻለም።', 'error');
        }
    }

    // Change user password
    async changePassword() {
        try {
            const user = authService.getCurrentUser();
            if (!user) {
                showNotification('እባክዎ መጀመሪያ ይግቡ።', 'error');
                return;
            }

            const currentPassword = document.getElementById('currentPassword').value;
            const newPassword = document.getElementById('newPassword').value;
            const confirmPassword = document.getElementById('confirmPassword').value;

            // Validate inputs
            if (!currentPassword || !newPassword || !confirmPassword) {
                showNotification('እባክዎ ሁሉንም መስኮች ይሙሉ።', 'error');
                return;
            }

            if (newPassword.length < 6) {
                showNotification('አዲሱ የይለፍ ቃል ቢያንስ 6 ፊደሎች ሊኖሩት ይገባል።', 'error');
                return;
            }

            if (newPassword !== confirmPassword) {
                showNotification('አዲሱ የይለፍ ቃል አይመሳሰልም።', 'error');
                return;
            }

            // Show loading
            const saveBtn = document.getElementById('savePasswordBtn');
            const originalText = saveBtn.innerHTML;
            saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> እየተቀመጠ...';
            saveBtn.disabled = true;

            // Re-authenticate user before changing password
            const credential = firebase.auth.EmailAuthProvider.credential(
                user.email, 
                currentPassword
            );

            await user.reauthenticateWithCredential(credential);
            await user.updatePassword(newPassword);

            // Clear form
            document.getElementById('currentPassword').value = '';
            document.getElementById('newPassword').value = '';
            document.getElementById('confirmPassword').value = '';

            showNotification('የይለፍ ቃል በተሳካ ሁኔታ ተቀይሯል! ✅', 'success');
            this.closeChangePassword();

        } catch (error) {
            console.error('Error changing password:', error);
            
            let errorMessage = 'የይለፍ ቃል ለውጥ አልተቻለም።';
            
            switch (error.code) {
                case 'auth/wrong-password':
                    errorMessage = 'የአሁኑ የይለፍ ቃል ትክክል አይደለም።';
                    break;
                case 'auth/weak-password':
                    errorMessage = 'አዲሱ የይለፍ ቃል በጣም ቀላል ነው።';
                    break;
                default:
                    errorMessage = error.message;
            }
            
            showNotification(`ስህተት: ${errorMessage}`, 'error');
        } finally {
            const saveBtn = document.getElementById('savePasswordBtn');
            if (saveBtn) {
                saveBtn.innerHTML = originalText;
                saveBtn.disabled = false;
            }
        }
    }

    // Save notification settings
    async saveNotificationSettings() {
        try {
            const user = authService.getCurrentUser();
            if (!user) {
                showNotification('እባክዎ መጀመሪያ ይግቡ።', 'error');
                return;
            }

            const notifications = {
                email: document.getElementById('emailNotifications').checked,
                push: document.getElementById('pushNotifications').checked,
                newPoems: document.getElementById('newPoemsNotification').checked,
                favorites: document.getElementById('favoritesNotification').checked
            };

            await db.collection('users').doc(user.uid).set({
                notifications: notifications,
                lastUpdated: firebase.firestore.FieldValue.serverTimestamp()
            }, { merge: true });

            showNotification('የማሳወቂያ ቅንብሮች ተስተካክለዋል! ✅', 'success');
            this.closeNotifications();

        } catch (error) {
            console.error('Error saving notification settings:', error);
            showNotification('ማሳወቂያ ቅንብሮች ማስቀመጥ አልተቻለም።', 'error');
        }
    }

    // Reset settings to default
    async resetSettings() {
        if (!confirm('ሁሉንም ቅንብሮች ወደ ነባሪ መመለስ ይፈልጋሉ?')) {
            return;
        }

        try {
            const user = authService.getCurrentUser();
            if (!user) return;

            const defaultSettings = {
                preferences: {
                    language: 'am',
                    theme: 'light',
                    fontSize: 'medium'
                },
                notifications: {
                    email: true,
                    push: true,
                    newPoems: true,
                    favorites: true
                }
            };

            await db.collection('users').doc(user.uid).set(defaultSettings, { merge: true });

            // Reload settings form
            enhancedProfileService.loadSettings();
            enhancedProfileService.loadNotificationSettings();

            // Apply default theme and font size
            this.applyTheme('light');
            this.applyFontSize('medium');

            showNotification('ቅንብሮች ወደ ነባሪ ተመልሰዋል! 🔄', 'success');

        } catch (error) {
            console.error('Error resetting settings:', error);
            showNotification('ቅንብሮች መመለስ አልተቻለም።', 'error');
        }
    }

    // Apply theme to the website
    applyTheme(theme) {
        document.body.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
    }

    // Apply font size
    applyFontSize(size) {
        const sizes = {
            small: '14px',
            medium: '16px',
            large: '18px',
            xlarge: '20px'
        };
        
        document.documentElement.style.fontSize = sizes[size] || '16px';
        localStorage.setItem('fontSize', size);
    }

    // Load saved theme and font size
    loadSavedPreferences() {
        const savedTheme = localStorage.getItem('theme') || 'light';
        const savedFontSize = localStorage.getItem('fontSize') || 'medium';
        
        this.applyTheme(savedTheme);
        this.applyFontSize(savedFontSize);
    }

    // Close all modals
    closeAllModals() {
        this.closeSettings();
        this.closeChangePassword();
        this.closeNotifications();
    }

    // Close settings modal
    closeSettings() {
        const modal = document.getElementById('settingsModal');
        if (modal) {
            modal.classList.remove('active');
        }
    }

    // Close change password modal
    closeChangePassword() {
        const modal = document.getElementById('changePasswordModal');
        if (modal) {
            modal.classList.remove('active');
            // Clear form
            document.getElementById('currentPassword').value = '';
            document.getElementById('newPassword').value = '';
            document.getElementById('confirmPassword').value = '';
        }
    }

    // Close notifications modal
    closeNotifications() {
        const modal = document.getElementById('notificationsModal');
        if (modal) {
            modal.classList.remove('active');
        }
    }
}

// Initialize Settings Service
const settingsService = new SettingsService();