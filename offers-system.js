// ===== COIN OFFERS SYSTEM =====
// O'quvchilar coin yig'ib mukofotlar olishlari mumkin

const KEY_OFFERS = 'csh_offers';
const KEY_PURCHASES = 'csh_purchases';

// ============================================================
//  ADMIN/USTOZ - Offer yaratish
// ============================================================
function createOffer() {
  const title = prompt("Mukofot nomi (masalan: Samokat):");
  if (!title) return;
  
  const description = prompt("Tavsif (ixtiyoriy):") || "";
  
  const coinPrice = prompt("Coin narxi (masalan: 200):");
  if (!coinPrice || isNaN(coinPrice)) {
    toast("Noto'g'ri narx!", "error");
    return;
  }
  
  const stock = prompt("Miqdori (masalan: 5):") || "1";
  if (isNaN(stock)) {
    toast("Noto'g'ri miqdor!", "error");
    return;
  }
  
  const offers = DB.get(KEY_OFFERS, []);
  offers.push({
    id: uid(),
    teacherId: currentTeacherId,
    title: title,
    description: description,
    coinPrice: parseInt(coinPrice),
    stock: parseInt(stock),
    soldCount: 0,
    image: "",
    createdDate: new Date().toISOString(),
    isActive: true
  });
  
  DB.set(KEY_OFFERS, offers);
  toast(`"${title}" mukofoti qo'shildi!`, 'plus');
  renderOffersList();
}

// ============================================================
//  ADMIN/USTOZ - Offerlar ro'yxati
// ============================================================
function renderOffersList() {
  const offers = DB.get(KEY_OFFERS, []).filter(o => o.teacherId === currentTeacherId);
  
  let html = '';
  if (offers.length === 0) {
    html = '<div class="empty-lessons"><i class="fas fa-gift"></i><p>Hali mukofotlar yo\'q</p><span>Yangi mukofot qo\'shing!</span></div>';
  } else {
    html = offers.map(offer => {
      const purchases = DB.get(KEY_PURCHASES, []).filter(p => p.offerId === offer.id);
      const remaining = offer.stock - purchases.length;
      
      return `
        <div class="offer-card" data-offer-id="${offer.id}">
          <div class="offer-header">
            <div class="offer-icon">🎁</div>
            <div class="offer-info">
              <div class="offer-title">${offer.title}</div>
              <div class="offer-desc">${offer.description || 'Tavsif yo\'q'}</div>
            </div>
            <button class="offer-del" onclick="deleteOffer('${offer.id}')" title="O'chirish">
              <i class="fas fa-trash"></i>
            </button>
          </div>
          <div class="offer-stats">
            <div class="offer-stat">
              <i class="fas fa-coins"></i>
              <span>${offer.coinPrice} C</span>
            </div>
            <div class="offer-stat">
              <i class="fas fa-box"></i>
              <span>${remaining}/${offer.stock}</span>
            </div>
            <div class="offer-stat">
              <i class="fas fa-shopping-cart"></i>
              <span>${purchases.length} ta sotildi</span>
            </div>
          </div>
          <button class="btn-view-purchases" onclick="viewOfferPurchases('${offer.id}')">
            <i class="fas fa-eye"></i> Kim olgan?
          </button>
        </div>
      `;
    }).join('');
  }
  
  document.getElementById('offers-list').innerHTML = html;
}

// ============================================================
//  ADMIN/USTOZ - Offerni o'chirish
// ============================================================
function deleteOffer(offerId) {
  if (!confirm("Bu mukofotni o'chirmoqchimisiz?")) return;
  
  const offers = DB.get(KEY_OFFERS, []);
  const updated = offers.filter(o => o.id !== offerId);
  DB.set(KEY_OFFERS, updated);
  
  toast("Mukofot o'chirildi", 'minus');
  renderOffersList();
}

