/* Copy for both languages. English mirrors the HTML.
   Runs at the end of <body> so Arabic paints without a flash of English; SODI.use(lang) switches live. */
(function () {
  var D = {
    en: {
      tapeA: ['Sip it.. Love it', 'New, not secondary', 'Naturally bold', 'Dare to try', 'Born in Egypt'],
      tapeB: ['Different flavors. Same attitude', 'Unapologetically you', 'A little more fizz', 'Made in Egypt'],
      'f.cola': 'Cola', 'f.zero': 'Zero Cola', 'f.orange': 'Orange', 'f.lemon': 'Lemon',
      'con.opened': 'Your email app should be open now. If nothing happened, write to management@sodicola.com.',
      'con.hello': 'Hello Sodi, from ',
      langLabel: 'التبديل إلى العربية', langShort: 'عربي',
      title: 'Sodi — Sip it.. Love it'
    },
    ar: {
      skip: 'روح للمحتوى',
      'nav.flavours': 'الطعم', 'nav.attitude': 'الشخصية', 'nav.sizes': 'الأحجام', 'nav.founder': 'المؤسس', 'nav.contact': 'كلمنا',
      'hero.a': 'دوقها..', 'hero.b': 'حبها',
      'hero.lead': 'انتعاش بفوران زيادة شوية.',
      'cta.flavours': 'شوف الطعم', 'cta.open': 'افتحها',
      's1.t': 'لفّ. تسسس. يلا.', 's1.d': 'لفة واحدة وتصحى.',
      's2.t': 'كلها زوايا.', 's2.d': 'الإزازة مضلعة زي شكل الليبل بالظبط.',
      's3.t': 'مستحيل متشوفهاش.', 's3.d': 'مايلة لقدام وبإطار أسود، على وش كل إزازة.',
      's4.t': 'دايمًا ساقع.', 's4.d': 'مكعب التلج بتاعنا على كل ليبل. فرحان، قلقان أو متعصب، حسب اليوم.',
      's5.t': 'مفيش حاجة مستخبية.', 's5.a': 'سعر حراري و', 's5.b': 'جرام سكر في كل 100 مل. صنع في مصر.',
      's6.t': 'صبّ بقى.', 's6.d': 'مع صحابك، مع الأكل، أو وإنت في السكة.',
      'sea.p': 'طعم تعرفه، طاقة كتير، وشخصية لوحدها. صودي هنا عشان يدي لكل يوم شرارة جديدة.', 'sea.drop': 'ارمي مكعب تلج',
      'flv.note': 'لكل 100 مل.',
      tapeA: ['دوقها.. حبها', 'جديد، مش بديل', 'جريء بطبعه', 'اتجرأ وجرّب', 'اتولد في مصر'],
      tapeB: ['طعم مختلف. نفس الشخصية', 'من غير لف ودوران', 'فوران زيادة شوية', 'صنع في مصر'],
      'pour.t': 'أكتر من مجرد مشروب غازي.',
      'flv.t': 'طعم مختلف. نفس الشخصية.',
      'f.cola': 'كولا', 'f.zero': 'زيرو كولا', 'f.orange': 'برتقال', 'f.lemon': 'ليمون',
      'f.cola.line': 'الكلاسيك الغامق. طعم من غير اعتذار.',
      'f.zero.line': 'أقصى تأثير. من غير سكر.',
      'f.orange.line': 'برتقال جريء للآخر.',
      'f.lemon.line': 'طاقة ليمون بتكهرب.',
      'fact.kcal': 'سعر حراري', 'fact.sugar': 'سكر',
      'size.can': 'كانز 330 مل', 'size.pet': '400 مل', 'size.litre': '1 لتر', 'size.petlong': 'إزازة 400 مل', 'size.litrelong': 'إزازة 1 لتر',
      'man.text': 'في حاجات بطبيعتها مبتعرفش تبقى هادية. مش بتعرف تعدّي من غير ما تلفت النظر. في سوق الناس فيه متعودة على اختيارات معينة، أسهل حاجة إننا نقدم نفسنا كبديل. لكن أجرأ حاجة إننا ندخل السوق كالاختيار الأول.',
      'a1.t': 'جديد، مش بديل.', 'a1.d': 'جديد.. بس مش جاي ياخد دور. جاي يعمل لنفسه دور.',
      'a2.t': 'جريء بطبعه.', 'a2.d': 'الفوران مش مجرد صفة. ده شخصية.',
      'a3.t': 'اتجرأ وجرّب.', 'a3.d': 'بقالك سنين بتطلب نفس المشروب. إدّي المعتاد إجازة النهارده.',
      'a4.t': 'إنت، من غير اعتذار.', 'a4.d': 'لبسك، مزيكتك، هوايتك الغريبة. من غير لف ودوران، دوّر على اللي شبهك.',
      'siz.t': 'لكل لحظة صودي.',
      'siz.p': 'اختار الحجم اللي يناسب لحظتك. دوس على أي واحدة وغيّر طعمها.',
      'siz.can': 'وإنت في السكة', 'siz.pet': 'بريك وصحاب', 'siz.litre': 'للسفرة كلها',
      'fnd.name': 'آدم كرار', 'fnd.role': 'المؤسس وصاحب الرؤية',
      'fnd.bio': 'آدم بنى البراند ده من الصفر، بإيمان إن مصر تستحق مشروب غازي العالم كله يعمله حساب.',
      'con.t': 'قول حاجة.',
      'con.p': 'عايز تبيع صودي، أو تعمل معانا حاجة، أو عندك رأي جريء؟ اكتب لفريقنا في القاهرة.',
      'con.hot': 'الخط الساخن',
      'con.name': 'الاسم', 'con.email': 'الإيميل', 'con.msg': 'الرسالة',
      'con.err': 'املا التلات خانات بإيميل صحيح عشان نعرف نرد عليك.',
      'con.send': 'افتح في تطبيق الإيميل', 'con.note': 'هيفتح تطبيق الإيميل عندك والرسالة جاهزة للإرسال.',
      'con.opened': 'المفروض تطبيق الإيميل فتح دلوقتي. لو محصلش حاجة، اكتب لنا على management@sodicola.com.',
      'con.hello': 'أهلاً صودي، من ',
      'ftr.rights': 'كل الحقوق محفوظة.', 'ftr.privacy': 'سياسة الخصوصية', 'ftr.terms': 'شروط الخدمة',
      langLabel: 'Switch to English', langShort: 'EN',
      title: 'صودي — دوقها.. حبها'
    }
  };

  var hash = location.hash.replace('#', '');
  var stored = null;
  try { stored = sessionStorage.getItem('sodi-lang'); } catch (e) {}
  // #ar / #en choose the language; a section link such as #sizes keeps the current one.
  var lang = hash === 'ar' || hash === 'en' ? hash : (stored === 'ar' ? 'ar' : 'en');
  // The HTML is English: remember it, so the page can switch back and forth without reloading.
  var texts = [].map.call(document.querySelectorAll('[data-i18n]'), function (el) { return { el: el, k: el.getAttribute('data-i18n'), en: el.textContent }; });
  var labels = [].map.call(document.querySelectorAll('[data-i18n-label]'), function (el) { return { el: el, k: el.getAttribute('data-i18n-label'), en: el.getAttribute('aria-label') }; });
  var html = document.documentElement, btn = document.querySelector('[data-lang-toggle]');
  var S = window.SODI = { lang: 'en', t: D.en, use: use };

  function use(next) {
    var t = D[next], first = !S.done;
    S.lang = next; S.t = t; S.done = true;
    try { sessionStorage.setItem('sodi-lang', next); } catch (e) {}
    html.lang = next; html.dir = next === 'ar' ? 'rtl' : 'ltr'; document.title = t.title;
    if (!first || next !== 'en') {
      texts.forEach(function (x) { x.el.textContent = next === 'en' || t[x.k] == null ? x.en : t[x.k]; });
      labels.forEach(function (x) { x.el.setAttribute('aria-label', next === 'en' || t[x.k] == null ? x.en : t[x.k]); });
    }
    // Marquee tapes: four copies so the loop is seamless.
    document.querySelectorAll('[data-i18n-tape]').forEach(function (track) {
      var words = track.getAttribute('data-i18n-tape') === 'a' ? t.tapeA : t.tapeB;
      var one = words.map(function (w) { return '<span>' + w + '</span><i></i>'; }).join('');
      track.innerHTML = one + one + one + one;
    });
    btn.setAttribute('aria-label', t.langLabel);
    btn.querySelector('span').textContent = t.langShort;
  }
  use(lang);
})();
