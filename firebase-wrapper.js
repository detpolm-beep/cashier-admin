// ===== FIREBASE WRAPPER =====
// Eski sync DB.get/set ni async Firebase bilan ishlashga majburlash

import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js';
import { getFirestore, doc, setDoc, getDoc } from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js';

const firebaseConfig = {
  apiKey: "AIzaSyBXDwtkf7pDsBrdT2g8mDysYwP_6_N8wh8",
  authDomain: "cashier-app-ebe7c.firebaseapp.com",
  projectId: "cashier-app-ebe7c",
  storageBucket: "cashier-app-ebe7c.firebasestorage.app",
  messagingSenderId: "412727137457",
  appId: "1:412727137457:web:6da51552e6444a60c3be90"
};

const app = initializeApp(firebaseConfig);
const firestore = getFirestore(app);

// In-memory cache (tez o'qish uchun)
const cache = {};

// Dastlab barcha ma'lumotlarni yuklaymiz
const KEYS = ['csh_teachers', 'csh_students', 'csh_lessons', 'csh_session', 'csh_notifications', 'csh_offers', 'csh_purchases'];

async function preloadAll() {
  console.log('🔄 Barcha ma\'lumotlar yuklanmoqda...');
  
  for (const key of KEYS) {
    try {
      const docRef = doc(firestore, 'appData', key);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        cache[key] = docSnap.data().value;
        console.log(`✅ Loaded: ${key}`);
      } else {
        cache[key] = null;
      }
    } catch (err) {
      console.error(`❌ Load error: ${key}`, err);
      cache[key] = null;
    }
  }
  
  console.log('✅ Barcha ma\'lumotlar yuklandi!');
  window.dispatchEvent(new Event('firebaseReady'));
}

// Darhol boshlash
preloadAll();

// SYNC DB interface (eski kod uchun)
window.DB = {
  get(key, defaultValue = null) {
    // Cache'dan olish (sync)
    if (cache.hasOwnProperty(key)) {
      return cache[key] !== null ? cache[key] : defaultValue;
    }
    return defaultValue;
  },
  
  set(key, value) {
    // Cache'ga yozish (sync)
    cache[key] = value;
    
    // Firebase'ga yozish (background, async)
    setTimeout(async () => {
      try {
        const docRef = doc(firestore, 'appData', key);
        await setDoc(docRef, { 
          value: value,
          timestamp: Date.now()
        }, { merge: true });
        console.log(`📤 Saved to Firebase: ${key}`);
      } catch (err) {
        console.error(`❌ Save error: ${key}`, err);
      }
    }, 0);
  }
};

console.log('🔥 Firebase wrapper loaded');
