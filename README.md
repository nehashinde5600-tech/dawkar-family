# डावकर घराणे – Dynamic Family Tree

## 1. Firebase प्रकल्प तयार करा
1. https://console.firebase.google.com/ उघडा आणि Add project करा.
2. Project मध्ये Web app (</>) जोडा. App nickname द्या.
3. दिलेला Firebase config `firebase-config.js` मध्ये भरा.
4. Build → Authentication → Get started → Sign-in method → Email/Password Enable करा.
5. Authentication → Users → Add user मधून तुमचा admin email/password तयार करा.
6. त्या user चा UID copy करा.
7. Build → Firestore Database → Create database करा.
8. Firestore → Rules मध्ये `firestore.rules` मधील rules paste करा. `REPLACE_WITH_YOUR_ADMIN_UID` ऐवजी तुमचा UID टाका आणि Publish करा.

## 2. पहिला डेटा
पहिल्यांदा admin login करून वेबसाइट उघडल्यावर collection रिकामी असल्यास आबाजी आणि दिलेली sample Bajirao branch आपोआप तयार होते. सातही मुलांची नावे फक्त प्रारंभिक नोंद आहेत. उर्वरित शाखा admin dashboard मधून वाढवा. दोन बंकट यांना स्वतंत्र IDs आहेत.

## 3. GitHub Pages
1. GitHub वर नवीन public repository तयार करा, उदा. `dawkar-family`.
2. या folder मधील सर्व files repository च्या root मध्ये upload करा.
3. Repository → Settings → Pages → Deploy from a branch निवडा.
4. Branch `main`, folder `/ (root)` निवडा आणि Save करा.
5. काही मिनिटांनी GitHub Pages URL उघडा.

## 4. सदस्य व्यवस्थापन
- Admin Login करून email/password वापरा.
- Add साठी नाव आणि पालक निवडा.
- Edit करून नाव/पालक बदलू शकता. Descendant ला स्वतःच्या खाली हलवण्यास बंदी आहे.
- Delete फक्त leaf member साठी उपलब्ध आहे. मुलं असतील तर deletion रोखले जाते; त्यामुळे branch चुकून delete होत नाही.
- Export JSON backup डाउनलोड करतो. Import संपूर्ण dataset replace करतो; आधी backup घ्या.

## 5. PDF
`प्रिंट / PDF` क्लिक करा. Browser print dialog मध्ये Destination → Save as PDF निवडा. मोठ्या tree साठी Landscape आणि Scale कमी निवडा.

## महत्त्वाच्या सुरक्षा सूचना
- Firestore rules मध्ये फक्त तुमचा Firebase Auth UID admin आहे. इतर सर्व visitors read-only आहेत.
- Firebase config हा secret password नाही; खरी सुरक्षा Firestore Rules मध्ये आहे.
- Admin password बदलण्यासाठी Firebase Console → Authentication → Users मधून password reset करा.
- Firestore rules publish केल्याशिवाय production data भरू नका.
- Firestore मधील प्रत्येक person document मध्ये name, parentId, generation, createdAt, updatedAt साठवले जातात. Children list query ने parentId वरून तयार होते; त्यामुळे duplicate children array maintain करण्याची गरज नाही.
- हा client-side GitHub Pages प्रकल्प आहे. Admin UID rule सुरक्षित ठेवते, पण production साठी Firebase App Check आणि नियमित JSON backups सुरू करा.

## मर्यादा / पुढील सुधारणा
- सध्याचा delete सुरक्षिततेसाठी मुलं असलेला सदस्य delete करू देत नाही. आधी मुलांना योग्य नवीन parent कडे move करा.
- Firestore batch write ची मर्यादा 500 operations आहे; अतिशय मोठ्या backup import साठी chunked import आवश्यक होईल.
- `generation` हे parent च्या generation + 1 ने सेट होते. Root generation 0.
