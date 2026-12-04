// ===== SODDA FIREBASE DB =====
// localStorage yo'q, to'g'ridan Firebase!

import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js';
import { getFirestore, doc, setDoc, getDoc } from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js';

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
let app, firestore;
try {
  app = initializeApp(firebaseConfig);
  firestore = getFirestore(app);
  console.log('✅ Firebase initialized');
} catch (err) {
  console.error('❌ Firebase init error:', err);
}

// ===== SODDA DB (Faqat Firebase) =====
window.DB = {
  // GET - Firebase'dan o'qish (async)
  async get(key, defaultValue = null) {
    try {
      const docRef = doc(firestore, 'appData', key);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        const data = docSnap.data().value;
        console.log(`📥 DB.get("${key}"):`, Array.isArray(data) ? `${data.length} items` : 'object');
        return data;
      }
      
      console.log(`📭 DB.get("${key}"): empty, returning default`);
      return defaultValue;
      
    } catch (err) {
      console.error(`❌ DB.get("${key}") error:`, err);
      return defaultValue;
    }
  },
  
  // SET - Firebase'ga yozish (async)
  async set(key, value) {
    try {
      const docRef = doc(firestore, 'appData', key);
      await setDoc(docRef, { 
        value: value,
        timestamp: Date.now(),
        updated: new Date().toISOString()
      }, { merge: true });
      
      console.log(`📤 DB.set("${key}"):`, Array.isArray(value) ? `${value.length} items saved` : 'object saved');
      return true;
      
    } catch (err) {
      console.error(`❌ DB.set("${key}") error:`, err);
      return false;
    }
  }
};

// Loading indicator
window.showLoading = function(show, message = 'Yuklanmoqda...') {
  let loader = document.getElementById('firebase-loader');
  
  if (!loader) {
    loader = document.createElement('div');
    loader.id = 'firebase-loader';
    loader.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(13,17,23,0.95);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 99999;
      flex-direction: column;
      gap: 20px;
    `;
    
    loader.innerHTML = `
      <div style="
        border: 4px solid rgba(255,255,255,0.1);
        border-top: 4px solid #12b97a;
        border-radius: 50%;
        width: 50px;
        height: 50px;
        animation: spin 1s linear infinite;
      "></div>
      <div id="loader-text" style="color: #e8f0fe; font-size: 1.2rem; font-weight: 600;">${message}</div>
      <style>
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      </style>
    `;
    
    document.body.appendChild(loader);
  }
  
  const loaderText = document.getElementById('loader-text');
  if (loaderText) loaderText.textContent = message;
  
  loader.style.display = show ? 'flex' : 'none';
};

console.log('🔥 Simple Firebase DB loaded');

export { firestore };
