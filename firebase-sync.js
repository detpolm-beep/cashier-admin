// ===== FIREBASE SYNC MODULE =====
// Bu fayl localStorage'ni Firebase bilan sinxronlashtiradi

import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js';
import { getFirestore, doc, setDoc, getDoc, onSnapshot } from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js';

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyBXDwtkf7pDsBrdT2g8mDysYwP_6_N8wh8",
  authDomain: "cashier-app-ebe7c.firebaseapp.com",
  projectId: "cashier-app-ebe7c",
  storageBucket: "cashier-app-ebe7c.firebasestorage.app",
  messagingSenderId: "412727137457",
  appId: "1:412727137457:web:6da51552e6444a60c3be90",
  measurementId: "G-L7MDZFCXPY"
};

// Initialize
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Ma'lumotlar key'lari
const KEYS = [
  'csh_teachers',
  'csh_students', 
  'csh_lessons',
  'csh_session',
  'csh_notifications'
];

// localStorage -> Firebase sync
async function syncToFirebase(key, value) {
  try {
    const docRef = doc(db, 'appData', key);
    await setDoc(docRef, { 
      value: value,
      timestamp: Date.now(),
      updatedAt: new Date().toISOString()
    }, { merge: true });
    console.log(`✅ Synced to Firebase: ${key}`);
  } catch (err) {
    console.error(`❌ Firebase sync error (${key}):`, err);
  }
}

// Firebase -> localStorage sync
async function syncFromFirebase(key) {
  try {
    const docRef = doc(db, 'appData', key);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      const firebaseData = docSnap.data().value;
      const localData = localStorage.getItem(key);
      const localParsed = localData ? JSON.parse(localData) : null;
      
      // Agar Firebase'da yangi ma'lumot bo'lsa, localStorage'ga yoz
      if (JSON.stringify(firebaseData) !== JSON.stringify(localParsed)) {
        localStorage.setItem(key, JSON.stringify(firebaseData));
        console.log(`✅ Synced from Firebase: ${key}`);
        
        // Sahifani reload qilish
        if (typeof window.location !== 'undefined') {
          setTimeout(() => window.location.reload(), 500);
        }
      }
    }
  } catch (err) {
    console.error(`❌ Firebase load error (${key}):`, err);
  }
}

// Real-time listener
function setupRealtimeSync() {
  KEYS.forEach(key => {
    const docRef = doc(db, 'appData', key);
    
    onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const firebaseData = docSnap.data().value;
        const localData = localStorage.getItem(key);
        const localParsed = localData ? JSON.parse(localData) : null;
        
        if (JSON.stringify(firebaseData) !== JSON.stringify(localParsed)) {
          localStorage.setItem(key, JSON.stringify(firebaseData));
          console.log(`🔄 Real-time update: ${key}`);
          
          // UI'ni yangilash
          if (typeof window.refreshUI === 'function') {
            window.refreshUI();
          }
        }
      }
    });
  });
}

// localStorage'ni kuzatish
function watchLocalStorage() {
  const originalSetItem = localStorage.setItem;
  
  localStorage.setItem = function(key, value) {
    // Avval localStorage'ga yoz
    originalSetItem.apply(this, arguments);
    
    // Agar bizning key'larimizdan bo'lsa, Firebase'ga sync qil
    if (KEYS.includes(key)) {
      try {
        const parsed = JSON.parse(value);
        syncToFirebase(key, parsed);
      } catch (err) {
        console.error('Parse error:', err);
      }
    }
  };
}

// Dastlabki yuklash - Firebase'dan olish (WAIT)
async function initialLoad() {
  console.log('🔥 Firebase: Dastlabki ma\'lumotlar yuklanmoqda...');
  
  // Loading indicator
  if (typeof window.showFirebaseLoading === 'function') {
    window.showFirebaseLoading(true);
  }
  
  let loadedCount = 0;
  
  // Har bir key uchun Firebase'dan ol va KUTISH
  for (const key of KEYS) {
    try {
      const docRef = doc(db, 'appData', key);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        const firebaseData = docSnap.data().value;
        
        // MAJBURIY localStorage'ga yozish
        localStorage.removeItem(key); // Avval tozalash!
        localStorage.setItem(key, JSON.stringify(firebaseData));
        
        console.log(`✅ Loaded from Firebase: ${key} (${Array.isArray(firebaseData) ? firebaseData.length : 'object'} items)`);
        loadedCount++;
      } else {
        console.log(`ℹ️ No data in Firebase: ${key}`);
      }
    } catch (err) {
      console.error(`❌ Load error (${key}):`, err);
    }
  }
  
  console.log(`🎉 Firebase: ${loadedCount}/${KEYS.length} ma'lumotlar yuklandi!`);
  
  // Loading'ni yashirish
  if (typeof window.showFirebaseLoading === 'function') {
    window.showFirebaseLoading(false);
  }
  
  // Event trigger - ma'lumotlar yangilandi
  window.dispatchEvent(new Event('firebaseDataLoaded'));
  
  return loadedCount;
}

// Boshlash
console.log('🔥 Firebase sync module loaded');
initialLoad().then(() => {
  watchLocalStorage();
  setupRealtimeSync();
});

export { syncToFirebase, syncFromFirebase };
