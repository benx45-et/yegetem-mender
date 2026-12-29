// Debug and Fix Authentication Issues
class AuthDebugger {
    constructor() {
        this.debugMode = true;
    }

    log(message, data = null) {
        if (this.debugMode) {
            console.log(`🔍 ${message}`, data || '');
        }
    }

    error(message, error = null) {
        console.error(`❌ ${message}`, error || '');
    }

    // Test Firebase Connection
    async testFirebaseConnection() {
        this.log('Testing Firebase connection...');
        
        try {
            // Test if Firebase is initialized
            if (!firebase.apps.length) {
                this.error('Firebase not initialized');
                return false;
            }
            
            this.log('Firebase initialized successfully');
            return true;
        } catch (error) {
            this.error('Firebase connection failed', error);
            return false;
        }
    }

    // Test Firestore Connection
    async testFirestoreConnection() {
        this.log('Testing Firestore connection...');
        
        try {
            const testDoc = await db.collection('test').doc('connection-test').get();
            this.log('Firestore connection successful');
            return true;
        } catch (error) {
            this.error('Firestore connection failed', error);
            return false;
        }
    }

    // Test Authentication
    async testAuthentication() {
        this.log('Testing Authentication service...');
        
        try {
            // Test if auth service is available
            if (!auth) {
                this.error('Authentication service not available');
                return false;
            }
            
            this.log('Authentication service available');
            return true;
        } catch (error) {
            this.error('Authentication service test failed', error);
            return false;
        }
    }

    // Run all tests
    async runAllTests() {
        this.log('=== RUNNING AUTH DEBUG TESTS ===');
        
        const tests = [
            await this.testFirebaseConnection(),
            await this.testFirestoreConnection(),
            await this.testAuthentication()
        ];
        
        const allPassed = tests.every(test => test);
        
        if (allPassed) {
            this.log('🎉 All tests passed! Authentication should work.');
        } else {
            this.error('Some tests failed. Check the errors above.');
        }
        
        return allPassed;
    }
}

// Initialize debugger
const authDebugger = new AuthDebugger();