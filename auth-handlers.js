// FIXED Auth Handlers with Proper Logout
function openAuthModal() {
    console.log('🎯 Opening auth modal');
    const modal = document.getElementById('authModal');
    if (modal) {
        modal.classList.add('active');
        showRegisterForm();
    } else {
        console.error('❌ Auth modal not found!');
    }
}

function closeAuthModal() {
    const modal = document.getElementById('authModal');
    if (modal) {
        modal.classList.remove('active');
        clearAuthForm();
    }
}

function showRegisterForm() {
    const title = document.getElementById('authModalTitle');
    const description = document.getElementById('authDescription');
    const registerForm = document.getElementById('registerForm');
    const loginForm = document.getElementById('loginForm');
    
    if (title) title.textContent = 'መለያ ይፍጠሩ';
    if (description) description.textContent = 'የግጥም መንደርን ለማግኘት መለያ ይፍጠሩ';
    if (registerForm) registerForm.classList.add('active');
    if (loginForm) loginForm.classList.remove('active');
}

function showLoginForm() {
    const title = document.getElementById('authModalTitle');
    const description = document.getElementById('authDescription');
    const registerForm = document.getElementById('registerForm');
    const loginForm = document.getElementById('loginForm');
    
    if (title) title.textContent = 'ወደ መለያዎ ይግቡ';
    if (description) description.textContent = 'ወደ መለያዎ ይግቡ ግጥሞችን ለማግኘት';
    if (registerForm) registerForm.classList.remove('active');
    if (loginForm) loginForm.classList.add('active');
}

function clearAuthForm() {
    const registerName = document.getElementById('registerName');
    const registerEmail = document.getElementById('registerEmail');
    const registerPassword = document.getElementById('registerPassword');
    const loginEmail = document.getElementById('loginEmail');
    const loginPassword = document.getElementById('loginPassword');
    
    if (registerName) registerName.value = '';
    if (registerEmail) registerEmail.value = '';
    if (registerPassword) registerPassword.value = '';
    if (loginEmail) loginEmail.value = '';
    if (loginPassword) loginPassword.value = '';
}

async function registerWithEmail() {
    const name = document.getElementById('registerName').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    const password = document.getElementById('registerPassword').value;

    if (!name || !email || !password) {
        showNotification('እባክዎ ሁሉንም መስኮች ይሙሉ', 'error');
        return;
    }

    if (password.length < 6) {
        showNotification('የይለፍ ቃል ቢያንስ 6 ፊደሎች ሊኖሩት ይገባል', 'error');
        return;
    }

    const registerBtn = document.querySelector('#registerForm .auth-btn');
    const originalText = registerBtn.innerHTML;
    registerBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> እየተመዘገበ...';
    registerBtn.disabled = true;

    try {
        const result = await authService.signUpWithEmail(email, password, name);
        
        if (result.success) {
            showNotification(`እንኳን ደህና መጡ ${name}! 🎉`, 'success');
            closeAuthModal();
        } else {
            showNotification(`ስህተት: ${result.error}`, 'error');
        }
    } catch (error) {
        showNotification('አጋጣሚ ስህተት ተከስቷል፣ እባክዎ እንደገና ይሞክሩ', 'error');
    } finally {
        registerBtn.innerHTML = originalText;
        registerBtn.disabled = false;
    }
}

async function loginWithEmail() {
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;

    if (!email || !password) {
        showNotification('እባክዎ ኢሜይል እና የይለፍ ቃል ያስገቡ', 'error');
        return;
    }

    try {
        const userCredential = await auth.signInWithEmailAndPassword(email, password);
        const userName = userCredential.user.displayName || 'User';
        showNotification(`እንኳን ደህና መጡ ${userName}! 👋`, 'success');
        closeAuthModal();
    } catch (error) {
        let errorMessage = 'ስህተት ተከስቷል';
        
        switch (error.code) {
            case 'auth/user-not-found':
                errorMessage = 'በዚህ ኢሜይል የተመዘገበ መለያ የለም';
                break;
            case 'auth/wrong-password':
                errorMessage = 'ትክክል ያልሆነ የይለፍ ቃል';
                break;
            default:
                errorMessage = error.message;
        }
        
        showNotification(`ስህተት: ${errorMessage}`, 'error');
    }
}

// FIXED: Proper logout function
async function logout() {
    console.log('🚪 Attempting logout...');
    const result = await authService.signOut();
    
    if (result.success) {
        showNotification('በተሳካ ሁኔታ ወጥተሃል 👋', 'success');
        
        // Close user dropdown
        const dropdown = document.getElementById('userDropdown');
        if (dropdown) {
            dropdown.classList.remove('show');
        }
        
        // If on profile page, redirect to home
        if (window.location.pathname.includes('profile.html')) {
            setTimeout(() => {
                window.location.href = '../index.html';
            }, 1000);
        }
    } else {
        showNotification(`ስህተት: ${result.error}`, 'error');
    }
}

// FIXED: User menu toggle
function toggleUserMenu() {
    console.log('🎯 Toggling user menu');
    const dropdown = document.getElementById('userDropdown');
    if (dropdown) {
        dropdown.classList.toggle('show');
    }
}

// Close dropdown when clicking outside
document.addEventListener('click', function(event) {
    const dropdown = document.getElementById('userDropdown');
    const userMenu = document.getElementById('userMenu');
    
    if (dropdown && userMenu && !userMenu.contains(event.target) && !dropdown.contains(event.target)) {
        dropdown.classList.remove('show');
    }
});

// Close modal when clicking outside
document.addEventListener('click', function(event) {
    const modal = document.getElementById('authModal');
    if (event.target === modal) {
        closeAuthModal();
    }
});

// Notification system
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => notification.classList.add('show'), 100);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 4000);
}