/* بيانات التطبيق الراقي العراقي — منقولة من كود Flutter (lib/core/constants.dart وغيرها) */
const APP = {
  name: 'الراقي العراقي',
  taglineSplash: 'رقى • أذكار • كتب • حجز مباشر',
  taglineHome: 'رقى شرعية • كتب • حجز مباشر',
  developer: 'MALOKE2',
  github: 'https://github.com/MALOKE2',
  devPasswordDefault: 'mhnd1978',
  aboutFooter: 'نسأل الله أن ينفع بهذا العمل ويجعله خالصاً لوجهه',
  writtenFooter: 'نسأل الله أن يشفي مرضانا ومرضى المسلمين',
  privacyArUrl: 'https://raw.githubusercontent.com/MALOKE2/raqq/main/privacy/PRIVACY_POLICY_AR.md',
  privacyEnUrl: 'https://raw.githubusercontent.com/MALOKE2/raqq/main/privacy/PRIVACY_POLICY_EN.md',
  whatsappNumber: '7904532882',
  visitorKey: 'raqq_aliraqi_visitors_2026',
};

const MENU = [
  { id: 'about',       title: 'نبذة عن الراقي',        icon: 'person',        color: '#0E7C7B' },
  { id: 'ruqyah',      title: 'تعريف الرقية الشرعية',  icon: 'menu_book',     color: '#0E7C7B' },
  { id: 'sihr',        title: 'ما هو السحر',           icon: 'auto_fix_high', color: '#6A1B9A' },
  { id: 'ayn',         title: 'تعريف العين والحسد',    icon: 'visibility',    color: '#1F6FEB' },
  { id: 'alamat',      title: 'علامات الإصابة',        icon: 'fact_check',    color: '#B45309' },
  { id: 'baramij',     title: 'البرامج العلاجية',      icon: 'healing',       color: '#0F766E' },
  { id: 'written',     title: 'الرقية المكتوبة',       icon: 'description',   color: '#8E44AD' },
  { id: 'audio',       title: 'الرقية المسموعة',       icon: 'audiotrack',    color: '#1F6FEB' },
  { id: 'adhkar',      title: 'الأذكار',               icon: 'auto_awesome',  color: '#14532D' },
  { id: 'books',       title: 'مؤلفات وكتب',           icon: 'library_books', color: '#6A1B9A' },
  { id: 'saraa',       title: 'الصرع وأنواعه',         icon: 'psychology',    color: '#7C3AED' },
  { id: 'booking',     title: 'حجز الرقية مباشرة',     icon: 'calendar_today',color: '#C5A059' },
  { id: 'contact',     title: 'تواصل معنا',            icon: 'contact_phone', color: '#0B5345' },
  { id: 'privacy',     title: 'سياسة الخصوصية',        icon: 'privacy_tip',   color: '#334E68' },
  { id: 'dev',         title: 'لوحة المطور',           icon: 'lock',          color: '#0B5345' },
];

const SIMPLE_PAGES = {
  ruqyah:  { title: 'تعريف الرقية الشرعية', file: 'assets/roq_text/ruqyah_shariya.txt' },
  sihr:    { title: 'ما هو السحر',           file: 'assets/roq_text/ma_huwa_sihr.txt' },
  ayn:     { title: 'تعريف العين والحسد',    file: 'assets/roq_text/ayn_hasad.txt' },
  alamat:  { title: 'علامات الإصابة',        file: 'assets/roq_text/alamat_isaba.txt' },
  baramij: { title: 'البرامج العلاجية',      file: 'assets/roq_text/baramij_ilajiyya.txt' },
  saraa:   { title: 'الصرع وأنواعه',         file: 'assets/roq_text/anwa_saraa.txt' },
};

