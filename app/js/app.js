(function () {
  'use strict';
  var DAY = 86400000, TZ = 3;
  var CITIES = [['Riyadh', 'الرياض', 24.7136, 46.6753], ['Jeddah', 'جدة', 21.4858, 39.1925], ['Makkah', 'مكة المكرمة', 21.4225, 39.8262], ['Madinah', 'المدينة المنورة', 24.4672, 39.6111],
    ['Dammam', 'الدمام', 26.4207, 50.0888], ['Al Khobar', 'الخبر', 26.2172, 50.1971], ['Al Ahsa', 'الأحساء', 25.3833, 49.5861], ['Taif', 'الطائف', 21.2703, 40.4158], ['Buraydah', 'بريدة', 26.3260, 43.9750],
    ['Tabuk', 'تبوك', 28.3838, 36.5550], ['Hail', 'حائل', 27.5219, 41.6907], ['Abha', 'أبها', 18.2164, 42.5053], ['Jazan', 'جازان', 16.8892, 42.5511], ['Najran', 'نجران', 17.5656, 44.2289], ['Yanbu', 'ينبع', 24.0895, 38.0618]];
  /* What Break Home knows about some well-known apps: a nicer name, a colour, an icon. It is NOT the list of tiles; those are in S.tiles.
     store: the app's own icon on Samsung's TV store, for apps whose icon on the TV cannot be read.
     match: names looked for among the TV's installed apps. ids: tried if the TV will not list its apps. */
  var APPS = [
    { key: 'youtube', store: 'https://d1oxlq5h9kq8q5.cloudfront.net/tvstore/contents/111299001912/icon_198x198_20170921013733000.png', lit: '#ff4a4a', name: 'YouTube', color: '#a3262a', match: ['youtube'], ids: ['9Ur5IzDKqV.TizenYouTube', '111299001912'] },
    { key: 'netflix', store: 'https://d1oxlq5h9kq8q5.cloudfront.net/tvstore/contents/3201907018807/icon_198x198_20220913014109378.png', lit: '#d8213f', name: 'Netflix', color: '#5c1220', match: ['netflix'], ids: ['org.tizen.netflix-app', '3201907018807', '11101200001'] },
    { key: 'shahid', lit: '#1fd1b0', name: 'Shahid', ar: 'شاهد', color: '#0f6a5b', match: ['mbcshahid', 'shahid', 'شاهد'], ids: [] },
    { key: 'appletv', lit: '#a9b4cc', name: 'Apple TV', color: '#3a3f4b', match: ['appletv'], ids: ['com.samsung.tv.aria-video', '3201807016597'] },
    { key: 'watchit', lit: '#ffa63d', name: 'WatchIt', color: '#7a4a12', match: ['watchit'], ids: ['J5PGJgxrjt.WatchIT'] },
    { key: 'smartone', lit: '#4f8bff', name: 'SmartOne IPTV', color: '#274a9c', match: ['smartone'], ids: ['p9WC6wWKA1.SmartOne'] }];
  var T = {
    en: { p: ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'], days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], sd: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      hm: ['Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani', 'Jumada al-Ula', 'Jumada al-Akhirah', 'Rajab', 'Shaban', 'Ramadan', 'Shawwal', 'Dhu al-Qadah', 'Dhu al-Hijjah'], ah: 'AH', am: 'AM', pm: 'PM',
      next: '{p} in', isNow: 'It is time for', iftar: 'Iftar', motion: 'Motion', mlv: ['Off', 'Subtle', 'Full'], bg: 'Background', hintBg: 'Move up and down to preview. OK keeps it. Back cancels.', noMine: 'Add your picture as photos/mine.jpg and install again.', h: 'h', m: 'min', cal: 'Prayer times', today: 'Today',
      settings: 'Settings', music: 'Audio', all: 'All apps', count: '{n} apps', loading: 'Loading apps…', exit: 'Samsung TV', lang: 'Language', city: 'City', clock: 'Clock', c12: '12-hour', c24: '24-hour', secs: 'Seconds size', secBigL: 'Large', secSmall: 'Small', awake: 'Keep screen on', on: 'On', off: 'Off', leave: 'Exit to Samsung TV', updates: 'Updates', updAuto: 'Automatic updates', updModes: ['Nightly', 'Hourly', 'Off'], updNow: 'Check now', updLast: 'Last check:', never: 'never', todayW: 'today', yesterdayW: 'yesterday', updBusy: 'Checking…', updLoad: 'Downloading…', updVer: 'Version', pushOn: 'Allow updates to be pushed to this TV', pushEvery: 'Look for pushed updates', mins: 'Every {n} minutes', mins15: 'Every {n} minutes', updWait: 'Ready, starts at a quiet moment', newTitle: 'Break Home was updated', newMenu: 'What’s new', newOK: 'OK', updNone: 'You have the latest version ({v}).', updSoon: 'Update downloaded. It starts when the sound stops.', updHand: 'Version {v} has to be installed by hand: {p}', updOff: 'Could not reach the update server. Check the internet connection.', updErr: 'The update could not be downloaded correctly. Nothing was changed.', updDone: 'Updated to version {v}.', updBad: 'Version {v} did not start properly, so the previous version was kept.', hintUpd: 'Updates install by themselves when nobody is using Break Home · Back returns', hintUpdOff: 'Automatic updates are off. Use Check now to update · Back returns', exitQ: 'Exit Break Home?', stay: 'Stay', exitYes: 'Exit', auto: 'Automatic', close: 'Close', keySnd: 'Button sounds', keySnds: ['Off', 'Original', 'Soft', 'Soft and dark', 'Wood', 'Drop', 'Felt'], homeKey: 'Home button opens', homeOn: 'Break Home', homeOff: 'Samsung Home', homeTip: 'Home opens Break Home. Press Home twice for Samsung Home.', homeTipOff: 'Home opens the Samsung home screen.', layout: 'Layout', popTr: 'Popup transparency', popSolid: 'Off', srcs: 'Sources', loadN: 'Loading the news…', pushLast: 'Last push check', pushGot: 'Last pushed update', pushNone: 'None yet', liveTv: 'Live TV', tvPlus: 'Samsung TV Plus', srcOn: 'Connected', srcOff: 'No signal', srcFail: 'Could not switch to {a}.', hintSrc: 'OK switches. Press Home to come back to Break Home.', audioLook: 'Audio menu', lookSide: 'Side panel', lookPop: 'Popup', ldStory: 'Loading the full story…', noFull: 'The full text could not be loaded. This is the summary.', noText: 'This source shares the headline only.', hintNews: '▲ ▼ scroll · OK or Back closes', rotate: 'Change background every', rotv: ['Off', '1 minute', '5 minutes', '15 minutes', '30 minutes', '1 hour'], wxTitle: 'Weather', feels: 'Feels like', humidity: 'Humidity', wind: 'Wind', rainc: 'Rain chance', kmh: 'km/h', hintWx: '◀ ▶ hours · ▲ ▼ scroll · OK or Back closes', tenDay: '{n}-day forecast', details: 'Details', uv: 'UV index', uvs: ['Low', 'Moderate', 'High', 'Very high', 'Extreme'], sunrise: 'Sunrise', sunset: 'Sunset', gusts: 'Gusts {n} km/h', dew: 'Dew point {n}°', vis: 'Visibility', km: 'km', visG: 'Clear view', visM: 'Hazy', visB: 'Poor', press: 'Pressure', hpa: 'hPa', rainT: 'Rain today', mm: 'mm', dirs: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'], hilo: 'High {h}° · Low {l}°', sayRain: 'Rain likely around {t}.', sayDrop: 'Dropping to {n}° around {t}.', sayRise: 'Rising to {n}° around {t}.', feelCold: 'Colder than it is', feelHot: 'Warmer than it is', feelSame: 'Close to the actual', hourly: 'Next 24 hours', nowW: 'Now', feelsS: 'Feels like {n}°', windS: 'Wind {n} km/h', rainS: 'Rain {n}%',
      hint: 'OK changes a setting. Back closes.',
      noWx: 'Weather is not available. Check the internet connection.', asOf: 'Updated {t}', fail: '{a} did not open. Check it is installed, then link it in Settings.', fail2: '{a} did not open.', noList: 'The TV did not share its list of apps.', prev: 'This works on the TV only.',
      prayAlert: 'Prayer alert', palv: ['Popup only', 'Athan + popup', 'Athan only'], athanSound: 'Athan sound', athanVoice: 'Athan voice', hintVoice: 'OK plays and selects · Back returns', silence: 'Silence', tiles: 'Apps on the home screen', onBar: 'On the bar', addIt: 'Add', addApps: 'Add apps', barFull: 'The bar holds {n} apps. Remove one first.', hintTiles: 'OK adds or removes · ◀ ▶ reorder · Back returns', news: 'News ticker', newsBg: 'News strip color', newsBgs: ['Red', 'Black', 'Transparent'], newsTopics: 'News topics', hintTopics: 'OK turns a topic on or off. Back returns.',
      wx: { clear: 'Clear', partly: 'Partly cloudy', cloud: 'Cloudy', fog: 'Fog', rain: 'Rain', snow: 'Snow', storm: 'Thunderstorm' } },
    ar: { p: ['الفجر', 'الشروق', 'الظهر', 'العصر', 'المغرب', 'العشاء'], days: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
      months: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
      hm: ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'], ah: 'هـ', am: 'ص', pm: 'م',
      next: 'المتبقي على {p}', isNow: 'حان الآن وقت', iftar: 'الإفطار', motion: 'الحركة', mlv: ['متوقف', 'خفيف', 'كامل'], bg: 'الخلفية', hintBg: 'تنقّل للأعلى والأسفل للمعاينة. OK للحفظ، والرجوع للإلغاء.', noMine: 'أضف صورتك باسم photos/mine.jpg ثم أعد التثبيت.', h: 'س', m: 'د', cal: 'مواقيت الصلاة', today: 'اليوم',
      settings: 'الإعدادات', music: 'الصوت', all: 'كل التطبيقات', count: '{n} تطبيقًا', loading: 'جارٍ تحميل التطبيقات…', exit: 'واجهة سامسونج', lang: 'اللغة', city: 'المدينة', clock: 'الساعة', c12: '12 ساعة', c24: '24 ساعة', secs: 'حجم الثواني', secBigL: 'كبيرة', secSmall: 'صغيرة', awake: 'إبقاء الشاشة مضاءة', on: 'مفعّل', off: 'متوقف', leave: 'الخروج إلى واجهة سامسونج', updates: 'التحديثات', updAuto: 'التحديث التلقائي', updModes: ['كل ليلة', 'كل ساعة', 'متوقف'], updNow: 'تحقق الآن', updLast: 'آخر تحقق:', never: 'لم يتم بعد', todayW: 'اليوم', yesterdayW: 'أمس', updBusy: 'جارٍ التحقق…', updLoad: 'جارٍ التنزيل…', updVer: 'الإصدار', pushOn: 'السماح بإرسال التحديثات إلى هذا التلفزيون', pushEvery: 'البحث عن التحديثات المرسلة', mins: 'كل {n} دقائق', mins15: 'كل {n} دقيقة', updWait: 'جاهز، ويبدأ عندما لا يستخدمه أحد', newTitle: 'تم تحديث Break Home', newMenu: 'ما الجديد', newOK: 'حسنًا', updNone: 'لديك أحدث إصدار ({v}).', updSoon: 'تم تنزيل التحديث، وسيبدأ عند توقف الصوت.', updHand: 'الإصدار {v} يحتاج إلى تثبيت يدوي: {p}', updOff: 'تعذر الوصول إلى خادم التحديث. تحقق من الاتصال بالإنترنت.', updErr: 'تعذر تنزيل التحديث بشكل صحيح. لم يتغير شيء.', updDone: 'تم التحديث إلى الإصدار {v}.', updBad: 'لم يعمل الإصدار {v} كما يجب، فبقي الإصدار السابق.', hintUpd: 'تُثبَّت التحديثات تلقائيًا عندما لا يكون أحد يستخدم Break Home · الرجوع للعودة', hintUpdOff: 'التحديث التلقائي متوقف. اختر «تحقق الآن» للتحديث · الرجوع للعودة', exitQ: 'الخروج من Break Home؟', stay: 'البقاء', exitYes: 'خروج', auto: 'تلقائي', close: 'إغلاق', keySnd: 'صوت الأزرار', keySnds: ['متوقف', 'الأصلي', 'أهدى', 'أهدى وأغمق', 'خشب', 'قطرة', 'لبّاد'], homeKey: 'زر Home يفتح', homeOn: 'Break Home', homeOff: 'واجهة سامسونج', homeTip: 'زر Home يفتح Break Home. اضغطه مرتين لواجهة سامسونج.', homeTipOff: 'زر Home يفتح واجهة سامسونج.', layout: 'التصميم', popTr: 'شفافية النوافذ', popSolid: 'بدون', srcs: 'المصادر', loadN: 'جارٍ تحميل الأخبار…', pushLast: 'آخر بحث عن تحديث مرسل', pushGot: 'آخر تحديث مرسل', pushNone: 'لا يوجد بعد', liveTv: 'البث التلفزيوني', tvPlus: 'Samsung TV Plus', srcOn: 'متصل', srcOff: 'لا توجد إشارة', srcFail: 'تعذّر التبديل إلى {a}.', hintSrc: 'OK للتبديل. اضغط زر Home للعودة إلى Break Home.', audioLook: 'قائمة الصوت', lookSide: 'على الجنب', lookPop: 'نافذة في المنتصف', ldStory: 'جارٍ تحميل الخبر كاملاً…', noFull: 'تعذّر تحميل النص الكامل، وهذا ملخص الخبر.', noText: 'هذا المصدر يوفّر العنوان فقط.', hintNews: '▲ ▼ للتمرير · OK أو الرجوع للإغلاق', rotate: 'تبديل الخلفية تلقائيًا', rotv: ['متوقف', 'كل دقيقة', 'كل 5 دقائق', 'كل ربع ساعة', 'كل نصف ساعة', 'كل ساعة'], wxTitle: 'الطقس', feels: 'الإحساس الفعلي', humidity: 'الرطوبة', wind: 'الرياح', rainc: 'احتمال المطر', kmh: 'كم/س', hintWx: '◀ ▶ الساعات · ▲ ▼ للتمرير · زر OK أو الرجوع يغلق', tenDay: 'توقعات {n} أيام', details: 'التفاصيل', uv: 'مؤشر الأشعة فوق البنفسجية', uvs: ['منخفض', 'متوسط', 'مرتفع', 'مرتفع جدًا', 'شديد'], sunrise: 'الشروق', sunset: 'الغروب', gusts: 'هبّات {n} كم/س', dew: 'نقطة الندى {n}°', vis: 'مدى الرؤية', km: 'كم', visG: 'رؤية واضحة', visM: 'ضبابية', visB: 'ضعيفة', press: 'الضغط الجوي', hpa: 'هكتوباسكال', rainT: 'مطر اليوم', mm: 'مم', dirs: ['شمالية', 'شمالية شرقية', 'شرقية', 'جنوبية شرقية', 'جنوبية', 'جنوبية غربية', 'غربية', 'شمالية غربية'], hilo: 'العظمى {h}° · الصغرى {l}°', sayRain: 'مطر متوقع قرابة {t}.', sayDrop: 'تنخفض إلى {n}° قرابة {t}.', sayRise: 'ترتفع إلى {n}° قرابة {t}.', feelCold: 'أبرد من الفعلية', feelHot: 'أدفأ من الفعلية', feelSame: 'قريبة من الفعلية', hourly: 'الـ 24 ساعة القادمة', nowW: 'الآن', feelsS: 'المحسوسة {n}°', windS: 'الرياح {n} كم/س', rainS: 'المطر {n}%',
      hint: 'زر OK يغيّر الإعداد، وزر الرجوع يغلق القائمة.',
      noWx: 'الطقس غير متاح. تحقق من الاتصال بالإنترنت.', asOf: 'آخر تحديث {t}', fail: 'لم يُفتح {a}. تأكد من تثبيته ثم اربطه من الإعدادات.', fail2: 'لم يُفتح {a}.', noList: 'لم يعرض التلفاز قائمة التطبيقات.', prev: 'تعمل هذه الميزة على التلفاز فقط.',
      prayAlert: 'تنبيه الصلاة', palv: ['إشعار فقط', 'أذان وإشعار', 'أذان فقط'], athanSound: 'صوت الأذان', athanVoice: 'المؤذّن', hintVoice: 'OK للتشغيل والاختيار · الرجوع للعودة', silence: 'إسكات', tiles: 'تطبيقات الشاشة الرئيسية', onBar: 'على الشريط', addIt: 'إضافة', addApps: 'أضف تطبيقات', barFull: 'الشريط يتسع لـ {n} تطبيقًا. أزل واحدًا أولًا.', hintTiles: 'OK للإضافة أو الإزالة · ◀ ▶ لتغيير الترتيب · الرجوع للعودة', news: 'شريط الأخبار', newsBg: 'لون شريط الأخبار', newsBgs: ['أحمر', 'أسود', 'شفاف'], newsTopics: 'مواضيع الأخبار', hintTopics: 'OK لتفعيل موضوع أو إيقافه. الرجوع للعودة.',
      wx: { clear: 'صافٍ', partly: 'غائم جزئيًا', cloud: 'غائم', fog: 'ضباب', rain: 'مطر', snow: 'ثلج', storm: 'عواصف رعدية' } } };
  T.ar.sd = T.ar.days;

  function el(id) { return document.getElementById(id); }
  function fit() { var d = document.documentElement; document.body.style.transform = 'scale(' + (d.clientWidth / 1920) + ',' + (d.clientHeight / 1080) + ')'; }
  window.addEventListener('resize', fit); fit();
  function read(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* settings just won't persist */ } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fill(s, o) { return s.replace(/\{(\w)\}/g, function (_, k) { return o[k]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function appByKey(k) { for (var i = 0; i < APPS.length; i++) if (APPS[i].key === k) return APPS[i]; return null; }
  /* The tiles are the user's own choice of installed apps: S.tiles = [{ id, name, k: key in APPS if known, off: not on this TV now }] */
  var MAXTILES = 10;
  function hue(s) { var h = 0; norm(s).split('').forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) % 360; }); return h; }
  function tileApp(r) { var k = r.k && appByKey(r.k), h; if (k) return { key: k.key, name: k.name, ar: k.ar, color: k.color, lit: k.lit, store: k.store, id: r.id, rec: r }; h = hue(r.name); return { key: r.id, name: r.name, color: 'hsl(' + h + ',45%,30%)', lit: 'hsl(' + h + ',70%,62%)', id: r.id, rec: r }; }
  function shownApps() { var l = (S.tiles || []).filter(function (r) { return !r.off; }).map(tileApp); return l.length || !S.tiles ? l : [{ key: '+', name: t().addApps, add: true, color: 'rgba(3,7,20,.62)', lit: '#7f93c8' }]; }
  var S = read('settings', {}); S.lang = S.lang || 'en'; S.city = CITIES[S.city] ? S.city : 0; S.links = S.links || {}; S.bg = S.bg || 'auto';
  if (typeof S.motion !== 'number') S.motion = S.calm ? 0 : 2;              /* 0 off · 1 subtle · 2 full; carry over old on/off */
  if (!S.tiles && S.order) {                                               /* tiles from before 2.7: keep what was shown, in the same order */
    S.tiles = S.order.concat(APPS.map(function (a) { return a.key; })).filter(function (k, i, l) { return appByKey(k) && l.indexOf(k) === i && !(S.hidden || {})[k]; }).map(function (k) { var a = appByKey(k), l = S.links[k]; return { k: k, name: a.name, id: l ? l.id : '' }; });
  }
  delete S.order; delete S.hidden; delete S.links;
  if (typeof S.athan !== 'number') S.athan = 1;                            /* 0 popup · 1 athan+popup · 2 athan only */
  S.athanMute = !!S.athanMute;
  if (typeof S.athanVoice !== 'number') S.athanVoice = 0;
  S.audioSide = S.audioSide !== false;   /* audio menu: side panel (true) or centred popup */
  S.keySnd = S.keySnd === false ? 0 : [0, 1, 2, 3, 4, 5, 6].indexOf(S.keySnd) >= 0 ? S.keySnd : 2;   /* button sound: 0 off, otherwise KC[n - 1] */
  S.homeKey = S.homeKey !== false;       /* the Home button opens Break Home */
  /* layouts: where everything sits, its colours and how a selection looks. [key, English, Arabic]; css/style.css has one block for each */
  var LAYS = [['color', 'Classic, coloured', 'كلاسيكي ملوّن'], ['white', 'Classic, white', 'كلاسيكي أبيض'], ['arch', 'Arch', 'القوس'], ['window', 'Window', 'النافذة'], ['skyline', 'Skyline', 'الأفق'], ['widgets', 'Widgets', 'بطاقات زجاجية']];
  function layIdx() { for (var i = 0; i < LAYS.length; i++) if (LAYS[i][0] === S.layout) return i; return 0; }
  if (!LAYS.some(function (l) { return l[0] === S.layout; })) S.layout = S.tint === false ? 'white' : 'color';
  S.bgs = S.bgs || {};                    /* the background chosen for each newer layout; none = the layout's own picture */
  var POPTR = [0, 30, 50, 70, 90]; if (POPTR.indexOf(S.popTr) < 0) S.popTr = 30;     /* how see-through the popups are, in per cent; one CSS block each */
  function gold() { return layIdx() > 1; }
  function wid() { return S.layout === 'widgets'; }
  function newsCard() { return S.layout === 'skyline' || wid(); }
  function getBg() { return gold() ? S.bgs[S.layout] || 'own' : S.bg; }
  function setBg(k) { if (gold()) S.bgs[S.layout] = k; else S.bg = k; }
  function bgList() { return gold() ? [['own', 'The layout’s own picture', 'صورة التصميم']].concat(BGS) : BGS; }
  function bgEntry() { var k = getBg(); return bgList().filter(function (b) { return b[0] === k; })[0] || bgList()[0]; }
  S.tint = S.layout !== 'white';          /* coloured home screen, or white only */
  S.secBig = S.secBig !== false;   /* big seconds by default */
  if ([0, 1, 2].indexOf(S.newsBg) < 0) S.newsBg = 0;                       /* news strip: 0 red · 1 black · 2 transparent */
  S.news = S.news == null ? true : !!S.news;
  S.newsTopics = S.newsTopics && S.newsTopics.length ? S.newsTopics : ['top', 'saudi'];
  /* backgrounds: [key, English, Arabic, credit] */
  var BGS = [['auto', 'Riyadh through the day', 'الرياض على مدار اليوم'], ['dunes', 'Dunes & Riyadh skyline', 'الكثبان وأفق الرياض'], ['kingdom-night', 'Kingdom Centre at night', 'برج المملكة ليلاً'], ['kafd-plaza', 'KAFD plaza', 'ساحة كافد'], ['najdi', 'Najdi pattern', 'نقش نجدي'], ['skyline', 'Riyadh skyline at dusk', 'أفق الرياض عند الغسق', 'B.alotaby, CC BY-SA 4.0'], ['sunset', 'Kingdom Tower sunset', 'غروب برج المملكة', 'B.alotaby, CC BY-SA 4.0'], ['turaif', 'At-Turaif, Diriyah', 'حي الطريف، الدرعية', 'Unnaugan, CC BY-SA 4.0'], ['desert', 'Illustrated desert', 'صحراء مرسومة'], ['mine', 'My photo', 'صورتي']];
  function bgName(k) { return BGS.filter(function (b) { return b[0] === k; })[0]; }
  if (!bgName(S.bg)) S.bg = 'auto';
  /* change the background by itself every S.rotate minutes */
  var ROT = [0, 1, 5, 15, 30, 60], rotBg = null, rotOn = 0, rotTimer; if (ROT.indexOf(S.rotate) < 0) S.rotate = 0;
  var ROTPICS = ['dunes', 'kingdom-night', 'kafd-plaza', 'najdi', 'skyline', 'sunset', 'turaif'];
  function effBg() { var b = getBg(); return b === 'own' ? wid() ? 'dunes' : 'lay-' + S.layout : S.rotate && rotBg && mode !== 'bg' ? rotBg : b; }
  function setupRotate() { if (S.rotate === rotOn) return; rotOn = S.rotate; clearInterval(rotTimer); rotBg = S.rotate ? (ROTPICS.indexOf(S.bg) >= 0 ? S.bg : ROTPICS[0]) : null; if (S.rotate) rotTimer = setInterval(function () { if (document.hidden) return; rotBg = ROTPICS[(ROTPICS.indexOf(rotBg) + 1) % ROTPICS.length]; draw(); }, S.rotate * 60000); }
  var wx = read('weather', null), installed = null;
  function t() { return T[S.lang]; }
  function now() { return window.PREVIEW_NOW ? window.PREVIEW_NOW() : Date.now(); }
  function ksa(ms) { return new Date(ms + TZ * 3600000); }
  function hhmm(min) { min = ((min % 1440) + 1440) % 1440; var h = Math.floor(min / 60), m = pad(min % 60); return S.h24 ? pad(h) + ':' + m : (h % 12 || 12) + ':' + m; }
  function clockText(ms) { var d = ksa(ms), m = d.getUTCHours() * 60 + d.getUTCMinutes(); return hhmm(m) + (S.h24 ? '' : ' ' + (m < 720 ? t().am : t().pm)); }

  function hijri(day) {
    try {
      var o = {}, f = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { timeZone: 'UTC', day: 'numeric', month: 'numeric', year: 'numeric' }), at = new Date(day * DAY), n3;
      if (f.formatToParts) f.formatToParts(at).forEach(function (x) { o[x.type] = parseInt(x.value, 10); });
      else { n3 = f.format(at).match(/\d+/g); o = { month: +n3[0], day: +n3[1], year: +n3[2] }; }      /* TVs before 2019: the same date, read from its text (month/day/year) */
      if (o.year > 1400 && o.year < 1600) return { d: o.day, m: o.month, y: o.year };
    } catch (e) { /* use the arithmetic calendar below */ }
    /* TVs before 2019 have no Umm al-Qura calendar: month lengths 1446-1481, three hex digits a year, one bit a month (1 = 30 days) */
    var U = '764baa5b52b6a56e4db25b52b6a5ad2ae92f49764b6a56acad655d49da4dd16d955aa5b52da95b4ad5956ca6e4aea4f52b6956aaab54', y = 0, k = day - 19911, w, q;
    if (k >= 0) for (; y < U.length / 3; y++) { w = parseInt(U.substr(y * 3, 3), 16); for (q = 0; q < 12; q++) { var len = 29 + (w >> (11 - q) & 1); if (k < len) return { d: k + 1, m: q + 1, y: 1446 + y }; k -= len; } }
    var l = day + 2440588 - 1948440 + 10632, n = Math.floor((l - 1) / 10631); l = l - 10631 * n + 354;
    var j = Math.floor((10985 - l) / 5316) * Math.floor(50 * l / 17719) + Math.floor(l / 5670) * Math.floor(43 * l / 15238);
    l = l - Math.floor((30 - j) / 15) * Math.floor(17719 * j / 50) - Math.floor(j / 16) * Math.floor(15238 * j / 43) + 29;
    var m = Math.floor(24 * l / 709); return { d: l - Math.floor(709 * m / 24), m: m, y: 30 * n + j - 30 };
  }
  function prayers(day) { var c = CITIES[S.city]; return Prayer.times(day, c[2], c[3], TZ, hijri(day).m === 9); }

  /* ---- icons (simple shapes drawn here, no brand logos) ---- */
  function svg(b) { return '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">' + b + '</svg>'; }
  var CLOUD = '<path class="wc" d="M14 34h20a8 8 0 0 0 1-16 11 11 0 0 0-21-1 8.5 8.5 0 0 0 0 17z"/>';
  var IC = { clear: '<circle class="ws wsf" cx="24" cy="24" r="9"/><path class="ws" d="M24 5v4M24 39v4M5 24h4M39 24h4M10.5 10.5l3 3M34.5 34.5l3 3M10.5 37.5l3-3M34.5 13.5l3-3"/>', moon: '<path class="wm" d="M38 29A16 16 0 1 1 20 9a13 13 0 0 0 18 20z"/>', partly: '<path class="ws" d="M14 14a8 8 0 0 1 14-3M8 8l2 2M20 3v3"/>' + CLOUD,
    cloud: CLOUD, fog: '<path class="wg" d="M8 16h32M12 24h28M8 32h26"/>', rain: CLOUD + '<path class="wr" d="M16 40l-1 4M25 40l-1 4M34 40l-1 4"/>', snow: CLOUD + '<path class="wn" d="M16 42h.1M25 42h.1M34 42h.1"/>', storm: CLOUD + '<path class="wb" d="M25 30l-4 7h6l-3 7"/>',
    grid: '<rect x="7" y="7" width="13" height="13" rx="3"/><rect x="28" y="7" width="13" height="13" rx="3"/><rect x="7" y="28" width="13" height="13" rx="3"/><rect x="28" y="28" width="13" height="13" rx="3"/>',
    gear: '<path d="M8 14h20M36 14h4M8 34h4M20 34h20"/><circle cx="32" cy="14" r="4"/><circle cx="16" cy="34" r="4"/>', music: '<path d="M18 34a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM18 34V12l20-4v18M38 30a4 4 0 1 1-8 0 4 4 0 0 1 8 0z"/>', src: '<path d="M12 12h24l-3 14h-18zM19 26v7h10v-7M24 33v9"/>', exit: '<rect x="6" y="10" width="36" height="24" rx="3"/><path d="M16 42h16"/>' };
  function kind(c) { return c === 0 ? 'clear' : c < 3 ? 'partly' : c === 3 ? 'cloud' : c < 50 ? 'fog' : c >= 95 ? 'storm' : (c >= 71 && c <= 77) || c === 85 || c === 86 ? 'snow' : 'rain'; }

  /* ---- drawing ---- */
  var stamp = 0; Sky.ready(function () { stamp++; if (ready) draw(); });
  var ready = false, shownKey = '';
  var ring = null;                        /* the next prayer, for the ring in Widgets */
  function drawTime() {
    var L = t(), rtl = S.lang === 'ar', n = now(), d = ksa(n), day = Math.floor((n + TZ * 3600000) / DAY), real = d.getUTCHours() * 60 + d.getUTCMinutes(), min = real, h = hijri(day), c = CITIES[S.city];
    var P = prayers(day), i, nx = -1, cur = -1;
    for (i = 0; i < 6; i++) { if (i !== 1 && P[i] === min) cur = i; if (nx < 0 && i !== 1 && P[i] > min) nx = i; }
    var left = nx < 0 ? prayers(day + 1)[0] + 1440 - min : P[nx] - min, who = nx < 0 ? 0 : nx, on = cur >= 0 ? cur : who;
    if (cur >= 0) { var pk = day + ':' + cur; if (!alerted[pk]) { alerted[pk] = 1; if (!firstPrayDraw) prayerAlert(cur); } }
    firstPrayDraw = false;
    var k = wx && wx.city === S.city && n - wx.at < DAY ? kind(wx.code) : 'clear', night = min < P[1] || min >= P[4], key = [day, min, S.lang, S.city, S.h24, k, S.motion, effBg(), S.layout, stamp].join();
    if (key !== shownKey) {
      shownKey = key;
      el('hm').textContent = hhmm(min); el('ap').textContent = S.h24 ? '' : (min < 720 ? L.am : L.pm);
      el('date').innerHTML = '<span>' + L.days[d.getUTCDay()] + (rtl ? '، ' : ', ') + d.getUTCDate() + ' ' + L.months[d.getUTCMonth()] + '</span><i>  ·  </i><span>' + h.d + ' ' + L.hm[h.m - 1] + ' ' + h.y + ' ' + L.ah + '</span>';
      var name = h.m === 9 && on === 4 ? L.iftar : L.p[on];
      ring = { name: name, now: cur >= 0, left: left };
      el('who').textContent = cur >= 0 ? L.isNow : fill(L.next, { p: name });
      el('left').textContent = cur >= 0 ? name : ((left >= 60 ? Math.floor(left / 60) + ' ' + L.h + ' ' : '') + (left % 60 || left < 60 ? left % 60 + ' ' + L.m : '')).trim();
      var sc = Sky.scene({ bg: effBg(), day: day, min: min, P: P, lat: c[2], lng: c[3], rtl: rtl, sky: k, own: gold(), clean: wid() }); if (gold()) Sky.moonOn(el('moon'), day, min);  var cr = bgName(sc.bg); el('credit').textContent = cr && cr[3] ? 'Photo: ' + cr[3] + ', cropped and toned' : '';
      lastNight = night; lastDay = day;
      el('calTitle').innerHTML = esc(L.cal) + (gold() ? svg(MOSQUE) : ''); var T2 = nx < 0 && cur < 0 ? prayers(day + 1) : P;
      el('list').innerHTML = T2.map(function (m, i) { return '<div class="pr p' + i + (i === on ? ' on' : T2 === P && m < min ? ' past' : '') + '"><span>' + L.p[i] + '</span><b>' + hhmm(m) + (S.h24 ? '' : '<small>' + (m < 720 ? L.am : L.pm) + '</small>') + '</b></div>'; }).join('');
      el('sun').style.transform = 'translate(' + sc.sun.x + 'px,' + sc.sun.y + 'px)'; el('sun').style.opacity = sc.bg === 'desert' ? sc.sun.show : 0;
      var isPhoto = sc.bg && sc.bg !== 'desert';
      document.body.className = (night ? 'dark ' : '') + (k === 'clear' || k === 'partly' && night ? '' : 'cloudy ') + (k === 'rain' || k === 'storm' ? 'rainy ' : '') + (S.motion === 0 ? 'calm ' : '') + (isPhoto ? 'photo' : '') + (isPhoto && S.motion > 0 ? ' mphoto' : '');
      if (isPhoto && S.motion > 0) Sky.motion({ bg: sc.bg, level: S.motion }); else Sky.motionOff();
    }
    return { night: night, day: day };
  }
  /* temperature colours after Apple's Weather app: blue - cyan - green - yellow - orange - red (stops chosen by eye) */
  var TEMPS = [[-10, 138, 125, 255], [0, 74, 163, 255], [8, 69, 208, 245], [15, 95, 224, 176], [20, 181, 224, 90], [25, 255, 216, 61], [30, 255, 171, 46], [36, 255, 122, 58], [42, 255, 75, 75]];
  function tempRGB(v) { var i = 0; v = Math.max(TEMPS[0][0], Math.min(42, v)); while (i < TEMPS.length - 2 && v > TEMPS[i + 1][0]) i++; var a = TEMPS[i], b = TEMPS[i + 1], q = (v - a[0]) / (b[0] - a[0]); return 'rgb(' + [1, 2, 3].map(function (n) { return Math.round(a[n] + (b[n] - a[n]) * q); }) + ')'; }
  function deg(v, tag) { return '<' + tag + ' class="tc" style="--tc:' + tempRGB(v) + '">' + Math.round(v) + '°</' + tag + '>'; }
  function rangeBar(x, lo, hi, nowT) {
    var w = Math.max(1, hi - lo), stops = [], n; for (n = 0; n <= 4; n++) stops.push(tempRGB(x.lo + (x.hi - x.lo) * n / 4) + ' ' + n * 25 + '%');
    return '<div class="rb" dir="ltr"><i style="left:' + (x.lo - lo) / w * 100 + '%;width:' + Math.max(8, (x.hi - x.lo) / w * 100) + '%;--rb:linear-gradient(90deg,' + stops.join() + ')"></i>' + (nowT == null ? '' : '<b style="left:' + Math.max(0, Math.min(100, (nowT - lo) / w * 100)) + '%"></b>') + '</div>';
  }
  function drawWeather(st) {
    var L = t(), w = wx && wx.city === S.city && now() - wx.at < DAY ? wx : null;
    if (!w) { el('weather').innerHTML = '<p class="none">' + esc(CITIES[S.city][S.lang === 'ar' ? 1 : 0]) + '<br>' + (Net.up ? L.noWx : Net.short()) + '</p>'; return; }
    var k = kind(w.code), h = '<div class="temp">' + svg(IC[k === 'clear' && st.night ? 'moon' : k]) + deg(w.temp, 'b') + '</div><p class="cond">' + esc(CITIES[S.city][S.lang === 'ar' ? 1 : 0]) + (S.lang === 'ar' ? '، ' : ', ') + L.wx[k] + '</p><div class="fc">';
    w.days.filter(function (x) { return x.day >= st.day; }).slice(0, 3).forEach(function (x) {
      h += '<div>' + (x.day === st.day ? L.today : L.sd[new Date(x.day * DAY).getUTCDay()]) + svg(IC[kind(x.code)]) + '<span>' + deg(x.lo, 'i') + ' – ' + deg(x.hi, 'i') + '</span></div>'; });
    el('weather').innerHTML = h + '</div>' + (now() - w.at > 2 * 3600000 ? '<p class="stale">' + fill(L.asOf, { t: clockText(w.at) }) + '</p>' : '');
  }
  /* ---- weather details popup ---- */
  /* ---- weather popup: now · hour by hour · ten days · details. ◀ ▶ walks the hours, ▲ ▼ scrolls ---- */
  var wxH = [], wxAt = 0, wxY = 0, HW = 112, SUNUP = '<path class="ws" d="M8 38h32M14 38a10 10 0 0 1 20 0M24 6v14M18 12l6-6 6 6M7 27l3 2M41 27l-3 2"/>', SUNDN = '<path class="ws" d="M8 38h32M14 38a10 10 0 0 1 20 0M24 6v14M18 14l6 6 6-6M7 27l3 2M41 27l-3 2"/>';
  function hourList(w) {
    var from = Math.floor(now() / 36e5) * 36e5, l = (w.hours || []).filter(function (x) { return x.t >= from; }).slice(0, 25), out = [], d0; if (l.length < 3) return [];
    if (l[0].t === from) l[0] = { t: from, temp: w.temp, feels: w.feels, code: w.code, pop: l[0].pop, wind: w.wind, sun: lastNight ? 0 : 1, now: 1 };
    d0 = Math.floor((from + 3 * 36e5) / DAY);                                  /* sunrise and sunset from the same sums as the prayer times */
    var sun = []; [0, 1].forEach(function (n) { var P = prayers(d0 + n); sun.push({ ev: 'up', m: P[1], t: (d0 + n) * DAY - 3 * 36e5 + P[1] * 6e4 }, { ev: 'dn', m: P[4], t: (d0 + n) * DAY - 3 * 36e5 + P[4] * 6e4 }); });
    l.forEach(function (x, i) { out.push(x); if (l[i + 1]) sun.forEach(function (s) { if (s.t >= x.t && s.t < l[i + 1].t && s.t > now()) { s.temp = (x.temp + l[i + 1].temp) / 2; out.push(s); } }); });
    return out;
  }
  function saying(l, w) {                                                     /* one plain sentence about the next 12 hours */
    var L = t(), n = l.filter(function (x) { return !x.ev; }).slice(0, 13), i, a = n[0], b = n[0]; if (!n.length) return '';
    if (kind(w.code) !== 'rain') for (i = 1; i < n.length; i++) if (n[i].pop >= 50 && /rain|storm/.test(kind(n[i].code))) return fill(L.sayRain, { t: clockText(n[i].t) });
    n.forEach(function (x) { if (x.temp < a.temp) a = x; if (x.temp > b.temp) b = x; });
    if (w.temp - a.temp >= 3 && (b.temp - w.temp < 3 || a.t < b.t)) return fill(L.sayDrop, { n: Math.round(a.temp), t: clockText(a.t) });
    if (b.temp - w.temp >= 3) return fill(L.sayRise, { n: Math.round(b.temp), t: clockText(b.t) }); return '';
  }
  function hoursHTML() {
    if (!wxH.length) return ''; var L = t(), ar = S.lang === 'ar', W = wxH.length * HW, v = wxH.map(function (x) { return x.temp; }), lo = Math.min.apply(0, v), hi = Math.max.apply(0, v), sp = Math.max(4, hi - lo);
    function X(i) { var x = (i + 0.5) * HW; return ar ? W - x : x; }
    function Y(q) { return Math.round(58 - (q - lo) / sp * 46); }
    var p = 'M' + X(0) + ' ' + Y(v[0]), i, m, st = ''; for (i = 1; i < v.length; i++) { m = (X(i - 1) + X(i)) / 2; p += 'C' + m + ' ' + Y(v[i - 1]) + ' ' + m + ' ' + Y(v[i]) + ' ' + X(i) + ' ' + Y(v[i]); }
    for (i = 0; i < v.length; i++) { m = ar ? v.length - 1 - i : i; st += '<stop offset="' + (X(m) / W).toFixed(4) + '" stop-color="' + (S.tint ? tempRGB(v[m]) : '#fff') + '"/>'; }
    return '<p class="wxhd"><b>' + esc(L.hourly) + '</b><span id="wxSay"></span></p><div id="wxView"><div id="wxStrip" style="width:' + W + 'px">' +
      '<svg class="cv" viewBox="0 0 ' + W + ' 70" style="width:' + W + 'px"><defs><linearGradient id="wxg" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="' + W + '" y2="0">' + st + '</linearGradient></defs><path d="' + p + '" fill="none" stroke="url(#wxg)" stroke-width="6" stroke-linecap="round"/></svg>' +
      wxH.map(function (x, n) {
        if (x.ev) return '<div class="hr ev"><b>' + hhmm(x.m) + '</b>' + svg(x.ev === 'up' ? SUNUP : SUNDN) + '<em></em><span>' + esc(x.ev === 'up' ? L.sunrise : L.sunset) + '</span></div>';
        var d = ksa(x.t), h = d.getUTCHours(), k = kind(x.code), nd = h === 0 && n, lab = x.now ? L.nowW : S.h24 ? pad(h) + ':00' : (h % 12 || 12) + ' ' + (h < 12 ? L.am : L.pm);
        return '<div class="hr' + (nd ? ' nd' : '') + '"><i style="top:' + (Y(x.temp) + 1) + 'px;background:' + (S.tint ? tempRGB(x.temp) : '#fff') + '"></i>' + deg(x.temp, 'b') + svg(IC[k === 'clear' && !x.sun ? 'moon' : k]) + '<em>' + (x.pop >= 10 ? x.pop + '%' : '') + '</em><span>' + esc(nd ? L.sd[d.getUTCDay()] : lab) + '</span></div>';
      }).join('') + '</div></div>';
  }
  function daysHTML(w) {
    var L = t(), ds = (w.more ? w.more.days : w.days).filter(function (x) { return x.day >= lastDay; }).slice(0, 10), lo = Math.min.apply(0, ds.map(function (x) { return x.lo; })), hi = Math.max.apply(0, ds.map(function (x) { return x.hi; }));
    return '<div class="wxcol"><p class="wxhd"><b>' + esc(fill(L.tenDay, { n: ds.length })) + '</b></p><div class="wxdays">' + ds.map(function (x) {
      return '<div><span class="d">' + esc(x.day === lastDay ? L.today : L.sd[new Date(x.day * DAY).getUTCDay()]) + '</span>' + svg(IC[kind(x.code)]) + '<em>' + (x.pop >= 10 ? x.pop + '%' : '') + '</em>' + deg(x.lo, 'small') + rangeBar(x, lo, hi, x.day === lastDay ? w.temp : null) + deg(x.hi, 'b') + '</div>';
    }).join('') + '</div></div>';
  }
  function tilesHTML(w) {
    var L = t(), m = w.more || {}, P = prayers(lastDay), d = ksa(now()), min = d.getUTCHours() * 60 + d.getUTCMinutes(), l = [];
    function add(n, v, s) { l.push('<div><span>' + esc(n) + '</span><b>' + esc(v) + '</b><p>' + esc(s || '') + '</p></div>'); }
    function ct(x) { return hhmm(x) + (S.h24 ? '' : ' ' + (x < 720 ? L.am : L.pm)); }
    if (w.feels != null) add(L.feels, Math.round(w.feels) + '°', w.feels - w.temp <= -2 ? L.feelCold : w.feels - w.temp >= 2 ? L.feelHot : L.feelSame);
    if (m.uv != null) add(L.uv, String(Math.round(m.uv)), L.uvs[m.uv < 2.5 ? 0 : m.uv < 5.5 ? 1 : m.uv < 7.5 ? 2 : m.uv < 10.5 ? 3 : 4]);
    if (w.wind != null) add(L.wind, Math.round(w.wind) + ' ' + L.kmh, [m.dir != null ? L.dirs[Math.round(m.dir / 45) % 8] : '', m.gust != null ? fill(L.gusts, { n: Math.round(m.gust) }) : ''].filter(Boolean).join(' · '));
    if (w.rh != null) add(L.humidity, w.rh + '%', m.dew != null ? fill(L.dew, { n: Math.round(m.dew) }) : '');
    if (min >= P[1] && min < P[4]) add(L.sunset, ct(P[4]), L.sunrise + ' ' + ct(P[1])); else { var Q = min < P[1] ? P : prayers(lastDay + 1); add(L.sunrise, ct(Q[1]), L.sunset + ' ' + ct(Q[4])); }
    if (m.mm != null) add(L.rainT, (Math.round(m.mm * 10) / 10) + ' ' + L.mm, w.days[0] && w.days[0].pop != null ? L.rainc + ' ' + w.days[0].pop + '%' : ''); else if (w.days[0] && w.days[0].pop != null) add(L.rainc, w.days[0].pop + '%');
    if (m.vis != null) { var km = m.vis / 1000; add(L.vis, (km < 10 ? Math.round(km * 10) / 10 : Math.round(km)) + ' ' + L.km, km >= 10 ? L.visG : km >= 4 ? L.visM : L.visB); }
    if (m.press != null) add(L.press, String(Math.round(m.press)), L.hpa);
    return '<div class="wxcol"><p class="wxhd"><b>' + esc(L.details) + '</b></p><div class="wxtiles">' + l.join('') + '</div></div>';
  }
  function openWx() {
    var L = t(), w = wx && wx.city === S.city && now() - wx.at < DAY ? wx : null; if (!w) return toast(Net.up ? L.noWx : Net.msg('weather'));
    var k = kind(w.code), dd = (w.more ? w.more.days : w.days).filter(function (x) { return x.day === lastDay; })[0]; wxH = hourList(w); var say = saying(wxH, w);
    el('wxTitle').textContent = CITIES[S.city][S.lang === 'ar' ? 1 : 0] + ' · ' + L.wxTitle;
    el('wxIn').innerHTML = '<div class="wxnow">' + svg(IC[k === 'clear' && lastNight ? 'moon' : k]) + deg(w.temp, 'b') + '<div><p class="c1">' + esc(L.wx[k]) + (dd ? ' · ' + esc(fill(L.hilo, { h: Math.round(dd.hi), l: Math.round(dd.lo) })) : '') + '</p>' + (say ? '<p class="c2">' + esc(say) + '</p>' : '') + '</div></div>' +
      hoursHTML() + '<div class="wxcols">' + daysHTML(w) + tilesHTML(w) + '</div>';
    el('wxHint').textContent = fill(L.asOf, { t: clockText(w.at) }) + ' · ' + L.hintWx; el('wxClose').textContent = L.close;
    mode = 'wx'; el('wxp').className = 'open'; pz(); wxAt = 0; wxY = 0; markHour(); wxScroll(0);
  }
  function wxScroll(d) { wxY = keepInView(el('wxBody'), el('wxIn'), null, wxY + d * 260); }
  function markHour() {
    if (!wxH.length) return; var L = t(), c = el('wxStrip').getElementsByClassName('hr'), i, x = wxH[wxAt], vw = el('wxView').clientWidth; for (i = 0; i < c.length; i++) c[i].classList.toggle('f', i === wxAt);
    var off = Math.max(0, Math.min(wxH.length * HW - vw, (wxAt + 0.5) * HW - vw / 2)); el('wxStrip').style.transform = 'translate3d(' + (S.lang === 'ar' ? off : -off) + 'px,0,0)';
    el('wxSay').textContent = x.ev ? (x.ev === 'up' ? L.sunrise : L.sunset) + ' · ' + clockText(x.t) : [x.now ? L.nowW : clockText(x.t), L.wx[kind(x.code)]].concat(x.feels != null ? fill(L.feelsS, { n: Math.round(x.feels) }) : [], x.pop != null ? fill(L.rainS, { n: x.pop }) : [], x.wind != null ? fill(L.windS, { n: Math.round(x.wind) }) : []).join(' · ');
  }
  function moveHour(d) { if (wxY) wxScroll(-99); var n = wxAt + d; if (n < 0 || n >= wxH.length) return; wxAt = n; markHour(); }
  function closeWx() { mode = null; el('wxp').className = ''; pz(); focus = -1; mark(); }
  function newsOn() { try { return S.news && News.count() > 0; } catch (e) { return false; } }
  var newsY = 0, newsTok = 0;
  function openNews() {
    var it, tok = ++newsTok; try { it = News.current(); } catch (e) {} if (!it) return;
    var L = t(), sec = el('newsSec'), box = el('newsBodyIn');
    sec.textContent = it.section; sec.style.background = it.color; el('newsTitle2').textContent = it.title;
    el('newsMeta').textContent = [it.source, it.when].filter(Boolean).join(' · '); el('newsClose').textContent = L.close; el('newsHint').textContent = L.hintNews;
    function lead(note) { return (it.summary ? '<p class="lead">' + esc(it.summary) + '</p>' : '') + (note ? '<p class="nbnote">' + esc(note) + '</p>' : ''); }
    box.innerHTML = lead(it.link ? L.ldStory : it.summary ? '' : L.noText);
    mode = 'news'; el('newsp').className = 'open'; pz(); newsY = 0; keepInView(el('newsBody'), box, null, 0);
    if (it.link) News.article(function (b) {
      if (tok !== newsTok || mode !== 'news') return;
      if (!b) box.innerHTML = lead(Net.up ? L.noFull : Net.msg('story'));
      else {
        box.innerHTML = b.paras.map(function (p) { return p.h ? '<h3>' + esc(p.t) + '</h3>' : '<p>' + esc(p.t) + '</p>'; }).join('');
        if (b.image) { var im = new Image(); im.onload = function () { if (tok !== newsTok || mode !== 'news') return; box.insertBefore(im, box.firstChild); newsScrollStep(0); }; im.src = b.image; }
      }
      newsScrollStep(0);
    });
  }
  function newsScrollStep(dir) { newsY = keepInView(el('newsBody'), el('newsBodyIn'), null, newsY + dir * 270); }
  function closeNews() { newsTok++; mode = null; el('newsp').className = ''; pz(); mark(); }   /* back to the same story on the strip */
  function appName(a) { return S.lang === 'ar' && a.ar || a.name; }
  var focus = -1, VIS = [], TILES = APPS.length + 5, lastNight = false, lastDay = 0, idle;  /* focus: -1 none · -2 weather · -3 audio chip · -5 cards · 0..n tiles then Audio, All, Settings, Samsung */
  function drawApps() {
    var h = '', L = t(); VIS = shownApps(); TILES = VIS.length + 5;
    VIS.forEach(function (a, i) { h += '<div class="app' + (a.add ? ' add' : '') + '" data-i="' + i + '" style="background:' + a.color + '">' + (a.add ? svg('<path d="M24 10v28M10 24h28"/>') : '<u' + (gold() ? ' style="background:' + a.color + '"' : '') + '>' + esc(appName(a).charAt(0)) + '</u>') + '<b dir="auto">' + esc(appName(a)) + '</b></div>'; });
    var b = VIS.length;
    [[IC.music, L.music], [IC.src, L.srcs], [IC.grid, L.all], [IC.gear, L.settings], [IC.exit, L.exit]].forEach(function (x, i) { h += '<div class="app sys" data-i="' + (b + i) + '">' + svg(x[0]) + '<span class="st">' + x[1] + '</span></div>'; });
    var n = VIS.length + 5, gap = wid() ? (n > 12 ? 18 : 30) : 16, sz = wid() ? Math.min(122, Math.floor((1660 - gap * (n - 1)) / n)) : gold() ? Math.min(112, Math.floor((1690 - 16 * (n - 1)) / n)) : Math.min(176, Math.floor((1744 - 16 * (n - 1)) / n)), box = el('apps').style; box.setProperty('--ts', sz + 'px'); box.top = wid() ? 880 - sz / 2 + 'px' : (gold() ? 992 - (112 - sz) / 2 : 944) - sz + 'px'; el('apps').classList.toggle('tight', sz < 118); el('apps').classList.toggle('tiny', gold() && !wid() && sz < 106); el('apps').classList.toggle('snug', gap === 18);   /* always square, sharing the row; bottoms stay on one line */
    layClass(); el('apps').innerHTML = h; loadIcons(); mark(); if (ready) drawLay();
  }
  function musicOn() { try { return Music.playing(); } catch (e) { return false; } }
  function mark() {
    var none = focus < 0;
    el('weather').classList.toggle('wf', focus === -2);
    el('mChip').classList.toggle('mf', focus === -3);
    try { Music.chipFocus(focus === -3); } catch (e) {}
    try { News.focus(focus === -4); } catch (e) {}
    [].forEach.call(el('apps').children, function (c, i) { c.classList.toggle('f', focus >= 0 && i === focus); c.style.borderColor = c.style.boxShadow = ''; }); markCards();
    var lb = el('label'), g = el('glow');
    clearTimeout(idle); if (focus !== -1 && focus !== -4 && focus !== -3 && focus !== -5) idle = setTimeout(function () { if (!mode) { focus = -1; mark(); } }, 3000);  /* drop focus after 3s idle — but never while on the news strip or audio widget */
    if (focus < 0) { lb.textContent = ''; lb.className = ''; g.style.opacity = 0; return; }
    var on = el('apps').children[focus]; lb.textContent = !gold() && on && on.classList.contains('real') ? appName(VIS[focus]) : ''; lb.className = 'on'; g.style.opacity = '';
    /* position glow + label at the tile's real centre (tiles can shrink to fit, so a fixed pitch drifts) */
    var cx = on ? 88 + on.offsetLeft + on.offsetWidth / 2 : 176; if (gold()) return; lb.style.transform = g.style.transform = 'translateX(' + cx + 'px)'; g.style.background = 'radial-gradient(closest-side,' + (gold() && S.layout !== 'skyline' ? 'rgba(255,178,84,.75)' : VIS[focus] ? VIS[focus].lit : gold() ? '#ffb254' : '#7f93c8') + ',transparent)'; if (on && S.layout === 'skyline') { var li = VIS[focus] ? VIS[focus].lit : '#fcc272'; on.style.borderColor = li; on.style.boxShadow = 'inset 0 -60px 60px -30px ' + li + ',0 0 30px -4px ' + li; } }
  /* pieces only the newer layouts show: the moon, and the arch drawn over a photo that has none */
  var MOSQUE = '<path d="M6 42h36M10 42V30M38 42V30M10 30h28M12 30c0-9 7-10 12-16 5 6 12 7 12 16M24 14V7M20 42v-5a4 4 0 0 1 8 0v5"/>';
  (function () {
    var m = document.createElement('canvas'), a = document.createElement('div'), M = document.querySelector('main'); m.id = 'moon'; m.width = m.height = 400; a.id = 'arc';
    a.innerHTML = '<svg viewBox="0 0 1920 1080"><defs><linearGradient id="arcg" gradientUnits="userSpaceOnUse" x1="512" y1="0" x2="1428" y2="0"><stop offset="0" stop-color="#ffc46b" stop-opacity="0"/><stop offset=".5" stop-color="#ffe2a8"/><stop offset="1" stop-color="#ffc46b" stop-opacity="0"/></linearGradient></defs><path d="M512 548A458 351 0 0 1 1428 548" fill="none" stroke="url(#arcg)" stroke-width="4"/></svg>';
    M.insertBefore(a, M.firstChild); M.appendChild(m);
  })();
  function layClass() { var c = document.documentElement.classList; LAYS.forEach(function (l) { c.toggle('l-' + l[0], S.layout === l[0]); }); c.toggle('lay', gold()); c.toggle('own', gold() && getBg() === 'own'); POPTR.forEach(function (p) { if (p) c.toggle('tr' + p, S.popTr === p); }); c.toggle('tr', !!S.popTr); }
  (function () { var p = document.createElement('div'); p.id = 'newp'; p.innerHTML = '<div id="newbox"><h1 id="newTitle"></h1><p id="newVer"></p><div id="newList"></div><button id="newOK"></button></div>'; el('toast').parentNode.insertBefore(p, el('toast')); })();
  /* html.pop while a popup is open: see-through popups fade the home screen's own text so that theirs stays readable */
  (function () {
    var P = ['panel', 'all', 'mp', 'wxp', 'prayp', 'newsp', 'exitp', 'newp'].map(el);
    function on() { document.documentElement.classList.toggle('pop', P.some(function (p) { return p.classList.contains('open') && !(p.id === 'panel' && (p.classList.contains('bg') || p.classList.contains('lay'))); })); document.documentElement.classList.toggle('praying', el('prayp').classList.contains('open')); }
    if (window.MutationObserver) { var o = new MutationObserver(on); P.forEach(function (p) { o.observe(p, { attributes: true, attributeFilter: ['class'] }); }); }
  })();
  /* ---- what Arch, Window and Skyline add: dock, cards, Qibla, picture, audio panel ---- */
  var HAD = [['Actions are judged by intentions.', 'إنما الأعمال بالنيات', 'Bukhari and Muslim', 'متفق عليه'], ['The best of you are those who learn the Quran and teach it.', 'خيركم من تعلّم القرآن وعلّمه', 'Bukhari', 'رواه البخاري'], ['A kind word is charity.', 'الكلمة الطيبة صدقة', 'Bukhari and Muslim', 'متفق عليه'], ['Make things easy, not difficult. Give good news, and do not drive people away.', 'يسّروا ولا تعسّروا، وبشّروا ولا تنفّروا', 'Bukhari and Muslim', 'متفق عليه']];
  function star(cx, cy, r) { var p = '', i, a, q; for (i = 0; i < 16; i++) { a = i * Math.PI / 8; q = i % 2 ? r * .62 : r; p += (i ? 'L' : 'M') + (cx + q * Math.cos(a)).toFixed(1) + ' ' + (cy + q * Math.sin(a)).toFixed(1); } return p + 'Z'; }
  function girih(w, h, s) { var p = '', x, y; for (y = 0; y <= h + s; y += s) for (x = 0; x <= w + s; x += s) { p += star(x, y, s * .5) + star(x + s / 2, y + s / 2, s * .3); } return p; }
  function corner(id) { return '<defs><linearGradient id="f' + id + '" x1="1" y1="0" x2=".25" y2=".9"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".62" stop-color="#fff" stop-opacity=".12"/><stop offset=".8" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="m' + id + '"><rect width="250" height="190" fill="url(#f' + id + ')"/></mask></defs><path mask="url(#m' + id + ')" d="' + girih(250, 190, 42) + '" fill="none" stroke="#d8b27c" stroke-width="1.6"/>'; }
  function wave(n, w, h) { var o = '', i, a, st = w / n; for (i = 0; i < n; i++) { a = Math.abs(Math.sin(i * 1.7) * .5 + Math.sin(i * .63) * .5) * (.28 + .72 * Math.pow(Math.sin(Math.PI * (i + .5) / n), 1.3)); a = Math.max(.05, a) * h; o += '<rect x="' + (i * st + st * .22).toFixed(1) + '" y="' + ((h - a) / 2).toFixed(1) + '" width="' + (st * .5).toFixed(1) + '" height="' + a.toFixed(1) + '" rx="2"/>'; } return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" fill="#f0c584">' + o + '</svg>'; }
  function qibla(c) { var r = Math.PI / 180, a = c[2] * r, b = 21.4225 * r, d = (39.8262 - c[3]) * r; return (Math.atan2(Math.sin(d), Math.cos(a) * Math.tan(b) - Math.sin(a) * Math.cos(d)) / r + 360) % 360; }
  (function () {
    var M = document.querySelector('main'), g = document.createElement('div'), st = document.createElement('style');
    function add(p, id, first) { var d = document.createElement('div'); d.id = id; if (first) p.insertBefore(d, p.firstChild); else p.appendChild(d); return d; }
    add(M, 'dock', true).className = 'lit'; add(M, 'cards', true); add(M, 'pic', true); add(el('cal'), 'calTop', true); add(el('cal'), 'calSub'); add(el('cal'), 'qib');
    var ch = el('mChip'), ctl = el('mCtl'); ch.insertBefore(add(ch, 'mSt'), ctl); ch.insertBefore(add(ch, 'mWave'), ctl); ch.insertBefore(add(ch, 'mRing'), ctl); add(ch, 'mVol');
    g.innerHTML = '<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="gC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#aebbd4"/></linearGradient><linearGradient id="gS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe07a"/><stop offset="1" stop-color="#f7a22b"/></linearGradient><linearGradient id="gM" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0cf"/><stop offset="1" stop-color="#e8ae5c"/></linearGradient></defs></svg>'; document.body.insertBefore(g, document.body.firstChild);
    st.textContent = '.lay .wc{fill:url(#gC)!important;stroke:none!important}.lay .wsf{fill:url(#gS)!important;stroke:none!important}.lay .ws:not(.wsf){stroke:#ffc04a!important}.lay .wm{fill:url(#gM)!important;stroke:none!important}'; document.head.appendChild(st);
  })();
  function drawLay() {
    if (!gold()) return; var ar = S.lang === 'ar', A = S.layout, c = CITIES[S.city], w = wx || {}, day = Math.floor((now() + TZ * 3600000) / DAY), H = HAD[(day + hadN) % HAD.length], q = qibla(c), DIR = ar ? ['شمال', 'شمال شرق', 'شرق', 'جنوب شرق', 'جنوب', 'جنوب غرب', 'غرب', 'شمال غرب'] : ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    var who = el('who').textContent, left = el('left').textContent, L = t();
    ['cal', 'weather', 'mChip'].forEach(function (k) { el(k).classList.toggle('lit', A === 'arch' ? k !== 'mChip' && k !== 'cal' : A === 'window' ? k === 'weather' : k === 'cal'); });
    el('calTop').innerHTML = A === 'arch' ? '<svg viewBox="0 0 402 150" width="402" height="150"><defs><clipPath id="ct"><path d="M0 26A26 26 0 0 1 26 0H376A26 26 0 0 1 402 26V126C380 122 366 110 356 92C346 72 326 74 306 60C276 40 226 46 201 6C176 46 126 40 96 60C76 74 56 72 46 92C36 110 22 122 0 126Z"/></clipPath></defs><path clip-path="url(#ct)" d="' + girih(402, 130, 40) + '" fill="none" stroke="#c9a26a" stroke-opacity=".5" stroke-width="1.6"/><path d="M2 126C22 122 36 110 46 92C56 72 76 74 96 60C126 40 176 46 201 6C226 46 276 40 306 60C326 74 346 72 356 92C366 110 380 122 400 126" fill="none" stroke="#dcb47a" stroke-opacity=".75" stroke-width="2.4"/></svg>' : '<svg viewBox="0 0 250 190">' + corner('c') + '</svg>';
    var on = document.querySelector('#list .on'); if (on) el('calSub').style.top = on.offsetTop + (A === 'arch' ? 55 : 66) + 'px';
    el('calSub').innerHTML = '<span>' + esc(who + ' ' + left) + '</span><span class="pb"><i style="width:' + lpart() + '%"></i></span>';
    var tk = '', i; for (i = 0; i < 24; i++) tk += '<path d="M72 13v' + (i % 6 ? 5 : 9) + '" transform="rotate(' + i * 15 + ' 72 72)"/>';
    el('qib').innerHTML = '<svg class="cmp" viewBox="0 0 144 144"><defs><radialGradient id="cf"><stop offset="0" stop-color="#3a4256"/><stop offset="1" stop-color="#131a2b"/></radialGradient></defs><circle cx="72" cy="72" r="66" fill="url(#cf)" stroke="url(#gM)" stroke-width="6"/><g stroke="#cbb48e" stroke-width="1.6">' + tk + '</g><g fill="#eadfca" font-size="15" text-anchor="middle" font-family="Plex">' + [['N', 72, 38], ['E', 113, 77], ['S', 72, 118], ['W', 31, 77]].map(function (x) { return '<text x="' + x[1] + '" y="' + x[2] + '">' + x[0] + '</text>'; }).join('') + '</g><g transform="rotate(' + q.toFixed(1) + ' 72 72)"><path d="M72 18L81 72H63Z" fill="url(#gM)"/><path d="M72 112L80 72H64Z" fill="#75809a"/><circle cx="72" cy="72" r="6" fill="#fff0cf"/></g></svg><div class="tx">' + (ar ? 'اتجاه القبلة' : 'Qibla direction') + '<b>' + Math.round(q) + '° ' + DIR[Math.round(q / 45) % 8] + '</b><hr>' + (ar ? 'الصلاة القادمة' : 'Next prayer') + '<b>' + esc(left) + '</b></div>';
    var had = '<p class="hd' + (H[ar ? 1 : 0].length > 60 ? ' lg' : '') + '">' + esc(H[ar ? 1 : 0]) + '</p><p class="src">' + esc(H[ar ? 3 : 2]) + '</p>', TVI = '<rect x="6" y="10" width="36" height="24" rx="3"/><path d="M16 42h16"/>', BOOK = '<path d="M24 14c-5-4-11-5-18-5v27c7 0 13 1 18 5 5-4 11-5 18-5V9c-7 0-13 1-18 5zM24 14v27"/>';
    function card(x, y, W, h, title, body, act) { return '<div class="cd"' + (act ? ' data-act="' + act + '"' : '') + ' style="left:' + x + 'px;top:' + y + 'px;width:' + W + 'px;height:' + h + 'px"><h3>' + esc(title) + '</h3>' + body + '</div>'; }
    function kv(a, b) { return '<div class="kv"><span>' + esc(a) + '</span><b dir="' + (ar ? 'rtl' : 'ltr') + '">' + esc(b) + '</b></div>'; }
    var ok = w.temp != null && w.city === S.city && now() - w.at < DAY, AQ = ar ? ['جيدة', 'متوسطة', 'ضارة للحساسين', 'غير صحية', 'غير صحية جدًا', 'خطرة'] : ['Good', 'Moderate', 'Sensitive groups', 'Unhealthy', 'Very unhealthy', 'Hazardous'], a = w.aq;
    var wc = !ok ? '<p class="hd" style="margin-top:12px">' + esc(Net.up ? L.noWx : Net.msg('weather')) + '</p>' : '<div class="in"><b class="big">' + Math.round(w.temp) + '°</b><div style="flex:1 1 auto">' + (w.wind != null ? kv(L.wind, Math.round(w.wind) + ' ' + L.kmh) : '') + (w.rh != null ? kv(L.humidity, w.rh + '%') : '') + (a != null ? kv(ar ? 'الهواء' : 'Air', Math.round(a) + ' ' + AQ[a <= 50 ? 0 : a <= 100 ? 1 : a <= 150 ? 2 : a <= 200 ? 3 : a <= 300 ? 4 : 5]) : '') + '</div></div>';
    CARDS = []; var list = sources.filter(function (s) { return s.type !== 'TV'; }); list = list.filter(function (s) { return s.on; }).concat(list.filter(function (s) { return !s.on; })).slice(0, 3); if (!list.length) list = [1, 2, 3].map(function (n) { return { raw: { type: 'HDMI', number: n }, type: 'HDMI', n: n, name: '', on: null }; });
    list.sort(function (x, y) { return x.n - y.n; });
    var slots = '<div class="sl">' + [{ tv: 1, label: L.liveTv }].concat(list).map(function (s) { var n = s.tv ? (ar ? 'التلفزيون' : 'Live TV') : (s.type === 'COMP' ? 'Component' : s.type) + ' ' + s.n; return '<div data-act="' + (s.tv ? 'tv' : 'src' + list.indexOf(s)) + '">' + svg(s.tv ? TVI : IC.src) + esc(n) + '</div>'; }).join('') + '</div>'; SLOTS = list;
    var T1 = ar ? 'التلفزيون والمصادر' : 'Live TV & sources', T2 = ar ? 'حديث اليوم' : 'Hadith of the day', T3 = ar ? 'الطقس وجودة الهواء' : 'Weather & air quality', T4 = ar ? 'آخر الأخبار' : 'Latest news';
    var st = News.peek(newsN), nw = st ? '<p class="hd" style="margin-top:8px;height:66px" dir="auto">' + esc(st.title) + '</p><p class="src">' + esc([st.source, st.when].filter(Boolean).join(' · ')) + '</p>' : '<p class="hd" style="margin-top:8px">' + esc(Net.up ? L.loadN : Net.msg('news')) + '</p>';
    el('cards').innerHTML = A === 'arch' ? card(512, 672, 424, 176, T1, slots) + card(960, 672, 436, 176, T2, '<div class="in">' + (H[ar ? 1 : 0].length > 60 ? '' : svg(BOOK)) + '<div>' + had + '</div></div>', 'had') + card(1420, 672, 420, 176, T3, wc, 'wx')
      : A === 'skyline' ? card(80, 656, 422, 176, T2, '<div class="in" style="margin-top:8px"><div>' + had + '</div></div>', 'had') + card(526, 656, 422, 176, T1, slots) + card(972, 656, 422, 176, T3, wc, 'wx') + card(1418, 656, 422, 176, T4, nw, 'news')
      : A === 'widgets' ? card(ar ? 974 : 531, 410, 415, 302, T4, nw, 'news') + card(ar ? 531 : 974, 410, 415, 302, L.srcs, slots) : '';
    el('pic').innerHTML = A === 'window' ? '<div class="im" style="background-image:url(' + (window.Boot ? Boot.url('photos/lay-frame.jpg') : 'photos/lay-frame.jpg') + ')"><div><h3>' + esc(T2) + '</h3><p>' + esc(H[ar ? 1 : 0]) + '  ·  ' + esc(H[ar ? 3 : 2]) + '</p></div></div>' : '<svg class="co l" viewBox="0 0 250 190">' + corner('l') + '</svg><svg class="co r" viewBox="0 0 250 190">' + corner('r') + '</svg>'; el('pic').className = A === 'skyline' ? 'lit' : '';
    if (A === 'window') el('pic').setAttribute('data-act', 'had'); else el('pic').removeAttribute('data-act');
    CARDS = [].slice.call(document.querySelectorAll('#cards [data-act],#pic[data-act]')); if (A === 'skyline' || A === 'arch') CARDS.sort(function (x, y) { return x.getBoundingClientRect().left - y.getBoundingClientRect().left; });
    if (A === 'widgets') { if (ar) CARDS.reverse(); el('calTop').innerHTML = ringSvg(ar); }
    waveFor = ''; drawAudio();
    var tl = el('apps').children, f = tl[0], l = tl[tl.length - 1]; if (f && l) { var x0 = Math.min(f.offsetLeft, l.offsetLeft), x1 = Math.max(f.offsetLeft + f.offsetWidth, l.offsetLeft + l.offsetWidth), D = el('dock').style; if (A === 'skyline') { D.left = '0'; D.width = '1920px'; D.borderRadius = '0'; D.height = S.news ? '' : '212px'; } else { D.left = x0 - 20 + 'px'; D.width = x1 - x0 + 40 + 'px'; D.borderRadius = D.height = ''; } D.top = '868px'; if (A === 'widgets') { D.left = x0 - 37 + 'px'; D.width = x1 - x0 + 74 + 'px'; D.top = '782px'; } frost(x0 - 37, x1 - x0 + 74); }
    markCards();
  }
  function ringSvg(ar) {
    var r = ring || { name: '', now: true, left: 0 }, q = r.now ? 1 : lpart() / 100, m = r.left, v = r.now ? r.name : m < 60 ? m + ' ' + t().m : Math.floor(m / 60) + ':' + (m % 60 < 10 ? '0' : '') + m % 60;
    return '<svg width="188" height="188" viewBox="0 0 188 188" fill="none" stroke-width="15" stroke-linecap="round"><circle cx="94" cy="94" r="84" stroke="rgba(255,255,255,.26)"/>' + (q > 0.01 ? '<circle cx="94" cy="94" r="84" stroke="#fff" stroke-dasharray="' + (q * 527.8).toFixed(1) + ' 600" transform="rotate(-90 94 94)"/>' : '') + '</svg><div>' + esc(r.now ? (ar ? 'حان الآن' : 'Now') : ar ? r.name + ' بعد' : r.name + ' in') + '<b' + (r.now ? ' class="s"' : '') + '>' + esc(v) + '</b></div>';
  }
  /* Widgets: thin glass. A small copy of the picture, drawn back large, is a soft blur that costs the TV almost nothing; it is painted once a minute with the scene. */
  var fro = null, frs = null;
  function frost(dx, dw) {
    if (!wid()) { if (fro) fro.style.display = 'none'; return; }
    if (!fro) { fro = document.createElement('canvas'); fro.id = 'frost'; fro.width = 1920; fro.height = 1080; var M = document.querySelector('main'); M.insertBefore(fro, M.firstChild); frs = [1, 2, 3].map(function (i) { var c = document.createElement('canvas'); c.width = 1920 >> i; c.height = 1080 >> i; return c; }); }
    fro.style.display = 'block'; var from = el('scene'), x = fro.getContext('2d'), ar = S.lang === 'ar';
    frs.forEach(function (c) { c.getContext('2d').drawImage(from, 0, 0, c.width, c.height); from = c; });
    x.clearRect(0, 0, 1920, 1080);
    [[88, 410, 415, 302, 44], [531, 410, 415, 302, 44], [974, 410, 415, 302, 44], [974, 88, 415, 294, 44], [1417, 88, 415, 624, 44]].map(function (r) { return ar ? [1920 - r[0] - r[2], r[1], r[2], r[3], r[4]] : r; }).concat([[dx, 782, dw, 196, 58]]).forEach(function (r) {
      var X = r[0], Y = r[1], R = X + r[2], B = Y + r[3], q = r[4]; x.save(); x.beginPath(); x.moveTo(X + q, Y); x.arcTo(R, Y, R, B, q); x.arcTo(R, B, X, B, q); x.arcTo(X, B, X, Y, q); x.arcTo(X, Y, R, Y, q); x.closePath(); x.clip();
      x.drawImage(from, 0, 0, 1920, 1080); var g = x.createLinearGradient(0, Y, 0, B); g.addColorStop(0, 'rgba(255,255,255,.13)'); g.addColorStop(1, 'rgba(255,255,255,.05)'); x.fillStyle = g; x.fillRect(X, Y, r[2], r[3]);
      x.lineWidth = 4; x.strokeStyle = 'rgba(255,255,255,.34)'; x.stroke(); x.restore(); });
  }
  var CARDS = [], SLOTS = [], cardAt = -1, hadN = 0, newsN = 0, waveFor = '';
  function markCards() { if (!CARDS.length) return; if (cardAt < 0 || cardAt >= CARDS.length) cardAt = S.lang === 'ar' ? Math.max(0, CARDS.length - 1) : 0; CARDS.forEach(function (c, i) { c.classList.toggle('f', focus === -5 && i === cardAt); }); }
  function pressCard() {
    var c = CARDS[cardAt], k = c && c.getAttribute('data-act'); if (!k) return;
    if (k === 'had') { hadN++; drawLay(); } else if (k === 'wx') openWx(); else if (k === 'news') { if (!News.peek(newsN)) return toast(Net.up ? t().loadN : Net.msg('news')); News.pick(newsN); openNews(); }
    else if (k === 'tv') toSource(sources.filter(function (s) { return s.type === 'TV'; })[0], t().liveTv); else { var s = SLOTS[+k.slice(3)]; if (s) toSource(s, (s.type === 'COMP' ? 'Component' : s.type) + ' ' + s.n); }
  }
  /* the audio panel: volume, ring and wave. Called by the player whenever something changes */
  function drawAudio() {
    if (!gold() || !el('mVol')) return; var ar = S.lang === 'ar', A = S.layout, m = Music.info(), v = m.vol, dirn = ar ? 'right' : 'left', word = ar ? 'الصوت' : 'Volume', ch = el('mChip'), bad = m.on && (m.state === 'conn' || m.state === 'bad');
    ch.classList.toggle('idle', !m.on); ch.classList.toggle('surah', m.surah); ch.classList.toggle('st', !!bad); el('mSt').textContent = bad ? m.status : '';
    if (!el('mBtn').innerHTML) return Music.repaint();
    if (!m.on) el('mChipInfo').innerHTML = '<p class="mct idl">' + (ar ? 'اختر ما تستمع إليه' : 'Choose something to play') + '</p>';
    if (waveFor !== A) { waveFor = A; el('mWave').innerHTML = A === 'arch' ? wave(62, 352, 92) : A === 'window' ? wave(48, 340, 74) : ''; }
    var bar = '<div class="bar"><i style="' + dirn + ':0;width:' + v + '%"></i><u style="' + dirn + ':calc(' + v + '% - 13px)"></u></div>';
    el('mRing').innerHTML = A !== 'window' ? '' : '<svg viewBox="0 0 240 240"><circle cx="120" cy="120" r="108" fill="rgba(20,26,42,.55)" stroke="rgba(255,255,255,.14)" stroke-width="10"/><circle id="mArc" cx="120" cy="120" r="108" fill="none" stroke="url(#gM)" stroke-width="10" stroke-linecap="round" stroke-dasharray="0 679" transform="rotate(-90 120 120)"/><circle cx="120" cy="120" r="88" fill="rgba(70,78,100,.35)" stroke="rgba(255,255,255,.12)"/></svg>';
    el('mVol').innerHTML = A === 'arch' ? '<svg class="kn" viewBox="0 0 56 56"><circle cx="28" cy="28" r="24" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="5"/><circle cx="28" cy="28" r="24" fill="none" stroke="#efc588" stroke-width="5" stroke-dasharray="' + (150.8 * v / 100).toFixed(1) + ' 200" transform="rotate(90 28 28)"/><circle cx="28" cy="28" r="17" fill="#59637c"/><path d="M28 28V13" stroke="#fff" stroke-width="3" transform="rotate(' + (180 + 3.6 * v) + ' 28 28)"/></svg><div><span>' + word + '</span><b>' + v + '%</b></div><div class="au">' + svg(IC.music) + t().music + '</div>'
      : A === 'window' ? '<span>' + (bad ? esc(m.status) : (ar ? 'مستوى الصوت ' : 'Volume ') + v + '%') + '</span>' + bar : bar + (bad && m.state === 'bad' ? (ar ? 'لا يعمل' : 'Not playing') : bad ? '…' : word + ' ' + v + '%');
    drawRing();
  }
  function drawRing() { var a = document.getElementById('mArc'); if (!a) return; var q = Music.info().part; a.setAttribute('stroke-dasharray', (678.6 * q).toFixed(1) + ' 679'); a.style.opacity = q ? 1 : 0; }
  window.__audio = drawAudio;
  /* how far we are between the last prayer and the next one */
  function lpart() { var n = now(), day = Math.floor((n + TZ * 3600000) / DAY), d = ksa(n), m = d.getUTCHours() * 60 + d.getUTCMinutes(), l = [prayers(day - 1)[5] - 1440].concat(prayers(day).filter(function (x, i) { return i !== 1; }), prayers(day + 1)[0] + 1440), i; for (i = 1; i < l.length; i++) if (l[i] > m) return Math.round((m - l[i - 1]) / (l[i] - l[i - 1]) * 100); return 0; }

  function draw() {
    layClass();
    document.documentElement.lang = S.lang; document.documentElement.dir = S.lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.classList.toggle('secsm', !S.secBig); document.documentElement.classList.toggle('tint', S.tint);
    var st = drawTime(); drawWeather(st); drawLay();
  }

  /* ---- data ---- */
  function get(url, ok, bad) { var x = new XMLHttpRequest(); x.open('GET', url); x.timeout = 20000; x.onload = function () { if (x.status >= 200 && x.status < 300) { try { ok(x.responseText); } catch (e) { bad(); } } else bad(); }; x.onerror = x.ontimeout = bad; x.send(); }
  function none() { Net.check(); /* keep showing the last good data */ }
  function refresh() {
    if (window.PREVIEW_NOW) return;
    var city = S.city, c = CITIES[city];
    get('https://api.open-meteo.com/v1/forecast?latitude=' + c[2] + '&longitude=' + c[3] + '&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&forecast_days=4&timezone=Asia%2FRiyadh', function (r) {
      var j = JSON.parse(r), d = j.daily, cu = j.current, old = wx && wx.city === city ? wx : {};
      wx = { city: city, at: Date.now(), temp: cu.temperature_2m, code: cu.weather_code, rh: cu.relative_humidity_2m, feels: cu.apparent_temperature, wind: cu.wind_speed_10m,
        hours: old.hours, more: old.more, aq: old.aq,
        days: d.time.map(function (x, i) { return { day: Date.parse(x + 'T00:00:00Z') / DAY, code: d.weather_code[i], hi: d.temperature_2m_max[i], lo: d.temperature_2m_min[i], pop: d.precipitation_probability_max && d.precipitation_probability_max[i] }; }) };
      write('weather', wx); draw(); richer(city, c); air(city, c);
    }, none);
  }
  function air(city, c) {
    get('https://air-quality-api.open-meteo.com/v1/air-quality?latitude=' + c[2] + '&longitude=' + c[3] + '&current=us_aqi&timezone=Asia%2FRiyadh', function (r) { var a = JSON.parse(r).current; if (!wx || wx.city !== city || !a || a.us_aqi == null) return; wx.aq = a.us_aqi; write('weather', wx); drawLay(); }, function () { if (wx && wx.city === city) { delete wx.aq; drawLay(); } });
  }
  /* hours, ten days and details, asked for on their own: if this fails, the plain weather above is untouched */
  function richer(city, c) {
    get('https://api.open-meteo.com/v1/forecast?latitude=' + c[2] + '&longitude=' + c[3] + '&current=wind_gusts_10m,wind_direction_10m,pressure_msl,visibility,dew_point_2m&hourly=temperature_2m,apparent_temperature,weather_code,precipitation_probability,wind_speed_10m,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max,precipitation_sum&forecast_days=10&timezone=Asia%2FRiyadh', function (r) {
      var j = JSON.parse(r), h = j.hourly, d = j.daily, u = j.current; if (!wx || wx.city !== city) return;
      wx.hours = h.time.map(function (x, i) { return { t: Date.parse(x + ':00Z') - 3 * 36e5, temp: h.temperature_2m[i], feels: h.apparent_temperature[i], code: h.weather_code[i], pop: h.precipitation_probability[i], wind: h.wind_speed_10m[i], sun: h.is_day[i] }; }).filter(function (x) { return x.temp != null; }).slice(0, 72);
      wx.more = { gust: u.wind_gusts_10m, dir: u.wind_direction_10m, press: u.pressure_msl, vis: u.visibility, dew: u.dew_point_2m, uv: d.uv_index_max[0], mm: d.precipitation_sum[0], days: d.time.map(function (x, i) { return { day: Date.parse(x + 'T00:00:00Z') / DAY, code: d.weather_code[i], hi: d.temperature_2m_max[i], lo: d.temperature_2m_min[i], pop: d.precipitation_probability_max[i] }; }).filter(function (x) { return x.hi != null; }) };
      write('weather', wx); HomeKey.diag('wx', wx.hours.length + 'h ' + wx.more.days.length + 'd uv' + wx.more.uv + ' vis' + wx.more.vis);
    }, function () { HomeKey.diag('wx', 'details failed'); });
  }

  /* ---- TV features ---- */
  function tz() { return window.tizen && window.tizen.application; }
  function norm(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]/g, ''); }
  /* The TV reports every internal package as an app (227 of them). USER is what is really installed on this TV.
     Anything installed later is noticed because its id was not there the first time, and is added by itself. */
  var USER = ['netflix', 'mbcshahid', 'shahid', 'iptvsmarterspro', 'viu', 'flixiptv', 'primevideo', 'bobplayer', 'appletv', 'applemusic', 'setiptv', 'internet', 'gallery', 'crplayer', 'smartthings', 'الشرقnow', 'smartoneiptvplayer', 'smartoneiptv', 'smartone', 'spotify', 'spotifymusicandpodcasts', 'foxiptv', 'yangoplay', 'yangoplayseriesanimemovies', 'osn', 'youtube', 'watchit', 'starzplay', 'todbybein', 'tod', 'disney'];
  /* store apps have a store number or an id like Ab12Cd34Ef.Name; Samsung's own helpers with such ids are left out by name */
  var STOREID = /^([A-Za-z0-9]{10}\.|\d{11,13}$)/, SYSNAME = /e-?manual|promotion|samsung (tips|account|checkout|health)|universal guide|device ?care|bixby|privacy|notice|terms/i, rawIds = [];
  var SERVICE = /service|agent|daemon|provider|widget|background|overlay|preview|launcher|test/i;
  function pickUserApps(list) {
    var fixed = [].concat.apply([], APPS.map(function (a) { return a.ids; })), all = list.map(function (a) { return { id: a.id || '', name: (a.name || '').replace(/\s+/g, ' ').trim(), icon: a.iconPath, show: a.show !== false }; })
      .filter(function (a) { return a.id && a.name && a.id.indexOf('BrkHome001') < 0; });
    var base = read('appBase', null); if (!base && all.length) { base = {}; all.forEach(function (a) { base[a.id] = 1; }); write('appBase', base); }
    function plausible(a) { return a.show && a.name.length > 1 && norm(a.name) !== norm(a.id) && !/^[\w-]+(\.[\w-]+)+$/.test(a.name) && !/^(web)?(app|apps|application|applications)$/i.test(a.name) && !SERVICE.test(a.id + ' ' + a.name) && !/^(org\.tizen|com\.samsung)\./i.test(a.id); }
    function score(a) { return (fixed.indexOf(a.id) >= 0 ? 8 : 0) + (a.show ? 4 : 0) + (SERVICE.test(a.id) ? 0 : 2) + (a.icon ? 1 : 0); }
    var best = {}; all.forEach(function (a) { var k = norm(a.name); if (USER.indexOf(k) < 0 && fixed.indexOf(a.id) < 0 && !((!base[a.id] || STOREID.test(a.id) && !SYSNAME.test(a.name)) && plausible(a))) return; if (!best[k] || score(a) > score(best[k])) best[k] = a; });
    return Object.keys(best).map(function (k) { best[k].show = true; return best[k]; }).sort(function (a, b) { return a.name.localeCompare(b.name); });
  }
  /* apps the service can ask the TV about; built-in ones answer to their store number */
  function watchIds() { var ids = [].concat.apply(['DclHome001.Home', '3201910019365', '3201901017640', '3202010022079', '3201710015037', '3201606009684', '3201908019041', '3201807016597'], APPS.map(function (a) { return a.ids; })).concat((installed || []).map(function (a) { return a.id; })); return ids.filter(function (id, i) { return !/^(org\.tizen|com\.samsung)/.test(id) && ids.indexOf(id) === i; }); }
  function loadApps() {
    if (!tz()) return;
    try { tizen.application.getAppsInfo(function (list) { plusIds = list.filter(function (x) { return /tv ?plus/i.test(x.name || '') || /tvplus/i.test(x.id); }).map(function (x) { return x.id; }).sort(function (x, y) { return /deeplink|service|agent/i.test(x) - /deeplink|service|agent/i.test(y); }).filter(function (x) { return !/service|agent/i.test(x); }); rawIds = list.map(function (x) { return x.id; }); installed = pickUserApps(list); settleTiles(); findIcons(); if (mode === 'tiles') drawPanel(); HomeKey.set(S.homeKey, watchIds()); if (mode === 'all') openAll(); }, function () { installed = null; }); } catch (e) { installed = null; }
  }
  /* ---- which apps are tiles ---- */
  function knownFor(x) { var n = norm(x.name), hit = null; [0, 1].forEach(function (loose) { if (!hit) APPS.forEach(function (a) { if (!hit && (a.ids.indexOf(x.id) >= 0 || a.match.some(function (m) { return n === m || loose && n.indexOf(m) === 0; }))) hit = a; }); }); return hit; }
  function isTile(x) { var k = knownFor(x); return (S.tiles || []).some(function (r) { return r.id === x.id || k && r.k === k.key; }); }
  function record(x) { var k = knownFor(x); return k ? { id: x.id, name: x.name, k: k.key } : { id: x.id, name: x.name }; }
  /* After the TV lists its apps: start a new TV with the popular apps it really has, find moved ids, and leave out (but remember) what was uninstalled */
  var FIRST = ['youtube', 'netflix', 'shahid', 'mbcshahid', 'primevideo', 'disney', 'appletv', 'osn', 'starzplay', 'spotify'];
  function settleTiles() {
    if (!installed || !rawIds.length) return; var was = JSON.stringify(S.tiles);
    if (!S.tiles) { S.tiles = []; FIRST.forEach(function (n) { installed.forEach(function (x) { if (S.tiles.length < 6 && norm(x.name) === n && !isTile(x)) S.tiles.push(record(x)); }); }); }
    S.tiles.forEach(function (r) {
      if (!r.id || rawIds.indexOf(r.id) < 0) { var k = r.k && appByKey(r.k), hit = null; installed.forEach(function (x) { if (!hit && (k ? knownFor(x) === k : norm(x.name) === norm(r.name))) hit = x.id; }); if (!hit && k) hit = k.ids.filter(function (id) { return rawIds.indexOf(id) >= 0; })[0]; if (hit) r.id = hit; }
      if (r.id && rawIds.indexOf(r.id) >= 0) delete r.off; else r.off = 1;
    });
    if (JSON.stringify(S.tiles) !== was) { write('settings', S); drawApps(); }
  }
  /* Real app icons: the store's picture where the TV's own is known to be wrong, else the icon stored on the TV.
     The location is remembered so icons are there at once next time. If neither loads, the letter tile stays. */
  var icons = read('icons', {});
  function findIcons() {
    var was = JSON.stringify(icons);
    (S.tiles || []).forEach(function (r) { var key = r.k || r.id, hit = null; installed.forEach(function (x) { if (x.id === r.id && x.icon) hit = x.icon; }); if (hit) icons[key] = /^[a-z]+:/.test(hit) ? hit : 'file://' + hit; else delete icons[key]; });
    if (JSON.stringify(icons) !== was) { write('icons', icons); drawApps(); }
  }
  function loadIcons() {
    VIS.forEach(function (a, i) {
      if (a.add) return; var tile = el('apps').children[i], list = [].concat(a.store || [], picList({ name: a.rec.name || a.name, icon: icons[a.key] }));
      (function next(n) { if (n >= list.length) return; var im = new Image(); im.onload = function () { im.style.backgroundColor = a.color; tile.appendChild(im); tile.classList.add('real'); mark(); }; im.onerror = function () { next(n + 1); }; im.src = list[n]; })(0);
    });
  }
  function openApp(a) {
    if (a.add) return openTiles();
    var k = a.rec.k && appByKey(a.rec.k), ids = [a.id].concat(k ? k.ids : []).filter(function (x, i, l) { return x && l.indexOf(x) === i; });
    if (!tz()) return toast(t().prev);
    (function next(i) {
      if (i >= ids.length) return toast(fill(t().fail, { a: appName(a) }));
      HomeKey.watch(ids[i]); try { tizen.application.launch(ids[i], function () {}, function () { next(i + 1); }); } catch (e) { next(i + 1); }
    })(0);
  }
  function leave() { if (!tz()) return toast(t().prev); HomeKey.leave(function () { tizen.application.getCurrentApplication().exit(); }); }
  /* confirm before quitting, so a stray Back press never drops out to the Samsung screen */
  var exitSel = 0;
  function confirmExit() { var L = t(); exitSel = 0; mode = 'exit'; el('exitMsg').textContent = L.exitQ; el('exitStay').textContent = L.stay; el('exitGo').textContent = L.exitYes; drawExit(); el('exitp').className = 'open'; pz(); }
  function drawExit() { el('exitStay').classList.toggle('f', exitSel === 0); el('exitGo').classList.toggle('f', exitSel === 1); }
  function closeExit() { mode = null; el('exitp').className = ''; pz(); focus = -1; mark(); }
  function awake() { try { var A = webapis.appcommon, V = A.AppCommonScreenSaverState; A.setScreenSaver(S.awake ? V.SCREEN_SAVER_OFF : V.SCREEN_SAVER_ON, function () {}, function () {}); } catch (e) { /* not on a TV */ } }
  var tt; function toast(m) { el('toast').textContent = m; el('toast').style.display = 'block'; clearTimeout(tt); tt = setTimeout(function () { el('toast').style.display = 'none'; }, 5000); }
  window.__toast = toast;

  /* ---- prayer alert: popup and/or Athan at each prayer entry ---- */
  var AB = 'https://www.islamcan.com/audio/adhan/azan';
  var VOICES = [{ name: 'Adhan 1', ar: 'أذان ١', url: AB + '1.mp3' }, { name: 'Adhan 2', ar: 'أذان ٢', url: AB + '2.mp3' }, { name: 'Adhan 3', ar: 'أذان ٣', url: AB + '3.mp3' }, { name: 'Adhan 4', ar: 'أذان ٤', url: AB + '4.mp3' }, { name: 'Adhan 5', ar: 'أذان ٥', url: AB + '5.mp3' }, { name: 'Adhan 6', ar: 'أذان ٦', url: AB + '6.mp3' }, { name: 'Adhan 7', ar: 'أذان ٧', url: AB + '7.mp3' }, { name: 'Adhan 8', ar: 'أذان ٨', url: AB + '8.mp3' }];
  function voiceName(i) { return S.lang === 'ar' ? VOICES[i].ar : VOICES[i].name; }
  var ath, athPlaying = false, athDucked = false, alerted = {}, firstPrayDraw = true, prayTO;
  function fireAthan() {
    try { if (Music.isPlaying()) { athDucked = true; Music.pause(); } } catch (e) {}
    ath = ath || new Audio();
    ath.onended = function () { athPlaying = false; if (athDucked) { try { Music.resume(); } catch (e) {} athDucked = false; } };
    var n = ++athN, u = (VOICES[S.athanVoice] || VOICES[0]).url; athPlaying = true;
    function bad() { if (n !== athN || !athPlaying) return; stopAthan(); Net.check(function (up) { if (!up) toast(Net.msg('athan')); }); }
    savedAthan(u, function (buf) { if (n !== athN || !athPlaying) return; if (athBlob) { URL.revokeObjectURL(athBlob); athBlob = null; } if (buf) athBlob = URL.createObjectURL(new Blob([buf], { type: 'audio/mpeg' }));
      ath.src = athBlob || u; ath.volume = 1; ath.onerror = bad; var p = ath.play(); if (p && p.catch) p.catch(function (e) { if (!e || e.name !== 'AbortError') bad(); }); });
  }
  /* the chosen voice is kept on the TV, so the Athan is heard at prayer time even without internet */
  var athN = 0, athBlob = null;
  function athDB(cb) { var done = false; function end(d) { if (!done) { done = true; cb(d); } } setTimeout(function () { end(null); }, 1500); try { var r = indexedDB.open('breakhome-athan', 1); r.onupgradeneeded = function () { r.result.createObjectStore('f'); }; r.onsuccess = function () { end(r.result); }; r.onerror = function () { end(null); }; } catch (e) { end(null); } }
  function savedAthan(u, cb) { athDB(function (d) { if (!d) return cb(null); try { var r = d.transaction('f').objectStore('f').get(u); r.onsuccess = function () { cb(r.result || null); }; r.onerror = function () { cb(null); }; } catch (e) { cb(null); } }); }
  function keepAthan() {
    if (S.athan === 0 || S.athanMute || !Net.up || document.hidden) return; var u = (VOICES[S.athanVoice] || VOICES[0]).url;
    savedAthan(u, function (b) { if (b) return; var x = new XMLHttpRequest(); x.open('GET', u); x.responseType = 'arraybuffer'; x.timeout = 120000;
      x.onload = function () { if (x.status !== 200 || !x.response || x.response.byteLength < 50000) return; athDB(function (d) { if (!d) return; try { var s = d.transaction('f', 'readwrite').objectStore('f'); s.clear(); s.put(x.response, u); HomeKey.diag('athan', 'saved ' + x.response.byteLength); } catch (e) {} }); }; x.send(); });
  }
  setTimeout(keepAthan, 45000); setInterval(keepAthan, 10 * 60000);
  function voiceRows() { return VOICES.map(function (v, i) { return { n: voiceName(i), v: i === S.athanVoice ? '●' : '', go: function (d) { if (d) return; stopAthan(); S.athanVoice = i; write('settings', S); drawPanel(); fireAthan(); } }; }); }
  function stopAthan() { athN++; if (ath) { try { ath.pause(); } catch (e) {} } athPlaying = false; if (athDucked) { try { Music.resume(); } catch (e) {} athDucked = false; } }
  function openPray(i) {
    var L = t(); el('prayIcon').innerHTML = svg(IC.moon);
    el('prayMsg').textContent = L.isNow; el('prayName').textContent = (hijri(lastDay).m === 9 && i === 4) ? L.iftar : L.p[i];
    el('prayClose').textContent = L.silence; mode = 'pray'; el('prayp').className = 'open'; pz();
    clearTimeout(prayTO); prayTO = setTimeout(closePray, 90000);
  }
  function closePray() { el('prayp').className = ''; if (mode === 'pray') mode = el('newp').className ? 'new' : null; stopAthan(); clearTimeout(prayTO); focus = -1; mark(); }
  function prayerAlert(i) { var m = S.athan; if (m === 0 || m === 1) openPray(i); if ((m === 1 || m === 2) && !S.athanMute) fireAthan(); }
  function applyNews() { Net.lang(S.lang); el('news').classList.toggle('nblack', S.newsBg === 1); el('news').classList.toggle('nclear', S.newsBg === 2); try { News.config({ lang: S.lang, on: S.news, topics: S.newsTopics, card: newsCard() }); } catch (e) {} }

  /* ---- settings panel ---- */
  var mode = null, sel = 0, rows = [], picking = null;
  function pz() { try { Sky.motionPause(!!mode); } catch (e) { /* motion not ready */ } }
  function changed() { write('settings', S); setupRotate(); try { Music.lang(S.lang); } catch (e) {} applyNews(); drawApps(); draw(); drawPanel(); }
  function settingsRows() {
    var L = t(), r = [
      { n: L.lang, v: S.lang === 'ar' ? 'العربية' : 'English', go: function () { S.lang = S.lang === 'ar' ? 'en' : 'ar'; changed(); } },
      { n: L.city, v: CITIES[S.city][S.lang === 'ar' ? 1 : 0], go: function (d) { S.city = (S.city + (d || 1) + CITIES.length) % CITIES.length; changed(); clearTimeout(settingsRows.w); settingsRows.w = setTimeout(refresh, 1200); } },
      { n: L.tiles, v: String((S.tiles || []).filter(function (r) { return !r.off; }).length), go: function (d) { if (!d) openTiles(sel); } },
      { n: L.layout, v: LAYS[layIdx()][S.lang === 'ar' ? 2 : 1], go: function (d) { if (d) { setLay((layIdx() + d + LAYS.length) % LAYS.length); return changed(); } picking = { was: S.layout, back: sel }; mode = 'lay'; sel = layIdx(); drawPanel(); } },
      { n: L.popTr, v: S.popTr ? S.popTr + '%' : L.popSolid, go: function (d) { S.popTr = POPTR[(POPTR.indexOf(S.popTr) + (d || 1) + POPTR.length) % POPTR.length]; changed(); } },
      { n: L.bg, v: bgEntry()[S.lang === 'ar' ? 2 : 1], go: function () { picking = { was: getBg(), back: sel }; mode = 'bg'; sel = Math.max(0, bgList().map(function (b) { return b[0]; }).indexOf(getBg())); drawPanel(); } },
      { n: L.rotate, v: L.rotv[ROT.indexOf(S.rotate)], go: function (d) { S.rotate = ROT[(ROT.indexOf(S.rotate) + (d || 1) + ROT.length) % ROT.length]; changed(); } },
      { n: L.clock, v: S.h24 ? L.c24 : L.c12, go: function () { S.h24 = !S.h24; changed(); } },
      { n: L.secs, v: S.secBig ? L.secBigL : L.secSmall, go: function (d) { if (d) return; S.secBig = !S.secBig; changed(); } },
      { n: L.audioLook, v: S.audioSide ? L.lookSide : L.lookPop, go: function () { S.audioSide = !S.audioSide; changed(); } },
      { n: L.keySnd, v: L.keySnds[S.keySnd], go: function (d) { S.keySnd = (S.keySnd + (d || 1) + 7) % 7; changed(); kcAt = 0; keyClick(); } },
      { n: L.homeKey, v: S.homeKey ? L.homeOn : L.homeOff, go: function () { S.homeKey = !S.homeKey; HomeKey.set(S.homeKey); changed(); toast(S.homeKey ? L.homeTip : L.homeTipOff); } },
      { n: L.awake, v: S.awake ? L.on : L.off, go: function () { S.awake = !S.awake; awake(); changed(); } },
      { n: L.motion, v: L.mlv[S.motion], go: function (d) { S.motion = (S.motion + (d || 1) + 3) % 3; changed(); } },
      { n: L.prayAlert, v: L.palv[S.athan], go: function (d) { S.athan = ((S.athan + (d || 1)) % 3 + 3) % 3; changed(); } },
      { n: L.athanSound, v: S.athanMute ? L.off : L.on, go: function (d) { if (d) return; S.athanMute = !S.athanMute; changed(); } },
      { n: L.athanVoice, v: voiceName(S.athanVoice), go: function (d) { if (d) return; picking = { back: sel }; mode = 'athan'; sel = S.athanVoice; drawPanel(); } },
      { n: L.news, v: S.news ? L.on : L.off, go: function (d) { if (d) return; S.news = !S.news; applyNews(); changed(); } },
      { n: L.newsBg, v: L.newsBgs[S.newsBg], go: function (d) { S.newsBg = (S.newsBg + (d || 1) + 3) % 3; changed(); } },
      { n: L.newsTopics, v: '', go: function (d) { if (d) return; picking = { back: sel }; mode = 'topics'; sel = 0; drawPanel(); } }];
    r.push({ n: L.updates, v: window.Boot ? Boot.info().v : '', go: function (d) { if (d) return; if (!window.Boot) return toast(t().prev); picking = { back: sel }; mode = 'upd'; sel = 0; drawPanel(); } });
    r.push({ n: L.leave, v: '', go: function (d) { if (!d) leave(); } });
    return r;
  }
  /* ---- updates: the work is done by js/boot.js; this is only what the user sees ---- */
  var UPM = ['nightly', 'hourly', 'off'];
  function updWhen(ms) { if (!ms) return t().never; var d = ksa(ms), n = ksa(now()), days = Math.floor(n / DAY) - Math.floor(d / DAY); return (days === 0 ? t().todayW : days === 1 ? t().yesterdayW : d.getUTCDate() + '/' + (d.getUTCMonth() + 1)) + ' ' + clockText(ms); }
  function updCheck() { var L = t(), u = Boot.info(); if (/checking|loading/.test(u.state)) return; Boot.check(true, function (r) { if (r === 'offline') return Net.check(function (up) { toast(up ? L.updOff : Net.msg('updates')); }); toast(r === 'latest' ? fill(L.updNone, { v: Boot.info().v }) : r === 'ready' ? L.updSoon : r === 'hand' ? fill(L.updHand, { v: Boot.info().found.v, p: u.page }) : r === 'offline' ? L.updOff : L.updErr); }); }
  function updRows() {
    var L = t(), u = Boot.info(), st = { checking: L.updBusy, loading: L.updLoad }[u.state], wait = u.state === 'ready' ? L.updWait : '';
    return [
      { n: L.updAuto, v: L.updModes[UPM.indexOf(u.mode)], go: function (d) { Boot.mode(UPM[(UPM.indexOf(u.mode) + (d || 1) + 3) % 3]); drawPanel(); } },
      { n: L.pushOn, v: S.push ? L.on : L.off, go: function () { S.push = !S.push; if (S.push) pushPoll(true); changed(); } }].concat(S.push ? [
      { n: L.pushEvery, v: fill(S.pushMin > 10 ? L.mins15 : L.mins, { n: S.pushMin }), go: function (d) { S.pushMin = PUSHM[(PUSHM.indexOf(S.pushMin) + (d || 1) + 3) % 3]; changed(); } },
      { n: L.pushLast, v: updWhen(S.pushChk), go: function (d) { if (!d) updCheck(); } },
      { n: L.pushGot, v: S.pushGot ? (S.pushGot.v ? S.pushGot.v + ' · ' : '') + updWhen(S.pushGot.at) : L.pushNone, go: function (d) { if (!d) openNew(CHANGES.slice(0, 3), true); } }] : [], [
      { n: L.updNow, v: st || wait || L.updLast + ' ' + updWhen(u.last), go: function (d) { if (d || st) return; updCheck(); } },
      { n: L.updVer, v: u.v, go: function (d) { if (d) return; if (u.found) toast(fill(L.updHand, { v: u.found.v, p: u.page })); else openNew(CHANGES.slice(0, 3), true); } }]);
  }
  /* "Pushed" updates: GitHub cannot call a TV, so the TV asks often: at start, on coming back to Break Home, and every few minutes.
     The answer is a small file; the update itself still downloads, is checked and waits for a quiet moment as in js/boot.js. */
  var PUSHM = [5, 10, 15], pushAt = 0; if (PUSHM.indexOf(S.pushMin) < 0) S.pushMin = 10;
  if (typeof S.push !== 'boolean') S.push = !!window.Boot && Boot.info().mode !== 'off';      /* a TV that turned updates off stays off */
  function pushPoll(soon) {
    if (!window.Boot || !S.push || /checking|loading|ready/.test(Boot.info().state)) return; var n = Date.now(); if (n < pushAt) pushAt = 0;
    if (n - pushAt < (soon ? 1 : S.pushMin) * 60000) return; pushAt = n; Boot.check(false, function (r) { if (r === 'offline') return Net.check(); S.pushChk = Date.now(); if (r === 'ready') S.pushGot = { v: (Boot.info().found || {}).v || '', at: Date.now() }; write('settings', S); if (mode === 'upd') drawPanel(); });
  }
  if (window.Boot) {
    setTimeout(function () { pushPoll(true); }, 12000); setInterval(function () { pushPoll(false); }, 20000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) setTimeout(function () { pushPoll(true); }, 4000); });
  }
  /* ---- the "what's new" window ---- */
  var newBack = null;
  function verCmp(a, b) { a = String(a).split('.'); b = String(b).split('.'); for (var i = 0; i < 3; i++) if (+a[i] !== +b[i]) return a[i] - b[i]; return 0; }
  function openNew(list, fromMenu) {
    var L = t(), many = list.length > 1, left = 6; newBack = fromMenu ? { sel: sel } : null; if (fromMenu) { mode = null; drawPanel(); }
    el('newTitle').textContent = fromMenu ? L.newMenu : L.newTitle; el('newVer').textContent = L.updVer + ' ' + Boot.info().v; el('newOK').textContent = L.newOK;
    el('newList').innerHTML = list.map(function (c) { var l = (c[S.lang] || c.en).slice(0, Math.max(0, left)); left -= l.length; return l.length ? (many ? '<h3>' + esc(c.v) + '</h3>' : '') + '<ul>' + l.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : ''; }).join('');
    mode = 'new'; el('newp').className = 'open'; pz();
  }
  function closeNew() { el('newp').className = ''; if (S.seenV !== Boot.info().v) { S.seenV = Boot.info().v; write('settings', S); } if (newBack) { mode = 'upd'; sel = newBack.sel; picking = { back: settingsRows().length - 2 }; newBack = null; drawPanel(); } else mode = null; pz(); if (!mode) { focus = -1; mark(); } }
  /* after an update: everything since the version last seen here. It waits while something else is open. */
  function showNew(updated) {
    var v = Boot.info().v, seen = S.seenV; if (!seen && !updated) { S.seenV = v; return write('settings', S); }
    var l = CHANGES.filter(function (c) { return verCmp(c.v, v) <= 0 && (seen ? verCmp(c.v, seen) > 0 : c.v === v); }).slice(0, 4); if (!l.length) { S.seenV = v; return write('settings', S); }
    (function wait() { if (mode || document.hidden) return setTimeout(wait, 3000); openNew(l); })();
  }
  /* may the updater restart the app now? asked for by hand: only sound holds it back; by itself: never while anything is open */
  function updBusy(manual) { return Music.isPlaying() || athPlaying || hushed || mode === 'pray' || !manual && !!mode && mode !== 'new'; }
  function openTiles(from) { if (!installed) { if (!tz()) return toast(t().prev); loadApps(); return toast(t().noList); } picking = { back: from == null ? -1 : from }; mode = 'tiles'; sel = 0; drawPanel(); }
  /* first the apps on the bar, in their order, then every other installed app */
  function tilesRows() {
    var L = t(), on = (S.tiles || []).filter(function (r) { return !r.off; }), n = on.length;
    function pic(x) { var l = picList(x); return '<i class="tp" style="background:hsl(' + hue(x.name) + ',45%,32%)">' + esc(x.name.charAt(0)) + l.map(function (u) { return '<img src="' + esc(u) + '" onerror="this.style.display=\'none\'">'; }).reverse().join('') + '</i>'; }
    return on.map(function (r, i) { var a = tileApp(r); return { n: appName(a), v: L.onBar + ' · ' + (i + 1), pic: pic({ name: r.name, icon: icons[a.key] }), go: function (d) {
      if (d) { var o = on[i + (d > 0 ? 1 : -1)]; if (!o) return; var x = S.tiles.indexOf(r), y = S.tiles.indexOf(o); S.tiles[x] = o; S.tiles[y] = r; sel = i + (d > 0 ? 1 : -1); }
      else { S.tiles.splice(S.tiles.indexOf(r), 1); }
      changed(); } }; }).concat((installed || []).filter(function (x) { return !on.some(function (r) { var k = knownFor(x); return r.id === x.id || k && r.k === k.key; }); }).map(function (x) { return { n: x.name, v: L.addIt, pic: pic(x), go: function (d) {
      if (d) return; if (n >= MAXTILES) return toast(fill(L.barFull, { n: MAXTILES })); var k = knownFor(x);
      S.tiles = (S.tiles || []).filter(function (r) { return !(r.id === x.id || k && r.k === k.key); }).concat(record(x)); sel = Math.min(sel + 1, installed.length - 1); findIcons(); changed(); } }; }));
  }
  function topicsRows() { return News.order.map(function (k) { return { n: News.label(k), v: S.newsTopics.indexOf(k) >= 0 ? t().on : t().off, go: function (d) { if (d) return; var ix = S.newsTopics.indexOf(k); if (ix >= 0) S.newsTopics.splice(ix, 1); else S.newsTopics.push(k); applyNews(); changed(); } }; }); }
  function setLay(i) { S.layout = LAYS[i][0]; S.tint = S.layout !== 'white'; applyNews(); try { Music.repaint(); } catch (e) {} if (gold() && window.tizen) try { readSources(); } catch (e) {} }
  function layRows() { return LAYS.map(function (l) { return { n: l[S.lang === 'ar' ? 2 : 1], v: '', go: function (d) { if (d) return; mode = 'set'; sel = picking.back; changed(); } }; }); }
  function bgRows() { return bgList().map(function (b) { return { n: b[S.lang === 'ar' ? 2 : 1], v: '', go: function (d) { if (d) return; if (b[0] === 'mine' && !Sky.photo('mine').ok) return toast(t().noMine); setBg(b[0]); if (S.rotate && ROTPICS.indexOf(b[0]) >= 0) rotBg = b[0]; mode = 'set'; sel = picking.back; changed(); } }; }); }
  function drawPanel() {
    el('panel').className = mode ? 'open ' + mode : ''; pz(); if (!mode) return;
    if (mode === 'tiles') sel = Math.max(0, Math.min(sel, tilesRows().length - 1));
    rows = mode === 'set' ? settingsRows() : mode === 'lay' ? layRows() : mode === 'bg' ? bgRows() : mode === 'tiles' ? tilesRows() : mode === 'topics' ? topicsRows() : mode === 'athan' ? voiceRows() : mode === 'upd' ? updRows() : srcRows();
    if (mode === 'bg' && getBg() !== bgList()[sel][0]) { setBg(bgList()[sel][0]); draw(); }
    if (mode === 'lay' && layIdx() !== sel) { setLay(sel); drawApps(); draw(); }
    el('sheetTitle').textContent = mode === 'set' ? t().settings : mode === 'lay' ? t().layout : mode === 'bg' ? t().bg : mode === 'tiles' ? t().tiles : mode === 'topics' ? t().newsTopics : mode === 'athan' ? t().athanVoice : mode === 'upd' ? t().updates : t().srcs;
    el('hint').textContent = mode === 'set' ? t().hint : mode === 'bg' || mode === 'lay' ? t().hintBg : mode === 'tiles' ? t().hintTiles : mode === 'topics' ? t().hintTopics : mode === 'athan' ? t().hintVoice : mode === 'upd' ? (Boot.info().mode === 'off' && !S.push ? t().hintUpdOff : t().hintUpd) : t().hintSrc;
    el('rows').innerHTML = rows.map(function (r, i) { return '<div class="row' + (i === sel ? ' f' : '') + '" data-i="' + i + '">' + (r.pic || '') + '<span>' + esc(r.n) + '</span><em>' + esc(r.v) + '</em></div>'; }).join('');
    keepInView(el('view'), el('rows'), el('rows').children[sel]);
  }
  /* ---- sources: chosen through the TV's own API, shown by Samsung's viewer ---- */
  var sources = [], VIEWER = 'org.tizen.tv-viewer', plusIds = [];
  function readSources() {
    function use(info) {
      var by = {}; function add(l, on) { (l && l.length ? [].slice.call(l) : []).forEach(function (s) { if (!s || ['HDMI', 'AV', 'COMP', 'SCART', 'TV'].indexOf(s.type) < 0) return; var k = s.type + s.number, x = { raw: s, type: s.type, n: s.number, name: s.editName || '', on: on || s.signal === true }; if (!by[k] || !by[k].on && x.on) by[k] = x; }); }
      add(info.connected, true); add(info.disconnected, false); sources = Object.keys(by).map(function (k) { return by[k]; });
      if (!sources.some(function (s) { return s.type === 'HDMI'; })) [1, 2, 3].forEach(function (n) { sources.push({ raw: { type: 'HDMI', number: n }, type: 'HDMI', n: n, name: '', on: null }); });
      sources = sources.filter(function (s) { return s.type !== 'TV'; }).sort(function (x, y) { return (x.type === 'HDMI' ? 0 : 1) - (y.type === 'HDMI' ? 0 : 1) || x.n - y.n; }).concat(sources.filter(function (s) { return s.type === 'TV'; }).slice(0, 1));
      if (mode === 'src') drawPanel();
    }
    try { tizen.systeminfo.getPropertyValue('VIDEOSOURCE', use, function () { use({}); }); } catch (e) { use({}); }
  }
  function openSources() { HomeKey.diag('panel', 'opened'); mode = 'src'; sel = 0; if (!sources.length) sources = [1, 2, 3].map(function (n) { return { raw: { type: 'HDMI', number: n }, type: 'HDMI', n: n, name: '', on: null }; }); drawPanel(); readSources(); }
  function closePanel() { mode = null; focus = -1; drawPanel(); mark(); }
  /* the TV may not answer at all when it is already on that source, so carry on after a moment */
  function setSrc(s, ok, bad) { var end = false; function go(f) { return function (e) { if (!end) { end = true; clearTimeout(tm); f(e); } }; } var tm = setTimeout(go(ok), 2000); try { tizen.tvwindow.setSource(s.raw, go(ok), go(bad), 'MAIN'); } catch (e) { go(bad)(e); } }
  function toSource(s, label) {
    if (!tz()) return toast(t().prev); var bad = function () { toast(fill(t().srcFail, { a: label })); };
    function show() { HomeKey.watch('source'); try { tizen.application.launch(VIEWER, closePanel, bad); } catch (e) { bad(); } }
    if (!s) return show(); setSrc(s, show, bad);
  }
  /* TV Plus: newer sets have an app for it; on this one it is channels 4000 and up inside Samsung's TV viewer */
  function toPlus() {
    if (!tz()) return toast(t().prev); var L = t(), app = plusIds.filter(function (x) { return /standalone/i.test(x); })[0], done = false;
    function bad(e) { HomeKey.diag('plus', 'failed: ' + (e && (e.message || e.name) || e)); toast(fill(L.srcFail, { a: L.tvPlus })); }
    HomeKey.diag('plus', 'chosen');
    if (app) { HomeKey.watch('source'); try { tizen.application.launch(app, closePanel, bad); } catch (e) { bad(e); } return; }
    function show() { if (done) return; done = true; toSource(null, L.tvPlus); }
    function pick() {
      var c = tizen.tvchannel, now = null; try { now = c.getCurrentChannel(); } catch (e) {}
      if (now && now.major >= 4000) { HomeKey.diag('plus', 'on ' + now.major); return show(); }
      setTimeout(show, 3000); try { c.tune({ major: 4001, minor: 0 }, { onsuccess: function () { HomeKey.diag('plus', 'tuned 4001'); show(); }, onnosignal: show }, function (e) { HomeKey.diag('plus', 'tune: ' + (e && e.message)); show(); }); } catch (e) { HomeKey.diag('plus', 'tune: ' + e.message); show(); }
    }
    var tv = sources.filter(function (s) { return s.type === 'TV'; })[0]; if (!tv) return pick();
    setSrc(tv, pick, function (e) { HomeKey.diag('plus', 'source: ' + (e && e.message)); pick(); });
  }
  function srcRows() {
    var L = t(), tv = null, r = [];
    sources.forEach(function (s) { if (s.type === 'TV') { tv = s; return; } var port = (s.type === 'COMP' ? 'Component' : s.type) + ' ' + s.n, n = s.name && s.name.replace(/\s/g, '').toUpperCase() !== port.replace(/\s/g, '').toUpperCase() ? port + ' · ' + s.name : port; r.push({ n: n, v: s.on === null ? '' : s.on ? L.srcOn : L.srcOff, go: function (d) { if (!d) toSource(s, n); } }); });
    r.push({ n: L.liveTv, v: '', go: function (d) { if (!d) toSource(tv, L.liveTv); } }, { n: L.tvPlus, v: '', go: function (d) { if (!d) toPlus(); } }); return r;
  }
  /* ---- all apps ---- */
  var COLS = 7, grid = [], g = 0, C2 = 'https://d1oxlq5h9kq8q5.cloudfront.net/tvstore/contents/';
  var STORE = { primevideo: C2 + '3201910019365/icon_198x198_20230604091402467.png', disney: C2 + '3201901017640/icon_198x198_20240417014647928.png', internet: C2 + '3202010022079/icon_198x198_20240104061606698.png', applemusic: C2 + '3201908019041/icon_198x198_20211111105954759.png', gallery: C2 + '3201710015037/icon_198x198_20231115032952000.png' };
  APPS.forEach(function (a) { if (a.store) STORE[a.key] = a.store; });
  /* the TV's own stored picture is wrong for these, so the store picture goes first and the TV's is only the fallback */
  var STORE_FIRST = ['youtube', 'disney', 'applemusic'];
  function picList(a) { var k = norm(a.name), l = [a.icon && (/^[a-z]+:/.test(a.icon) ? a.icon : 'file://' + a.icon), STORE[k]]; if (STORE_FIRST.indexOf(k) >= 0) l.reverse(); return l.filter(Boolean); }
  function checkPics() { var r = {}; (installed || []).forEach(function (a) { if (STORE_FIRST.indexOf(norm(a.name)) < 0) return; picList(a).forEach(function (u) { var im = new Image(); function f(v) { r[a.id + ' | ' + u.slice(-70)] = v; HomeKey.diag('pics', r); } im.onload = function () { f(im.naturalWidth + 'x' + im.naturalHeight); }; im.onerror = function () { f('error'); }; im.src = u; }); }); }
  setTimeout(checkPics, 9000);
  setTimeout(function () { HomeKey.diag('env', navigator.userAgent + ' ' + window.innerWidth + 'x' + window.innerHeight); HomeKey.diag('tiles', JSON.stringify({ on: (S.tiles || []).map(function (r) { return r.name + (r.off ? ' (off)' : ''); }), all: (installed || []).map(function (x) { return x.name; }) })); }, 9500);
  function openAll() {
    if (!installed) { if (!tz()) return toast(t().prev); loadApps(); if (!installed) toast(t().noList); return; }
    if (mode !== 'all') g = 0;
    mode = 'all'; grid = installed.filter(function (a) { return a.show; });
    el('allTitle').textContent = t().all; el('allCount').textContent = fill(t().count, { n: grid.length });
    el('cells').innerHTML = grid.map(function (a, i) { var h = 0; norm(a.name).split('').forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) % 360; }); return '<div class="cell" data-i="' + i + '"><div class="pic" style="background:hsl(' + h + ',45%,32%)">' + esc(a.name.charAt(0)) + '</div><p dir="auto">' + esc(a.name) + '</p></div>'; }).join('');
    el('all').className = 'open'; markAll(); pz();
    grid.forEach(function (a, i) {
      var pic = el('cells').children[i].firstChild, list = picList(a);
      (function next(n) { if (n >= list.length) return; var im = new Image(); im.onload = function () { pic.textContent = ''; pic.style.background = 'rgba(255,255,255,.07)'; pic.appendChild(im); }; im.onerror = function () { next(n + 1); }; im.src = list[n]; })(0);
    });
  }
  function closeAll() { mode = null; el('all').className = ''; pz(); }
  function markAll() { [].forEach.call(el('cells').children, function (c, i) { c.classList.toggle('f', i === g); }); var row = Math.floor(g / COLS), rows = Math.ceil(grid.length / COLS); el('cells').style.transform = 'translateY(' + -Math.max(0, Math.min(row - 1, rows - 3)) * 268 + 'px)'; }
  function moveAll(dx, dy) { var n = g + dx + dy * COLS; if (dx && Math.floor(n / COLS) !== Math.floor(g / COLS)) return; if (dy > 0 && n >= grid.length && Math.floor(g / COLS) < Math.floor((grid.length - 1) / COLS)) n = grid.length - 1; if (n < 0 || n >= grid.length) return; g = n; markAll(); }
  function runAll() { var a = grid[g]; HomeKey.watch(a.id); try { tizen.application.launch(a.id, function () {}, function () { toast(fill(t().fail2, { a: a.name })); }); } catch (e) { toast(fill(t().fail2, { a: a.name })); } }
  function press() { if (mode === 'new') return closeNew(); if (mode === 'exit') return exitSel === 1 ? leave() : closeExit(); if (mode === 'pray') return closePray(); if (mode === 'news') return closeNews(); if (mode === 'music') return Music.select(); if (mode === 'wx') return closeWx(); if (mode === 'all') return runAll(); if (mode) return rows[sel].go(0); if (focus === -5) return pressCard(); if (focus === -3 && !musicOn()) { mode = 'music'; Music.open(S.lang, S.audioSide); pz(); return; } if (focus === -3) return Music.chipOK(); if (focus === -2) return openWx(); if (focus === -4) return openNews(); if (focus < 0) { focus = 0; mark(); return; } var A = VIS.length; if (focus < A) openApp(VIS[focus]); else if (focus === A) { mode = 'music'; Music.open(S.lang, S.audioSide); pz(); } else if (focus === A + 1) openSources(); else if (focus === A + 2) openAll(); else if (focus === A + 3) { mode = 'set'; sel = 0; drawPanel(); } else confirmExit(); }
  function back() { if (mode === 'new') return closeNew(); if (mode === 'exit') return closeExit(); if (mode === 'pray') return closePray(); if (mode === 'news') return closeNews(); if (!mode && focus === -4) { focus = -1; try { News.focus(false); } catch (e) {} mark(); return; } if (mode === 'music') { if (!Music.back()) { mode = null; Music.close(); pz(); focus = -1; mark(); } return; } if (mode === 'wx') return closeWx(); if (mode === 'all') return closeAll(); if (mode === 'lay') { S.layout = picking.was; setLay(layIdx()); mode = 'set'; sel = picking.back; drawApps(); draw(); } else if (mode === 'bg') { setBg(picking.was); mode = 'set'; sel = picking.back; draw(); } else if (mode === 'tiles' && picking.back < 0) mode = null; else if (mode === 'tiles' || mode === 'topics' || mode === 'upd') { mode = 'set'; sel = picking.back; } else if (mode === 'athan') { stopAthan(); mode = 'set'; sel = picking.back; } else if (mode) mode = null; else return confirmExit(); drawPanel(); }
  /* Button sound, three ways to make it, because TVs differ in what they let through.
     Silent while the Quran or the Athan is playing. */
  /* Every sound goes through Web Audio: on this TV <audio> elements start late or stay silent when used again and again (Q70T, Dec 2026). */
  var KC = ['click', 'soft', 'dark', 'wood', 'drop', 'felt'], kc = null, kcBuf = {}, kcAt = 0, kcLog = {};
  function kcNote(k, v) { if (kcLog[k] === v) return; kcLog[k] = v; HomeKey.diag('snd', kcLog); }
  function kcStart() {
    var C = window.AudioContext || window.webkitAudioContext; if (!C) { kcNote('web', 'none'); return false; } kc = new C();
    /* an inaudible hiss keeps the TV's sound path open, so the start of a short click is not swallowed */
    var r = kc.sampleRate, h = kc.createBuffer(1, r, r), s = kc.createBufferSource(), d = h.getChannelData(0), i; for (i = 0; i < r; i++) d[i] = (Math.random() - 0.5) * 0.0004;
    s.buffer = h; s.loop = true; s.connect(kc.destination); s.start(); KC.forEach(kcLoad); return true;
  }
  function asset(p) { return window.Boot ? Boot.url(p) : p; }                   /* an update may bring its own copy of a file */
  function kcLoad(n) {
    var x = new XMLHttpRequest(); x.open('GET', asset('sounds/' + n + '.wav')); x.responseType = 'arraybuffer'; x.onerror = function () { kcNote('loadErr', n); };
    x.onload = function () { try { if (!(x.response instanceof ArrayBuffer)) return; var q = kc.decodeAudioData(x.response, function (b) { kcBuf[n] = b; kcNote('ready', Object.keys(kcBuf).length); }, function () { kcNote('loadErr', n); }); if (q && q.catch) q.catch(function () {}); } catch (e) {} }; x.send();
  }
  function keyClick() {
    if (!S.keySnd || document.hidden) return; var n = Date.now(); if (n - kcAt < 60) return; kcAt = n;
    try {
        if (!kc && !kcStart()) return; if (kc.state !== 'running') { var p = kc.resume(); if (p && p.catch) p.catch(function (e) { kcNote('resume', String(e)); }); }
        var b = kcBuf[KC[S.keySnd - 1]]; if (!b) return; var s = kc.createBufferSource(); s.buffer = b; s.connect(kc.destination); s.start(0);
        var t0 = kc.currentTime; setTimeout(function () { kcNote('web', kc.state + ' ' + kc.sampleRate + (kc.currentTime > t0 ? ' moving' : ' stuck')); }, 400);
    } catch (e) { kcNote('err' + S.keySnd, (e.name || '') + ' ' + (e.message || e)); }
  }
  document.addEventListener('visibilitychange', function () { if (kc) try { if (document.hidden) kc.suspend(); else kc.resume(); } catch (e) {} });
  document.addEventListener('keydown', function (e) {
    var k = e.keyCode; if (!(k >= 37 && k <= 40 || k === 13 || k === 10009 || k === 27)) return;
    if (athPlaying || mode === 'pray' && k >= 37 && k <= 40) return; try { if (Music.isPlaying()) return; } catch (x) {}
    keyClick();
  });
  document.addEventListener('keydown', function (e) {
    var k = e.keyCode, dir = (k === 39 ? 1 : k === 37 ? -1 : 0) * (S.lang === 'ar' ? -1 : 1);
    if (athPlaying && mode !== 'athan') { closePray(); e.preventDefault(); return; }          /* any key silences the Athan (except while previewing voices) */
    if (k === 10252 || k === 415 || k === 19) { try { Music.key(k, e.repeat); } catch (x) {} }     /* remote media keys */
    else if (k === 417) { try { Music.next(); } catch (x) {} }
    else if (k === 412) { try { Music.prev(); } catch (x) {} }
    else if (k === 10009 || k === 27) back();
    else if (k === 13) press();
    else if (mode === 'new') return;
    else if (mode === 'pray') return;                                                         /* popup: only OK/Back act */
    else if (mode === 'wx') { if (dir) moveHour(dir); else if (k === 38) wxScroll(-1); else if (k === 40) wxScroll(1); }
    else if (mode === 'exit') { if (dir) { exitSel = dir > 0 ? 1 : 0; drawExit(); } }          /* ◀ ▶ choose Stay / Exit */
    else if (mode === 'news') { if (k === 38) newsScrollStep(-1); else if (k === 40) newsScrollStep(1); }   /* scroll the story details */
    else if (mode === 'athan' && (k === 38 || k === 40)) { stopAthan(); sel = (sel + (k === 40 ? 1 : -1) + rows.length) % rows.length; drawPanel(); }
    else if (mode === 'music') { if (k === 38) Music.move(-1); else if (k === 40) Music.move(1); else if (dir) Music.vol(dir); else return; }
    else if (mode === 'all') { if (dir || k === 38 || k === 40) moveAll(dir, k === 40 ? 1 : k === 38 ? -1 : 0); }
    else if (mode && (k === 38 || k === 40)) { sel = (sel + (k === 40 ? 1 : -1) + rows.length) % rows.length; drawPanel(); }
    else if (mode && dir) rows[sel].go(dir);
    else if (!mode && k === 38) { focus = focus === -4 ? 0 : focus >= 0 ? (gold() && CARDS.length ? -5 : musicOn() || gold() ? -3 : -2) : focus === -5 ? (wid() ? -2 : -3) : focus === -3 ? -2 : focus === -2 ? -1 : -2; mark(); }   /* Up: news→tiles→music chip→weather→release */
    else if (!mode && k === 40) { focus = wid() && focus === -2 ? -5 : wid() && focus === -3 ? 0 : focus === -2 ? (musicOn() || gold() ? -3 : 0) : focus === -3 ? (gold() && CARDS.length ? -5 : 0) : focus === -5 ? 0 : focus === -4 ? -1 : focus >= 0 ? (newsOn() ? -4 : -1) : 0; mark(); }       /* Down: weather→chip→tiles→news→release */
    else if (!mode && dir && focus === -4) { try { News.move(dir); } catch (x) {} }
    else if (!mode && dir && wid() && focus === -3 && Music.chipEnd(dir)) { focus = -5; cardAt = (dir > 0) !== (S.lang === 'ar') ? 0 : CARDS.length - 1; mark(); }   /* Widgets: audio, news and sources are one row */
    else if (!mode && dir && wid() && focus === -5 && cardAt === ((dir > 0) !== (S.lang === 'ar') ? CARDS.length - 1 : 0)) { focus = -3; mark(); }
    else if (!mode && dir && focus === -5) { cardAt = (cardAt + dir * (S.lang === 'ar' ? -1 : 1) + CARDS.length) % CARDS.length; markCards(); }
    else if (!mode && dir && focus === -3) { try { Music.chipMove(dir); } catch (x) {} }
    else if (!mode && dir) { focus = focus < 0 ? (dir > 0 ? 0 : TILES - 1) : (focus + dir + TILES) % TILES; mark(); }
    else return;
    e.preventDefault();
  });
  el('apps').addEventListener('click', function (e) { var c = e.target.closest('.app'); if (c) { focus = +c.dataset.i; mark(); press(); } });
  el('cells').addEventListener('click', function (e) { var c = e.target.closest('.cell'); if (c) { g = +c.dataset.i; markAll(); runAll(); } });
  el('rows').addEventListener('click', function (e) { var c = e.target.closest('.row'); if (c) { sel = +c.dataset.i; press(); } });
  document.querySelector('main').addEventListener('click', function (e) { if (mode || !gold()) return; var c = e.target.closest('[data-act]'), i = c ? CARDS.indexOf(c) : -1; if (i >= 0) { focus = -5; cardAt = i; mark(); pressCard(); } });
  el('weather').addEventListener('click', function () { if (!mode) openWx(); });
  el('mChip').addEventListener('click', function (e) { if (mode) return;
    if (e.target.closest('#mPrev')) { focus = -3; mark(); try { Music.prev(); } catch (x) {} return; }
    if (e.target.closest('#mNext')) { focus = -3; mark(); try { Music.next(); } catch (x) {} return; }
    if (e.target.closest('#mRep')) { focus = -3; mark(); try { Music.repeat(); } catch (x) {} return; }
    if (e.target.closest('#mBtn')) { focus = -3; mark(); try { Music.toggle(); } catch (x) {} return; }
    mode = 'music'; Music.open(S.lang, S.audioSide); pz(); });
  el('newsp').addEventListener('click', function (e) { if (e.target === el('newsp') || e.target.closest('#newsClose')) closeNews(); });
  el('exitp').addEventListener('click', function (e) { if (e.target.closest('#exitGo')) leave(); else if (e.target === el('exitp') || e.target.closest('#exitStay')) closeExit(); });
  el('wxp').addEventListener('click', function (e) { if (e.target === el('wxp') || e.target.closest('#wxClose')) closeWx(); });
  /* the app now stays alive behind other apps, so it must go quiet there */
  var hushed = false;
  document.addEventListener('visibilitychange', function () { try { if (document.hidden) { if (athPlaying) closePray(); hushed = Music.isPlaying(); if (hushed) Music.pause(); } else if (hushed) { hushed = false; Music.resume(); } } catch (e) {} });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { focus = -1; draw(); mark(); refresh(); loadApps(); awake(); applyNews(); } });

  Net.on(function (up) { draw(); if (up) refresh(); if (mode === 'upd') drawPanel(); });
  if (window.PREVIEW_WX) wx = window.PREVIEW_WX;
  try { Music.lang(S.lang); } catch (e) {}
  HomeKey.set(S.homeKey); ready = true; setupRotate(); drawApps(); draw(); awake(); applyNews();
  if (window.Boot) { var up = Boot.ready(updBusy, function () { if (mode === 'upd') drawPanel(); }), fresh = !!up.updated; setTimeout(function () { showNew(fresh); }, 2500); if (up.failed) setTimeout(function () { toast(fill(t().updBad, { v: up.failed })); }, 2500); }
  function secTick() { if (document.hidden) return; var d = ksa(now()); el('sec').textContent = ':' + pad(d.getUTCSeconds()); }
  setInterval(function () { if (document.hidden || mode || !gold()) return; if (S.layout === 'window') drawRing(); if (focus !== -5 && newsCard() && News.count() && ++newsT % 4 === 0) { newsN = (newsN + 1) % Math.min(8, News.count()); drawLay(); } }, 5000); var newsT = 0;
  News.changed(function () { newsN = 0; if (newsCard()) drawLay(); });
  if (gold()) setTimeout(function () { try { readSources(); } catch (e) {} }, 3000);
  secTick(); setInterval(secTick, 1000);                                     /* the clock's live seconds */
  setTimeout(function () { try { if (S.keySnd && !kc && !document.hidden) kcStart(); } catch (e) {} }, 700);   /* have the button sounds loaded before the first press */
  setTimeout(function () { Sky.layers(); loadApps(); refresh(); }, 60);      /* first picture first, everything else after */
  (function tick() { setTimeout(function () { if (!document.hidden) draw(); tick(); }, 60050 - now() % 60000); })();
  setInterval(function () { if (!document.hidden) refresh(); }, 20 * 60000);
})();
