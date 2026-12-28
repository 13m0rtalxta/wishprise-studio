export type LangCode = 'en' | 'es' | 'fr' | 'hi' | 'id' | 'ar' | 'fil' | 'ur'

export interface LanguageMeta {
  code: LangCode
  label: string
  native: string
  dir: 'ltr' | 'rtl'
}

export const LANGUAGES: LanguageMeta[] = [
  { code: 'en', label: 'EN', native: 'English', dir: 'ltr' },
  { code: 'es', label: 'ES', native: 'Español', dir: 'ltr' },
  { code: 'fr', label: 'FR', native: 'Français', dir: 'ltr' },
  { code: 'hi', label: 'HI', native: 'हिन्दी', dir: 'ltr' },
  { code: 'id', label: 'ID', native: 'Indonesia', dir: 'ltr' },
  { code: 'ar', label: 'AR', native: 'العربية', dir: 'rtl' },
  { code: 'fil', label: 'FIL', native: 'Filipino', dir: 'ltr' },
  { code: 'ur', label: 'UR', native: 'اردو', dir: 'rtl' },
]

export const TRANSLATIONS: Record<
  LangCode,
  {
    badge: string
    heroBefore: string
    heroHighlight: string
    heroAfter: string
    heroSub: string
    trustRating: string
    trustPrivate: string
    trustUsers: string
    senderLabel: string
    senderPlaceholder: string
    stepImpact: string
    impactMsg: (name: string) => string
    scratchInstruction: string
    unlockHint: string
    buildCta: string
    demoCta: string
    howTitle: string
    howSub: string
    navPopular: string
    navAi: string
    navNasa: string
    navPoster: string
    navCreate: string
  }