const WRITTEN_TABS = [
  { title: 'آيات العين والحسد',        icon: 'remove_red_eye', file: 'assets/ruqyah/ayn.txt',     subtitle: 'آيات وأدعية من الكتاب والسنة' },
  { title: 'الرقية الكاملة',          icon: 'auto_awesome',   file: 'assets/ruqyah/kamila.txt' },
  { title: 'آيات السحر',              icon: 'shield',         file: 'assets/ruqyah/sihir.txt',   subtitle: 'آيات وأدعية لإبطال السحر بإذن الله' },
  { title: 'آيات الشفاء والسكينة',    icon: 'healing',        file: 'assets/roq_text/ayat_shifa_sakina.txt' },
  { title: 'آيات التنزيل',            icon: 'download',       file: 'assets/roq_text/ayat_tanzil.txt' },
  { title: 'آيات الخروج',             icon: 'exit_to_app',    file: 'assets/roq_text/ayat_khuruj.txt' },
  { title: 'آيات الطير',              icon: 'flight',         file: 'assets/roq_text/ayat_tayr.txt' },
  { title: 'آيات الظلم',              icon: 'gavel',          file: 'assets/roq_text/ayat_zulm.txt' },
  { title: 'آيات العذاب',             icon: 'local_fire_department', file: 'assets/roq_text/ayat_azab.txt' },
  { title: 'آيات القبور',             icon: 'account_balance',file: 'assets/roq_text/ayat_qubur.txt' },
  { title: 'آيات الكواكب والنجوم',    icon: 'stars',          file: 'assets/roq_text/ayat_kawakib_nujum.txt' },
  { title: 'آيات تثبيت الحمل',        icon: 'pregnant_woman', file: 'assets/roq_text/ayat_tathbit_haml.txt' },
  { title: 'آيات ذم الفاحشة',         icon: 'report',         file: 'assets/roq_text/ayat_dhamm_fahisha.txt' },
];

const BOOKS = [
  { title: 'أجرة الراقي',              author: 'الراقي العراقي', type: 'مؤلفات الراقي', description: 'كتاب يتحدث عن أحكام أجرة الراقي ومشروعية أخذ الأجر على الرقية الشرعية.', keywords: 'أجرة, الراقي, الرقية, أجر, شرعية', pdf: 'assets/pdf/books/ajra_al_raqi.pdf', cover: 'assets/book_covers/cover_1794579251374.jpg' },
  { title: 'أکام المرجان',            author: 'المؤلف',         type: 'مؤلفات الراقي', description: 'كتاب في العلوم الشرعية والرقية، من مؤلفات المكتبة.',                 keywords: 'المرجان, علوم, رقية', pdf: 'assets/pdf/books/akam_al_marjan.pdf', cover: 'assets/book_covers/cover_1794579090362.jpg' },
  { title: 'الأذكار العاصمة',          author: 'المؤلف',         type: 'كتب أخرى',      description: 'مجموعة من الأذكار الجامعة للعاصمة والحفظ بإذن الله.',              keywords: 'أذكار, عاصمة, حفظ', pdf: 'assets/pdf/books/adhkar_asima.pdf', cover: 'assets/book_covers/cover_1794579113782.jpg' },
  { title: 'الأربعون النبوية',        author: 'النووي',         type: 'كتب أخرى',      description: 'أربعون حديثًا نبويًا مختارة للتدبر والعمل.',                      keywords: 'أربعون, نبوية, حديث', pdf: 'assets/pdf/books/arbaon_nabawiya.pdf', cover: 'assets/book_covers/cover_1794579235911.jpg' },
  { title: 'الصارم البتار',            author: 'ابن تيمية',      type: 'كتب أخرى',      description: 'كتاب في الرد على المسيئين للسنة النبوية.',                         keywords: 'صارم, بتار, ابن تيمية', pdf: 'assets/pdf/books/sarram_battar.pdf', cover: 'assets/book_covers/cover_1794579123959.jpg' },
  { title: 'الطب الروحاني لابن الجوزي',author: 'ابن الجوزي',     type: 'كتب أخرى',      description: 'كتاب في العلاج الروحاني والشرعي.',                               keywords: 'طب, روحاني, ابن الجوزي', pdf: 'assets/pdf/books/tib_ruhani.pdf', cover: 'assets/book_covers/cover_1794579146390.jpg' },
  { title: 'لقط المرجان في أحكام الجان',author: 'السيوطي',       type: 'كتب أخرى',      description: 'كتاب في أحكام الجان والجن من تأليف السيوطي.',                    keywords: 'جان, سحرة, السيوطي', pdf: 'assets/pdf/books/laqat_marjan.pdf', cover: 'assets/book_covers/cover_1794579222808.jpg' },
  { title: 'وقاية الإنسان',           author: 'المؤلف',         type: 'كتب أخرى',      description: 'كتاب في وقاية الإنسان من السحر والعين والحسد.',                   keywords: 'وقاية, عين, حسد, سحر', pdf: 'assets/pdf/books/waqaya_insan.pdf', cover: 'assets/book_covers/cover_1794579206567.jpg' },
];