// ============================================================
//  ADMIN/USTOZ - Kim olganini ko'rish
// ============================================================
function viewOfferPurchases(offerId) {
  const offer = DB.get(KEY_OFFERS, []).find(o => o.id === offerId);
  if (!offer) return;
  
  const purchases = DB.get(KEY_PURCHASES, []).filter(p => p.offerId === offerId);
  
  let html = `<h3>🎁 ${offer.title} - Kim olgan?</h3><br>`;
  
  if (purchases.length === 0) {
    html += '<p style="color:var(--text-muted)">Hali hech kim olmagan</p>';
  } else {
    html += '<table style="width:100%; border-collapse: collapse;">';
    html += '<tr style="border-bottom:1px solid var(--border); text-align:left;"><th>O\'quvchi</th><th>Sana</th><th>Coin</th><th>Holat</th></tr>';
    purchases.forEach(p => {
      const statusText = p.status === 'delivered' ? '✅ Topshirildi' : 
                        p.status === 'cancelled' ? '❌ Bekor qilindi' : 
                        '⏳ Kutilmoqda';
      html += `
        <tr style="border-bottom:1px solid var(--border);">
          <td style="padding:8px;">${p.studentName}</td>
          <td style="padding:8px;">${formatDate(p.purchaseDate)}</td>
          <td style="padding:8px;">${p.coinSpent} C</td>
          <td style="padding:8px;">${statusText}</td>
        </tr>
      `;
    });
    html += '</table>';
  }
  
  alert(html); // Yoki modal oynada ko'rsatish
}

// ============================================================
//  O'QUVCHI - Mavjud mukofotlarni ko'rish
// ============================================================
function renderStudentOffers() {
  const student = DB.get(KEY_STUDENTS, []).find(s => s.login === currentStudentCode || s.code === currentStudentCode);
  if (!student) return;
  
  const teacher = DB.get(KEY_TEACHERS, []).find(t => t.id === student.teacherId);
  if (!teacher) return;
  
  const offers = DB.get(KEY_OFFERS, []).filter(o => o.teacherId === teacher.id && o.isActive);
  const myPurchases = DB.get(KEY_PURCHASES, []).filter(p => p.studentId === student.id);
  
  const studentCoins = getStudentCoins(student);
  
  let html = `<div class="my-coins-banner">🪙 Mening coinlarim: <strong>${studentCoins} C</strong></div><br>`;
  
  if (offers.length === 0) {
    html += '<div class="empty-lessons"><i class="fas fa-gift"></i><p>Hozircha mukofotlar yo\'q</p></div>';
  } else {
    html += '<div class="offers-grid">';
    offers.forEach(offer => {
      const purchases = DB.get(KEY_PURCHASES, []).filter(p => p.offerId === offer.id);
      const remaining = offer.stock - purchases.length;
      const canBuy = studentCoins >= offer.coinPrice && remaining > 0;
      const alreadyBought = myPurchases.some(p => p.offerId === offer.id);
      
      html += `
        <div class="student-offer-card ${!canBuy ? 'disabled' : ''}">
          <div class="offer-badge">${offer.coinPrice} C</div>
          <div class="offer-icon-big">🎁</div>
          <div class="offer-title-big">${offer.title}</div>
          <div class="offer-desc-small">${offer.description || ''}</div>
          <div class="offer-stock">📦 ${remaining} ta qoldi</div>
          ${alreadyBought ? 
            '<button class="btn-offer-bought" disabled>✅ Oldingiz</button>' :
            canBuy ? 
              `<button class="btn-buy-offer" onclick="buyOffer('${offer.id}')">🛒 Sotib olish</button>` :
              `<button class="btn-offer-disabled" disabled>${studentCoins < offer.coinPrice ? '💰 Coin yetarli emas' : '📭 Tugadi'}</button>`
          }
        </div>
      `;
    });
    html += '</div>';
  }
  
  document.getElementById('student-offers-content').innerHTML = html;
}

