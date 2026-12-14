# Yu Academy audit daftari

## Ishlash usuli

- Javoblarni sodda o‘zbek tilida, 10 yoshli bola ham tushunadigan qilib yozing.
- Qabul qilingan tanlovlar, bajarilgan ishlar va tekshiruvlarni shu daftarga yozing.

## 2026-12-10 — bajarilgan ishlar

- Admin uchun kodga yozib qo‘yilgan standart parol olib tashlandi. Admin paneli uchun serverda `ADMIN_ACCESS_CODE` sozlanishi kerak.
- Sertifikat tekshiruvi raqam shakliga qarab «tasdiqlandi» degan javob berardi. Bu to‘xtatildi. Yuklanadigan hujjat endi mashq natijasi sifatida ko‘rsatiladi. Uydirma tasdiq raqami va imzolar olib tashlandi.
- Test javoblarini tekshirishda bo‘sh javob to‘g‘ri deb sanalmaydi. Paket tanlansa, tashlab ketilgan savollar ham umumiy songa kiradi. Natija to‘g‘ri javoblar sonida ko‘rsatiladi.
- Insho bo‘limi so‘zlarni sanaydi. Faqat so‘z soniga qarab IELTS bahosi to‘qib chiqarilmaydi.
- Lug‘atga yaroqsiz sahifa raqami yuborilsa, odatiy sahifa qaytadi. Tasodifiy so‘z tanlangan filtrlarga mos keladi.
- Ikki saqlash so‘rovi to‘qnashsa, KV ikkinchi o‘zgarish haqida xabar beradi. KV ishlamay qolsa, server saqlangan deb javob bermaydi.
- Ovoz yaratishga kutish chegarasi qo‘yildi. Vaqtincha saqlangan audio soni belgilangan chegaradan oshmaydi.

## Tekshirilgan ishlar

- `npm run build` va `git diff --check` muvaffaqiyatli yakunlandi.
- Yig‘ilgan API kodida 13 ta tekshiruv, jumladan bir vaqtning o‘zida ikkita saqlash so‘rovi sinovdan o‘tdi. KV sinovi taqlid qilingan xizmat bilan bajarildi.
- Mahalliy server port ocholmadi. Brauzerda bosib ko‘rish, haqiqiy KV va tashqi ovoz xizmatini tekshirish qoldi.
- `npm audit` paketlar reyestriga ulana olmadi. Kutubxonalar xavfsizligi bo‘yicha natija olinmadi.
- Ish boshida loyihada avvaldan o‘zgartirilgan fayllar bor edi. Ushbu auditdagi ishlar mahalliy fayllarda saqlandi. GitHub va jonli saytga chiqarilmadi.

## Javob kutilayotgan tanlovlar

1. Kirish usuli — email orqali tasdiqlash havolasi, Google yoki demo profil. Hozirgi profil brauzerda saqlanadi va email egasini server tekshirmaydi. Akkaunt ma’lumotlari, tariflar va promo-kodlar uchun haqiqiy kirish tanlovi zarur.
2. Sertifikat — YU Academy bergan sertifikatlar reyestridan tekshirish yoki faqat mashq natijasini yuklash.

## Qolgan topilmalar

- Tariflar va ayrim foydalanish limitlari brauzerga bog‘liq. Haqiqiy akkauntlar tanlansa, server ularni ham nazorat qilishi kerak.
- Lug‘atdagi ko‘p yozuvlar tayyor qismlarni qo‘shib yasalgan. Test paketlari ham bir xil savol banklaridan qayta tuziladi. Sonlar haqiqiy mustaqil lug‘at yozuvlari yoki mustaqil imtihonlar soni sifatida ishlatilmasin. Kontentni tekshirish va ishonchli manba bilan yangilash kerak.
- Mashq savollari javoblari bilan birga brauzerga uzatiladi. Haqiqiy nazorat imtihoni kerak bo‘lsa, javob kaliti va baholash serverda qolishi kerak.

## Keyingi qarorlar

- Emailga tasdiqlash havolasi, Google orqali kirish va demo profil kerak.
- Sertifikat bo‘limi olib tashlanadi.
- Admin barcha akkauntlarni, jumladan saytga uzoq vaqt kirmaganlarni ham ko‘rishi kerak. Admin paneliga qo‘shimcha boshqaruvlar qo‘shiladi.

