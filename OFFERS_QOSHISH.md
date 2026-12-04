# 🎁 COIN OFFERS TIZIMI

## Qo'shilgan funksiyalar:

### 1. USTOZ PANEL - Offers
- ➕ Yangi offer yaratish
- 📝 Tahrirlash  
- 🗑 O'chirish
- 📊 Kim olganini ko'rish

### 2. O'QUVCHI PANEL - Mukofotlar
- 👀 Mavjud offerlarni ko'rish
- 🛒 Coin bilan sotib olish
- 📜 Mening olgan mukofotlarim

### 3. MA'LUMOTLAR BAZASI:
```javascript
KEY_OFFERS = 'csh_offers'
// Struktura:
{
  id: uid(),
  teacherId: teacher.id,
  title: "Samokat",
  description: "Qizil samokat",
  coinPrice: 200,
  stock: 5,          // Mavjud miqdor
  image: "",         // Rasm URL (ixtiyoriy)
  createdDate: ISO,
  isActive: true
}

KEY_PURCHASES = 'csh_purchases'
// Struktura:
{
  id: uid(),
  offerId: offer.id,
  studentId: student.id,
  studentName: student.name,
  offerTitle: offer.title,
  coinSpent: 200,
  purchaseDate: ISO,
  status: 'pending' | 'delivered' | 'cancelled'
}
```

## Keyingi qadamlar:

1. HTML'ga qo'shish kerak bo'lgan joylar:
   - Teacher topnav: "Mukofotlar" tab
   - Student tabs: "🎁 Mukofotlar" tab
   
2. JavaScript funksiyalar:
   - createOffer()
   - editOffer()
   - deleteOffer()
   - buyOffer()
   - getStudentPurchases()
   - getOfferPurchases()

3. Coin hisoblash:
   - O'quvchi coin balansini ko'rsatish
   - Sotib olganda coin ayirish
   - Ustoz coin berish/olish

## Kod qo'shish:

Fayl juda katta bo'lgani uchun men **alohida modul** yarataman yoki **ketma-ket qo'shamiz**.

Qaysi usulni tanlay sizga qulay?

A) Alohida offers.js modul (oson, toza)
B) cashier.html ichiga qo'shish (bir fayl)