const AUDIO = [
  { title: 'رقية العين',          url: 'https://youtu.be/QG5wqoOQ_wg?si=P7-H9ZLnBcDD5cYQ' },
  { title: 'ايات السكينة',        url: 'https://youtu.be/mBWmMHrYwJM?si=SUtfRRf_vHTgJJFx' },
  { title: 'رقية المس العاشق',    url: 'https://youtu.be/Fr1mEko_rko?si=7N0x0E9-kY5YKj7L' },
  { title: 'رقية ابطال السحر',    url: 'https://youtu.be/CgZGmGyP2Z0?si=zGXNouJHLgRrRxJV' },
  { title: 'ايات الحرق والعذاب',  url: 'https://youtu.be/a02F9oOntuo?si=mILF41k6rtngyLhJ' },
  { title: 'رقية ذم الوسوسة',     url: 'https://youtu.be/IppqEtdWuOU?si=NWvhXWsjNQZkuMMv' },
  { title: 'رقية ايات التثبيت',   url: 'https://youtu.be/xQ4hE9tVDCo?si=9GMsrGO7X0sUFv5U' },
  { title: 'دعاء على السحرة',     url: 'https://youtu.be/qEY_H3kKi80?si=3zmiMO-37vx6N-D6' },
];

const CONTACTS = [
  { label: 'اتصال مباشر',   url: 'tel:+9647904532882',                                      icon: 'call' },
  { label: 'مراسلة واتساب', url: 'https://wa.me/7904532882',                                icon: 'chat' },
  { label: 'يوتيوب الراقي', url: 'https://youtube.com/@mohanednajde?si=RCbWhzkjl7a-I3xD',   icon: 'smart_display' },
  { label: 'فيسبوك',        url: 'https://www.facebook.com/share/18gfW23Jvj/',              icon: 'facebook' },
  { label: 'إنستغرام',      url: 'https://www.instagram.com/mohanednajde?mdxt=MTQ4cnJ5MzB5bmV1eA==', icon: 'photo_camera' },
];