## Keyingi o‘zgarishlar

- Soxta email-parol shakli olib tashlandi. Email va Google uchun Clerk kirish sahifasi ulandi. Demo o‘quvchi va demo ustoz alohida saqlandi.
- Admin profillarni serverdan va sozlangan Clerk loyihasidan sahifalab oladi. Faol, 30 kundan beri kirmagan, bloklangan va eski profillar uchun filtr qo‘shildi. Admin ro‘yxatida 25 tadan profil ko‘rinadi.
- Dastlab admin panelida tasdiqlangan email ham so‘ralishi rejalashtirilgan edi. Hozir admin paneli serverdagi kod bilan ochiladi. Admin kodi brauzer xotirasidagi doimiy ro‘yxatga yozilmaydi.
- Admin promo-kod yaratishi va to‘xtatishi mumkin. Tasdiqlangan akkaunt koddan o‘z profilida bir marta foydalanadi. Admin bloklagan akkaunt serverdagi profil amallaridan foydalana olmaydi.
- Sertifikat oynasi, yuklash tugmalari, tekshiruv manzili va sertifikat haqidagi xizmat va’dalari olib tashlandi.
- Test va talaffuz mashqlari tarixi shu qurilmada har bir profil uchun alohida yuritiladi. Testlar to‘g‘ri javoblar sonini ko‘rsatadi. Profilga namunaviy natijalar va to‘qima ballar qo‘shilmaydi.
- To‘lov xizmati ulanmagan tugmalar olib tashlandi. Demo tariflari uchun pul olinmasligi yozildi. Haqiqiy akkaunt tarifini admin yoki promo-kod orqali faollashtirish mumkin.

## Jonli kirishni sozlash