// ============================================================
//  O'QUVCHI - Mukofot sotib olish
// ============================================================
function buyOffer(offerId) {
  const student = DB.get(KEY_STUDENTS, []).find(s => s.login === currentStudentCode || s.code === currentStudentCode);
  if (!student) return;
  
  const offer = DB.get(KEY_OFFERS, []).find(o => o.id === offerId);
  if (!offer) return;
  
  const studentCoins = getStudentCoins(student);
  
  if (studentCoins < offer.coinPrice) {
    toast("Coin yetarli emas!", 'error');
    return;
  }
  
  const purchases = DB.get(KEY_PURCHASES, []).filter(p => p.offerId === offerId);
  if (purchases.length >= offer.stock) {
    toast("Bu mukofot tugagan!", 'error');
    return;
  }
  
  if (!confirm(`"${offer.title}" ni ${offer.coinPrice} C ga sotib olasizmi?`)) return;
  
  // Coin ayirish
  student.coins = (student.coins || 0) - offer.coinPrice;
  const students = DB.get(KEY_STUDENTS, []);
  const index = students.findIndex(s => s.id === student.id);
  if (index !== -1) {
    students[index] = student;
    DB.set(KEY_STUDENTS, students);
  }
  
  // Coin tarixiga qo'shish
  student.coinHistory = student.coinHistory || [];
  student.coinHistory.unshift({
    id: uid(),
    type: 'purchase',
    ballSpent: 0,
    coinsEarned: -offer.coinPrice,
    purchasedItem: offer.title,
    date: new Date().toISOString(),
    balanceAfter: student.coins
  });
  
  // Sotib olish tarixiga qo'shish
  const allPurchases = DB.get(KEY_PURCHASES, []);
  allPurchases.push({
    id: uid(),
    offerId: offer.id,
    studentId: student.id,
    studentName: student.name,
    offerTitle: offer.title,
    coinSpent: offer.coinPrice,
    purchaseDate: new Date().toISOString(),
    status: 'pending'
  });
  DB.set(KEY_PURCHASES, allPurchases);
  
  toast(`"${offer.title}" sotib olindi! 🎉`, 'plus');
  renderStudentOffers();
  renderStudentCoins();
}

// ============================================================
//  O'QUVCHI - Mening olgan mukofotlarim
// ============================================================
function renderMyPurchases() {
  const student = DB.get(KEY_STUDENTS, []).find(s => s.login === currentStudentCode || s.code === currentStudentCode);
  if (!student) return;
  
  const myPurchases = DB.get(KEY_PURCHASES, []).filter(p => p.studentId === student.id);
  
  let html = '';
  if (myPurchases.length === 0) {
    html = '<div class="empty-lessons"><i class="fas fa-shopping-bag"></i><p>Hali mukofot olmadingiz</p></div>';
  } else {
    html = '<div class="purchases-list">';
    myPurchases.forEach(p => {
      const statusText = p.status === 'delivered' ? '✅ Topshirildi' : 
                        p.status === 'cancelled' ? '❌ Bekor qilindi' : 
                        '⏳ Kutilmoqda';
      html += `
        <div class="purchase-item">
          <div class="purchase-icon">🎁</div>
          <div class="purchase-info">
            <div class="purchase-title">${p.offerTitle}</div>
            <div class="purchase-date">${formatDate(p.purchaseDate)}</div>
          </div>
          <div class="purchase-coin">-${p.coinSpent} C</div>
          <div class="purchase-status">${statusText}</div>
        </div>
      `;
    });
    html += '</div>';
  }
  
  document.getElementById('my-purchases-content').innerHTML = html;
}

// Helper - format date
function formatDate(isoString) {
  const d = new Date(isoString);
  return `${d.getDate()}.${d.getMonth()+1}.${d.getFullYear()} ${d.getHours()}:${d.getMinutes().toString().padStart(2,'0')}`;
}

// Export functions
window.createOffer = createOffer;
window.deleteOffer = deleteOffer;
window.viewOfferPurchases = viewOfferPurchases;
window.renderOffersList = renderOffersList;
window.buyOffer = buyOffer;
window.renderStudentOffers = renderStudentOffers;
window.renderMyPurchases = renderMyPurchases;

console.log('🎁 Offers system loaded');
