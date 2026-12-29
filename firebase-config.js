// Firebase Configuration - MUST LOAD FIRST
const firebaseConfig = {
  apiKey: "AIzaSyD1bT8z833xto1ak8g5buyEW45jXZQp3B0",
  authDomain: "yegetme-medner.firebaseapp.com",
  projectId: "yegetme-medner",
  storageBucket: "yegetme-medner.firebasestorage.app",
  messagingSenderId: "439117138156",
  appId: "1:439117138156:web:5cfda3dac93aca8ae37dc9",
  measurementId: "G-3X846RD02G"
};

// Initialize Firebase ONLY ONCE
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

const app = firebase.app();
const auth = firebase.auth();
const db = firebase.firestore();
const storage = firebase.storage();
const googleProvider = new firebase.auth.GoogleAuthProvider();

// Enable offline persistence
db.enablePersistence({ synchronizeTabs: true }).catch((err) => {
  if (err.code === 'failed-precondition') {
    console.warn('Multiple tabs open, persistence disabled');
  } else if (err.code === 'unimplemented') {
    console.warn('Browser does not support persistence');
  }
});

// Auth persistence
auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(console.error);

console.log('✅ Firebase initialized');