- Shu saytga tegishli Clerk loyihasida email orqali **Email verification link** usuli va **Google** yoqiladi. Saytning jonli domeni Clerk sozlamalarida tasdiqlanadi. Kirish Clerk Account Portal orqali ochiladi, shuning uchun `NEXT_PUBLIC_CLERK_SIGN_IN_URL` qiymatini saytning `/sign-in` yo‘liga bog‘lamang.
- Vercel loyihasiga `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `ADMIN_ACCESS_CODE` kiritiladi. Maxfiy kalitlar Git yoki chatga yozilmaydi.
- Server ma’lumotlari uchun `KV_REST_API_URL` va `KV_REST_API_TOKEN` yoki ularning `UPSTASH_REDIS_REST_*` juftligi kerak. Jonli serverda vaqtincha disk turli so‘rovlarda bir xil ma’lumotni kafolatlamaydi.
- Eski profil yozuvlari admin ro‘yxatida saqlanadi. Faqat eski brauzerda qolgan, serverga hech qachon yetib kelmagan profil ma’lumotlarini markaziy ro‘yxatga avtomatik ko‘chirishning yo‘li yo‘q.

## Keyingi tekshiruvlar

- Brauzerda demo akkaunt, admin ro‘yxati, faol bo‘lmagan akkaunt filtri va promo-kod yaratish sinovdan o‘tdi. Bosh sahifa, testlar, SAT, IELTS, lug‘at va savollar 390 piksel kenglikda tekshirildi.
- `npm audit` natijasida ma’lum zaiflik topilmadi.
- Jonli Clerk loyihasi, email yetkazilishi, Google kirishi va haqiqiy KV shu mahalliy testda ishlatilmadi. Vercel loyihasi sozlamalarini ko‘rishga ulangan hisobda ruxsat yetmadi.

## Ro‘yxatdan o‘tish va kirish oynasi

- Menyuda bitta «Ro‘yxatdan o‘tish» tugmasi qoldi. Ochilgan oynada ro‘yxatdan o‘tish va kirish alohida bo‘limlarda ko‘rinadi.
- Kirish va ro‘yxatdan o‘tish maydonlarini Clerk ko‘rsatadi. Foydalanuvchi Yu Academy uchun alohida parol yaratadi. Admin sahifasiga akkaunt ma’lumotlari uzatiladi, parol uzatilmaydi.
- Demo mashqlar haqiqiy ro‘yxatdan o‘tishdan alohida joylashtirildi.
- Telefon va kompyuter brauzerlarida bitta tugma, ichki Kirish bo‘limi va demo rejimi tekshirildi.
- Jonli kirish uchun Clerk Marketplace integratsiyasining bepul rejasi tanlandi. Vercel integratsiya shartlarini loyiha egasi tasdiqlashini so‘radi. Tasdiqdan keyin Clerk’da email, parol va domen sozlamalari tekshirilishi kerak.


## Admin paneliga kod orqali kirish

- Loyiha egasining tanlovi bo‘yicha admin paneli alohida email yoki foydalanuvchi akkauntini talab qilmaydi. Admin kodi Vercel server sozlamasida saqlanadi.
- Avvalgi Clerk urinishida shartlarni tasdiqlash vaqti tugagan. Jonli email ro‘yxati uchun bepul Clerk ulanishini qayta boshladik.

## Tariflar va mashqlarga kirish

- Tarif kartalarida narx, imkoniyatlar va tugmalar bir xil qatorga joylashtirildi. Chizib tashlangan matnlar, takroriy belgilar va ishlamaydigan demo to‘lov oynasi olib tashlandi. Oylik va yillik narxlar hamda o‘quvchi va ustoz tariflari alohida ko‘rinadi.
- Akkauntsiz demo profillar olib tashlandi. `REQUIRE_ACCOUNT=true` yoqilganda server tasdiqlangan sessiyasiz mashq sahifalari, mashq API manzillari va ovoz fayllariga kirishni yopadi. Bosh sahifada akkaunt ochish va tariflar ko‘rinadi. Admin paneli o‘z kodi bilan ochiladi.
- Jonli cheklov yangi o‘quvchilar haqiqiy hisob ocha olishi tekshirilganidan keyin yoqiladi. Mahalliy tekshiruvda cheklov `REQUIRE_ACCOUNT=true` orqali yoqildi.

## Tariflar animatsiyasi va XP

- Plus 15 000 XP, Pro 35 000 XP, Premium 45 000 XP bilan faollashadi. Tarif kartalari, streak oynasi va IELTS o‘yinlari bitta server tekshiruvidan foydalanadi.
- Server yetarli balansni tekshiradi va XP yechimi bilan tarif o‘zgarishini birga saqlaydi. Bir xil yoki undan past tarif uchun qayta XP olinmaydi.
- Tarif almashganda narx qisqa animatsiya bilan yangilanadi. Kartalar va tugmalar bosish yoki fokusga javob beradi. Qurilmada animatsiyani kamaytirish yoqilsa, bu sozlama ishlaydi.
- Brauzer va server XP sonlarini bir xil shaklda yozadi. Jonli XP faollashtirish uchun Clerk va doimiy KV kerak. O‘quv mashqlaridan XP yig‘ish hali brauzer ma’lumotiga tayanadi.

## Admin ro‘yxatidagi faol bo‘lmagan foydalanuvchilar

- Admin ochilganda standart filtr barcha saqlangan profillarni ko‘rsatadi. Oxirgi 30 kunda kirganlar, uzoq vaqt kirmaganlar va kirish sanasi noma’lumlar alohida filtrlanadi.
- Admin qo‘lda qo‘shgan profilga u saytga kirgandek sana yozilmaydi. Clerk’dan haqiqiy ro‘yxat faol yoki faol emasligidan qat’i nazar olinadi.
- Jonli saytda Clerk hali ulanmagan. Hozir faqat serverda allaqachon saqlangan profillar ko‘rinadi. Oldin faqat foydalanuvchining brauzerida saqlangan profillarning to‘liq ro‘yxati serverda mavjud emas.

## Qidiruv va AI natijalari uchun sahifalar

- Har bir imtihon bo‘limi uchun alohida sarlavha, tavsif va canonical manzil qo‘shildi. Sitemapga lug‘at va ochiq qo‘llanmalar kiritildi. Faqat akkaunt bilan ochiladigan sahifalar cheklov yoqilganda sitemapga kirmaydi.
- O‘zbek tilidagi to‘rtta qo‘llanma qidiruv tizimlari o‘qiy oladigan HTML sahifalarda berildi. Tasdiqlanmagan ofis koordinatalari va hamkorlik da’volari metadata va schema’dan chiqarildi.
- Google Search Console URL-prefix tekshiruvi uchun `GOOGLE_SITE_VERIFICATION` sozlamasi qo‘shildi. Domain property ishlatilsa, Google bergan TXT yozuvini domen DNS sozlamasiga kiritish kerak. Tasdiqlangan property ichida `https://yuacademy.uz/sitemap.xml` yuboriladi.