const POLICY = {
  developer: 'MALOKE2',
  dateAr: '28 نوفمبر 2026',
  dateEn: 'November 28, 2026',
  ar: [
    ['1. مقدمة', 'تطبيق «الراقي العراقي» تطبيق مجاني يقدّم محتوى رقية شرعية وأذكاراً وكتباً وروابط تواصل وخدمة حجز الرقية. لا يتطلّب التطبيق إنشاء حساب أو تسجيل دخول. باستخدامك للتطبيق، فإنك توافق على هذه السياسة.'],
    ['2. البيانات التي نجمعها', 'لا نجمع أي بيانات شخصية على خوادمنا. لا يوجد تسجيل دخول أو حسابات، ولا نستخدم خدمات التحليلات أو التتبع أو الإعلانات، ولا نطلب اسمك أو رقم هاتفك أو بريدك الإلكتروني. المحتوى الأساسي يعمل على جهازك دون إنترنت.\n\nأي بيانات تُدخلها في تطبيقات أو مواقع خارجية عند فتح الروابط تخضع لسياسة تلك الخدمات.'],
    ['3. البيانات المخزّنة على جهازك فقط', 'يحفظ التطبيق محلياً: تفضيل الوضع الليلي، حالة وضع المطور، تقدّم القراءة، روابط وأرقام التواصل التي تعدّلها، والكتب والاختصارات الصوتية التي تضيفها داخل لوحة المطور، وصور الأغلفة التي تختارها من معرض جهازك.\n\nكل هذه البيانات تبقى على جهازك ولا تُرسل لأي جهة، وتُحذف عند إلغاء التثبيت أو مسح بيانات التطبيق.'],
    ['4. الأذونات وسبب طلبها', 'INTERNET: لفتح الروابط الخارجية وتحميل الخطوط من Google Fonts عند الحاجة.\n\nREAD/WRITE_EXTERNAL_STORAGE وREAD_MEDIA_IMAGES/AUDIO/VIDEO وACCESS_MEDIA_LOCATION: مطلوبة من مكتبات اختيار الصور والملفات، وتُستخدم فقط عندما تختار صورة غلاف أو ملفاً بنفسك. لا تُستخدم لجمع بياناتك أو مراقبة نشاطك.\n\nيُطلب الإذن مرة واحدة فقط بعد موافقتك على السياسة عند التشغيل الأول، وبعد شاشة توضيحية. على أندرويد 14 وأعلى يُستخدم منتقي النظام دون إذن دائم.'],
    ['5. خدمات الطرف الثالث', 'Google Fonts لتحميل الخطوط (مثل Amiri) وتخزينها مؤقتاً على جهازك. الروابط الخارجية: YouTube وWhatsApp وFacebook وInstagram وX وTikTok، وتُفتح خارج التطبيق وتخضع لسياساتها. لا نستخدم أي إعلانات أو تحليلات أو تتبع سلوكي.'],
    ['6. الأطفال', 'التطبيق غير موجه للأطفال دون سن 13 سنة، ولا نجمع بياناتهم عن قصد.'],
    ['7. الأمن وحقوقك', 'بما أننا لا ننقل بياناتك إلى خوادم، يمكنك حذف جميع بياناتك من: الإعدادات ← التطبيقات ← الراقي العراقي ← مسح البيانات، أو بإلغاء تثبيت التطبيق.'],
    ['8. التغييرات والتواصل', 'أي تحديث للسياسة يُنشر على رابط السياسة على GitHub ويُحدَّث تاريخ آخر تحديث.\n\nالمطوّر: MALOKE2 — https://github.com/MALOKE2\nالبريد الإلكتروني: zxftr4526@gmail.com'],
  ],
  en: [
    ['1. Introduction', 'Al Raqi Al Iraqi is a free app that provides Islamic ruqyah content, adhkar, books, contact links, and a booking service. No account or sign-in is required. By using the app you agree to this policy.'],
    ['2. Information We Collect', 'We do not collect any personal data on our servers. There are no accounts, analytics, tracking, or ads, and we never ask for your name, phone number, or email. Core content works offline.\n\nAny information you enter into third-party apps or websites opened from the app is governed by their policies.'],
    ['3. Data Stored on Your Device Only', 'The app stores locally: night-mode preference, developer-mode state, reading progress, edited contact links/numbers, books and audio shortcuts you add, and cover images you pick from your gallery.\n\nAll of it stays on your device and is never sent to anyone. It is deleted when you uninstall the app or clear its data.'],
    ['4. Permissions and Why', 'INTERNET: to open external links and load fonts from Google Fonts when needed.\n\nREAD/WRITE_EXTERNAL_STORAGE, READ_MEDIA_IMAGES/AUDIO/VIDEO and ACCESS_MEDIA_LOCATION: required by image/file picker libraries and used only when you actively pick an image or file. They are not used to collect or monitor your data.\n\nThe permission is requested once, after you accept the policy on first launch and after an explanation. On Android 14+ the system picker is used without a permanent permission.'],
    ['5. Third-Party Services', 'Google Fonts loads fonts (e.g. Amiri) and caches them on your device. External links: YouTube, WhatsApp, Facebook, Instagram, X and TikTok open outside the app and follow their own policies. We use no ads, analytics, or behavioral tracking.'],
    ['6. Children', 'The app is not directed at children under 13 and we do not knowingly collect their data.'],
    ['7. Security and Your Rights', 'We do not transmit your data to servers. You can delete all local data via Settings → Apps → Al Raqi Al Iraqi → Clear data, or by uninstalling the app.'],
    ['8. Changes and Contact', 'Any update will be published at the policy URL on GitHub with a revised date.\n\nDeveloper: MALOKE2 — https://github.com/MALOKE2\nEmail: zxftr4526@gmail.com'],
  ],
};