> = {
  en: {
    badge: "✨ THE INTERNET'S FAVORITE 3D BIRTHDAY SURPRISE CREATOR",
    heroBefore: 'Send an ',
    heroHighlight: 'Interactive Birthday Surprise Link',
    heroAfter: ' & Make Magic',
    heroSub: 'Create a stunning, interactive 3D birthday surprise for someone you love — 100% free forever.',
    trustRating: '4.9/5 (136+ Reviews)',
    trustPrivate: 'Private & 100% Free',
    trustUsers: '700+ active users online',
    senderLabel: "What's your name?",
    senderPlaceholder: 'Enter your name...',
    stepImpact: 'Your Impact',
    impactMsg: (name) =>
      `${name || 'Friend'}, a surprise like this is a reminder that they are seen, loved, and truly matter. You're about to make their world a little brighter today. ❤️`,
    scratchInstruction: 'Scratch the gold to see your impact...',
    unlockHint: '✍️ Type your name in the box to unlock scratch card',
    buildCta: "Got it! Let's build it ✨",
    demoCta: 'Try Interactive 3D Demo',
    howTitle: 'How the magic happens',
    howSub: "Three simple steps to create a moment they'll never forget.",
    navPopular: 'Popular Wishes',
    navAi: 'AI Wish Generator',
    navNasa: 'NASA Feature',
    navPoster: 'Poster Studio',
    navCreate: 'Create Surprise',
  },
  es: {
    badge: '✨ EL CREADOR DE SORPRESAS 3D FAVORITO DE INTERNET',
    heroBefore: 'Envía un ',
    heroHighlight: 'Enlace de Cumpleaños Interactivo',
    heroAfter: ' y Haz Magia',
    heroSub: 'Crea una sorpresa 3D inolvidable para alguien especial — 100% gratis para siempre.',
    trustRating: '4.9/5 Valoración',
    trustPrivate: 'Privado y Gratis',
    trustUsers: '100k+ Celebraciones',
    senderLabel: '¿Cuál es tu nombre?',
    senderPlaceholder: 'Escribe tu nombre...',
    stepImpact: 'Tu Impacto',
    impactMsg: (name) =>
      `${name || 'Amigo'}, una sorpresa así les recuerda que son amados y especiales. Estás a punto de hacer su mundo un poco más brillante hoy. ❤️`,
    scratchInstruction: 'Rasca el oro para ver tu impacto...',
    unlockHint: '✍️ Escribe tu nombre para desbloquear la tarjeta',
    buildCta: '¡Entendido! Vamos a crearlo ✨',
    demoCta: 'Probar Demo 3D',
    howTitle: 'Cómo ocurre la magia',
    howSub: 'Tres simples pasos para crear un recuerdo inolvidable.',
    navPopular: 'Deseos Populares',
    navAi: 'Generador IA',
    navNasa: 'Cumpleaños NASA',
    navPoster: 'Estudio de Pósters',
    navCreate: 'Crear Sorpresa',
  },
  fr: {
    badge: '✨ LE CRÉATEUR DE SURPRISES 3D PRÉFÉRÉ DU WEB',
    heroBefore: 'Envoyez un ',
    heroHighlight: "Lien d'Anniversaire Interactif",
    heroAfter: ' & Créez la Magie',
    heroSub: 'Créez une surprise 3D inoubliable pour quelqu’un que vous aimez — 100% gratuit.',
    trustRating: 'Note 4.9/5',
    trustPrivate: 'Privé & Gratuit',
    trustUsers: '100k+ Célébrations',
    senderLabel: 'Quel est votre prénom ?',
    senderPlaceholder: 'Entrez votre prénom...',
    stepImpact: 'Votre Impact',
    impactMsg: (name) =>
      `${name || 'Ami'}, une telle surprise rappelle qu’ils sont aimés et précieux. Vous allez rendre leur monde un peu plus lumineux aujourd'hui. ❤️`,
    scratchInstruction: "Grattez l'or pour voir votre impact...",
    unlockHint: '✍️ Entrez votre nom pour débloquer la carte',
    buildCta: "C'est compris ! Créons-le ✨",
    demoCta: 'Essayer la Démo 3D',
    howTitle: 'Comment opère la magie',
    howSub: 'Trois étapes simples pour un moment inoubliable.',
    navPopular: 'Vœux Populaires',
    navAi: 'Générateur IA',
    navNasa: 'NASA Spatial',
    navPoster: 'Studio Affiche',
    navCreate: 'Créer une Surprise',
  },
  hi: {
    badge: '✨ इंटरनेट का पसंदीदा 3D बर्थडे सरप्राइज क्रिएटर',
    heroBefore: 'भेजें एक ',
    heroHighlight: 'इंटरैक्टिव 3D बर्थडे सरप्राइज लिंक',
    heroAfter: ' और जादू बिखेरें',
    heroSub: 'अपने प्रियजन के लिए एक शानदार 3D जन्मदिन सरप्राइज बनाएं — बिल्कुल मुफ्त।',
    trustRating: '4.9/5 रेटिंग',
    trustPrivate: 'निजी और सुरक्षित',
    trustUsers: '100k+ सेलिब्रेशन',
    senderLabel: 'आपका नाम क्या है?',
    senderPlaceholder: 'अपना नाम लिखें...',
    stepImpact: 'आपका प्रभाव',
    impactMsg: (name) =>
      `${name || 'दोस्त'}, ऐसा सरप्राइज उन्हें याद दिलाता है कि वे कितने खास हैं। आप आज उनकी दुनिया को थोड़ा और रोशन करने वाले हैं। ❤️`,
    scratchInstruction: 'अपना प्रभाव देखने के लिए सोना खुरचें...',
    unlockHint: '✍️ स्क्रैच कार्ड खोलने के लिए अपना नाम लिखें',
    buildCta: 'समझ गया! चलिए बनाते हैं ✨',
    demoCta: '3D डेमो देखें',
    howTitle: 'जादू कैसे काम करता है',
    howSub: 'एक यादगार पल बनाने के तीन आसान कदम।',
    navPopular: 'लोकप्रिय शुभकामनाएं',
    navAi: 'AI विश जनरेटर',
    navNasa: 'NASA स्पेस',
    navPoster: 'पोस्टर स्टूडियो',
    navCreate: 'सरप्राइज बनाएं',
  },
  id: {
    badge: '✨ PEMBUAT KEJUTAN ULANG TAHUN 3D FAVORIT',
    heroBefore: 'Kirim ',
    heroHighlight: 'Tautan Kejutan Ulang Tahun 3D',
    heroAfter: ' & Ciptakan Keajaiban',
    heroSub: 'Buat kejutan ulang tahun 3D interaktif yang indah untuk orang tersayang — gratis selamanya.',
    trustRating: 'Rating 4.9/5',
    trustPrivate: 'Privat & Aman',
    trustUsers: '100rb+ Perayaan',
    senderLabel: 'Siapa nama Anda?',
    senderPlaceholder: 'Masukkan nama Anda...',
    stepImpact: 'Dampak Anda',
    impactMsg: (name) =>
      `${name || 'Teman'}, kejutan seperti ini mengingatkan bahwa mereka dicintai dan berarti. Anda akan membuat dunia mereka sedikit lebih cerah hari ini. ❤️`,
    scratchInstruction: 'Gosok emas untuk melihat dampak Anda...',
    unlockHint: '✍️ Ketik nama Anda untuk membuka kartu gosok',
    buildCta: 'Mengerti! Mari kita buat ✨',
    demoCta: 'Coba Demo 3D',
    howTitle: 'Bagaimana keajaiban terjadi',
    howSub: 'Tiga langkah mudah untuk menciptakan momen tak terlupakan.',
    navPopular: 'Ucapan Populer',
    navAi: 'Generator Ucapan AI',
    navNasa: 'Fitur NASA',
    navPoster: 'Studio Poster',
    navCreate: 'Buat Kejutan',
  },
  ar: {
    badge: '✨ صانع مفاجآت أعياد الميلاد ثلاثية الأبعاد المفضل',
    heroBefore: 'أرسل ',
    heroHighlight: 'رابط مفاجأة عيد ميلاد تفاعلي',
    heroAfter: ' واصنع السحر',
    heroSub: 'أنشئ مفاجأة عيد ميلاد ثلاثية الأبعاد مذهلة لمن تحب — مجاناً بالكامل.',
    trustRating: 'تقييم 4.9/5',
    trustPrivate: 'خاص وآمن',
    trustUsers: '100 ألف+ احتفال',
    senderLabel: 'ما اسمك؟',
    senderPlaceholder: 'أدخل اسمك...',
    stepImpact: 'تأثيرك',
    impactMsg: (name) =>
      `${name || 'صديقي'}، مفاجأة كهذه تذكّرهم بأنهم محبوبون ومميزون. أنت على وشك جعل عالمهم أكثر إشراقاً اليوم. ❤️`,
    scratchInstruction: 'امسح الذهب لترى تأثيرك...',
    unlockHint: '✍️ اكتب اسمك لفتح بطاقة الخدش',
    buildCta: 'فهمت! لنبدأ البناء ✨',
    demoCta: 'جرّب العرض التفاعلي',
    howTitle: 'كيف يحدث السحر',
    howSub: 'ثلاث خطوات بسيطة لصنع لحظة لا تُنسى.',
    navPopular: 'أمنيات شائعة',
    navAi: 'مولد التمنيات',
    navNasa: 'ميزة ناسا',
    navPoster: 'استوديو الملصقات',
    navCreate: 'أنشئ مفاجأة',
  },
  fil: {
    badge: '✨ PABORITONG 3D BIRTHDAY SURPRISE CREATOR SA INTERNET',
    heroBefore: 'Magpadala ng ',
    heroHighlight: 'Interactive 3D Birthday Surprise Link',
    heroAfter: ' at Gumawa ng Magic',
    heroSub: 'Gumawa ng magandang 3D birthday surprise para sa mahal mo sa buhay — libre habang buhay.',
    trustRating: '4.9/5 Rating',
    trustPrivate: 'Private at Safe',
    trustUsers: '100k+ Celebrations',
    senderLabel: 'Anong pangalan mo?',
    senderPlaceholder: 'Ilagay ang iyong pangalan...',
    stepImpact: 'Ang Iyong Impact',
    impactMsg: (name) =>
      `${name || 'Kaibigan'}, ang ganitong sorpresa ay nagpapaalala na mahalaga at mahal sila. Papaliwanagin mo ang mundo nila ngayon. ❤️`,
    scratchInstruction: 'I-scratch ang gold para makita ang iyong impact...',
    unlockHint: '✍️ I-type ang pangalan para mabuksan ang scratch card',
    buildCta: 'Nakuha ko na! Tara, buuin na natin ✨',
    demoCta: 'Subukan ang 3D Demo',
    howTitle: 'Paano nangyayari ang magic',
    howSub: 'Tatlong simpleng hakbang para sa hindi malilimutang sandali.',
    navPopular: 'Mga Sikat na Bati',
    navAi: 'AI Wish Generator',
    navNasa: 'NASA Feature',
    navPoster: 'Poster Studio',
    navCreate: 'Gumawa ng Sorpresa',
  },
  ur: {
    badge: '✨ انٹرنیٹ کا پسندیدہ 3D سالگرہ سرپرائز کریئیٹر',
    heroBefore: 'بھیجیں ایک ',
    heroHighlight: 'انٹرایکٹو 3D سالگرہ سرپرائز لنک',
    heroAfter: ' اور جادو بکھیریں',
    heroSub: 'اپنے پیاروں کے لیے ایک شاندار 3D سالگرہ سرپرائز بنائیں — بالکل مفت۔',
    trustRating: '4.9/5 ریٹنگ',
    trustPrivate: 'نجی اور محفوظ',
    trustUsers: '100k+ خوشیاں',
    senderLabel: 'آپ کا نام کیا ہے؟',
    senderPlaceholder: 'اپنا نام درج کریں...',
    stepImpact: 'آپ کا اثر',
    impactMsg: (name) =>
      `${name || 'دوست'}، ایسا سرپرائز انہیں یاد دلاتا ہے کہ وہ کتنے خاص اور پیارے ہیں۔ آپ آج ان کی دنیا کو تھوڑا اور روشن کرنے والے ہیں۔ ❤️`,
    scratchInstruction: 'اپنا اثر دیکھنے کے لیے گولڈ کو کھرچیں...',
    unlockHint: '✍️ اسکریچ کارڈ کھولنے کے لیے اپنا نام لکھیں',
    buildCta: 'سمجھ گیا! آئیے اسے بناتے ہیں ✨',
    demoCta: '3D ڈیمو دیکھیں',
    howTitle: 'جادو کیسے ہوتا ہے',
    howSub: 'ایک ناقابل فراموش لمحہ تخلیق کرنے کے تین آسان مراحل۔',
    navPopular: 'مشہور دعائیں',
    navAi: 'AI وش جنریٹر',
    navNasa: 'NASA فیچر',
    navPoster: 'پوسٹر اسٹوڈیو',
    navCreate: 'سرپرائز بنائیں',
  },
}