## Light rejimi va sahifalar orasidagi yo‘llar

- Yangi tashrifda light rejimi ochiladi. Foydalanuvchi tanlagan rang rejimi keyingi tashriflarda ham ishlaydi.
- Bosh sahifa va kirish oynasida imtihon qo‘llanmalariga yo‘llar bor. Kirish muvaffaqiyatli tugasa, tegishli mashq sahifasi qayta ochiladi.
- Admin havolalari bitta `/admin` sahifasiga olib boradi. Admin paneli qidiruv natijalariga mo‘ljallanmagan.
- Rasmdagi Google hisob tanlash oynasi Google OAuth xizmatiga tegishli. Jonli Yu Academy loyihasida Clerk resursi va Google OAuth sozlamasi hali mavjud emas.

## Tarif tanlash oynasi va Clerk domeni

- Tarif tanlash oynasida tanlangan tarif, oylik/yillik narx, imkoniyatlar hamda XP va promo-kod orqali faollashtirish ko‘rinadi. To‘lov provayderi hali ulanmagan.
- Clerk Marketplace resursi `yu-academy-auth` yaratildi va production kalitlari Vercel’ga ulandi. Clerk DNS sozlamalarini kutayotganda kirish oynasi `CLERK_AUTH_PAUSED=true` bilan vaqtincha yopiq qoladi.
- Ahost DNS zonasida kerakli CNAME yozuvlari:

  | Nom | Qiymat |
  | --- | --- |
  | `clerk.yuacademy.uz` | `frontend-api.clerk.services` |
  | `accounts.yuacademy.uz` | `accounts.clerk.services` |
  | `clkmail.yuacademy.uz` | `mail.5b5bbgw1tmf3.clerk.services` |
  | `clk._domainkey.yuacademy.uz` | `dkim1.5b5bbgw1tmf3.clerk.services` |
  | `clk2._domainkey.yuacademy.uz` | `dkim2.5b5bbgw1tmf3.clerk.services` |

- DNS tasdiqlanib, Clerk sertifikatlari tayyor bo‘lgach, Google Cloud’dagi OAuth veb mijozini Clerk Google ulanishiga sozlash kerak. Kirish jonli saytda tekshirilgach, pauza olib tashlanadi.

## Saytga akkaunt bilan kirish

- Egasi so‘raganidek, jonli saytda `REQUIRE_ACCOUNT=true` yoqildi. Shadowing, IELTS Hub, testlar, savollar, lug‘at va o‘quv audiolari akkaunt talab qiladi. Xush kelibsiz sahifasi, tariflar va matnli qo‘llanmalar ochiq.
- Yangi xush kelibsiz dizayni alohida Git commit’da saqlandi. Dizaynni qaytarish mumkin.
- Clerk DNS va Google OAuth hali tayyor bo‘lmagani sababli yangi akkauntlar hozir ochilmaydi. Admin paneli alohida kod orqali ochiladi.

## Mashq rejasi va admin paroli

- Bosh sahifadagi yangi kirish bo‘limida SAT, IELTS Hub, Shadowing, lug‘at va tayyorgarlik qo‘llanmalari bevosita ochiladi.
- «Mashq rejam» bo‘limida to‘rtta imtihon uchun uch qadamli reja bor. Bajarilgan ishlar shu brauzerda har bir imtihon uchun alohida saqlanadi.
- Admin panelida bitta parol maydoni bor. Server kiritilgan qiymatni Vercel’dagi kod bilan aynan solishtiradi. Email yoki qo‘shimcha bo‘shliq bilan kirib bo‘lmaydi.
- Ko‘rib chiqish uchun production’da mashqlarga akkauntsiz kirish ochiq qoldirildi.

## Bosh sahifa va mashq rejasi ko‘rinishi

- Bosh sahifa och rangga mos ixcham blok, original o‘quv fotosurati va bir xil ko‘rinishdagi tezkor havolalar bilan yangilandi.
- «Mashq rejam» kulrang chiziq o‘rniga uch qismli progress ko‘rsatkichiga ega. Belgilar va avval saqlangan natijalar ishlashda davom etadi.
