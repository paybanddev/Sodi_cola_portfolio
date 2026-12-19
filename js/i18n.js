/* Copy for both languages. English mirrors the HTML; Arabic comes from Sodi's own site.
   Runs synchronously at the end of <body> so Arabic paints without a flash of English. */
(function () {
  var D = {
    en: {
      skip: 'Skip to content',
      'nav.flavours': 'Flavors', 'nav.story': 'Our story', 'nav.archive': 'Gallery', 'nav.contact': 'Contact',
      'hero.a': 'Soda is', 'hero.soda': 'Soda', 'hero.is': 'is',
      'hero.tag': 'Not your average soda. Born in Egypt. Built to stand out.',
      'hero.sticker': 'Born in Egypt',
      'hero.scroll': 'Scroll',
      'cta.flavours': 'Explore flavors', 'cta.archive': 'View gallery', 'cta.reach': 'Reach out',
      tapeA: ['Soda is Sodi', 'Not your average', 'Born in Egypt', 'Zero compromises', 'Crafted bold', 'Dark enough to stand out'],
      tapeB: ['Bold enough to be remembered', 'Soda for the new generation', 'Built different', 'Absolute altitude'],
      'man.eyebrow': 'Bold enough to stand out',
      'man.lead': 'In a market built on legacy, we chose <mark>boldness.</mark>',
      'man.rest': 'Sodi is the new standard of premium refreshment.',
      'fact.1': 'Born in Egypt', 'fact.2': 'Zero compromises', 'fact.3': 'Absolute altitude',
      'man.text': 'In a market built on legacy, we chose <em class="u">boldness.</em> Sodi is the new standard of premium refreshment. Zero compromises. Absolute altitude.',
      'shift.title': 'The line-up',
      'f.cola.short': 'Cola', 'f.zero.short': 'Zero', 'f.lemon.short': 'Lemon', 'f.orange.short': 'Orange',
      'f.cola': 'Sodi Cola', 'f.cola.line': 'The dark classic. Unapologetic flavor.',
      'f.zero': 'Sodi Cola Zero', 'f.zero.line': 'Maximum impact. Zero sugar.',
      'f.lemon': 'Sodi Lemon', 'f.lemon.line': 'Electric citrus energy.',
      'f.orange': 'Sodi Orange', 'f.orange.line': 'Deep bold citrus crush.',
      'fmt.can': '330ml can', 'fmt.pet': '400ml PET bottle',
      'story.eyebrow': 'Altitude', 'story.t1': 'A new era', 'story.t2': 'of Sodi',
      'story.lead': 'Sodi was born in Egypt — not to follow the rule, but to rewrite it.',
      'story.p1': 'In a market built on legacy, we chose boldness. In a world of average, we chose attitude. This is soda for the new generation.',
      'story.p2': 'Dark enough to stand out. Bold enough to be remembered.',
      'stat.flavours': 'Flavors', 'stat.formats': 'Formats', 'stat.comp': 'Compromises', 'stat.alt': 'Altitude',
      'p1.t': 'Crafted bold', 'p1.d': 'Every flavor profile is engineered for maximum impact. No subtlety, no apologies.',
      'p2.t': 'Born Egyptian', 'p2.d': 'Rooted in a culture of rich history, built for a global future. Authentic power from the streets of Cairo.',
      'p3.t': 'Built different', 'p3.d': 'From the matte finish of our cans to the intense carbonation of our pour. Everything is intentional.',
      'founder.role': 'Founder & visionary', 'founder.name': 'Adam Karrar', 'founder.eyebrow': 'The mind behind Sodi',
      'founder.bioHtml': 'Adam built this brand from the ground up — a relentless belief that Egypt deserves <mark>a soda brand the world would fear.</mark>',
      'trait.1': 'Bold', 'trait.2': 'Calculated', 'trait.3': 'Unapologetic',
      'founder.bio': 'The mind behind Sodi. Adam built this brand from the ground up — a relentless belief that Egypt deserves a soda brand the world would fear. Bold, calculated, unapologetic.',
      'arc.title': 'Gallery', 'arc.sub': 'Every can. Every bottle. Every flavor.',
      'arc.hint': 'Grab one. Throw it.', 'arc.hintTouch': 'Tap one. Watch it pop.', 'arc.shuffle': 'Shake the fridge',
      'c.t1': 'Reach', 'c.t2': 'out', 'c.sub': 'Built in Egypt. Made for the world.',
      'c.where': 'Where', 'c.city': 'Cairo, Egypt', 'c.mail': 'Email', 'c.social': 'Follow',
      'c.name': 'Name', 'c.email': 'Email', 'c.msg': 'Message',
      'c.connect': 'Connect with us', 'c.note': 'Opens your email app, addressed to our team.', 'f.explore': 'Explore', 'f.connect': 'Connect', 'founder.scrawl': 'Bold. Calculated. Unapologetic.', 'c.sentDone': 'Cracked open. Check your mail app.',
      'c.err': 'Fill in all three — we want to hear you properly.', 'c.send': 'Send it', 'c.sent': 'Opening your mail app…',
      'f.line': 'Built in Egypt. Made for the world. Not your average soda.',
      'f.rights': 'All rights reserved.', 'f.privacy': 'Privacy policy', 'f.terms': 'Terms of service',
      cursorDrag: 'Throw', cursorTilt: 'Tilt', prev: 'Previous', next: 'Next',
      langLabel: 'التبديل إلى العربية', langShort: 'عربي',
      title: 'Sodi — Soda is Sodi. Not your average soda, born in Egypt.'
    },
    ar: {
      skip: 'تخطَّ إلى المحتوى',
      'nav.flavours': 'النكهات', 'nav.story': 'قصتنا', 'nav.archive': 'المعرض', 'nav.contact': 'تواصل',
      'hero.a': 'صودا هي', 'hero.soda': 'صودا', 'hero.is': 'هي',
      'hero.tag': 'ليست مشروبًا عاديًا. وُلدت في مصر. صُنعت للتميز.',
      'hero.sticker': 'وُلدت في مصر',
      'hero.scroll': 'مرر',
      'cta.flavours': 'اكتشف النكهات', 'cta.archive': 'شاهد المعرض', 'cta.reach': 'تواصل معنا',
      tapeA: ['صودا هي صودي', 'ليست للجميع', 'وُلدت في مصر', 'صفر تنازلات', 'مصنوعة بجرأة', 'مظلمة بما يكفي للتميز'],
      tapeB: ['جريئة بما يكفي لتُحفر في الذاكرة', 'صودي لجيلٍ جديد', 'مختلفة بطبعها', 'ارتفاع مطلق'],
      'man.eyebrow': 'جريئة بما يكفي للتميز',
      'man.lead': 'في سوق مبني على الإرث والتقليد، اخترنا <mark>الجرأة.</mark>',
      'man.rest': 'صودي هي المعيار الجديد للانتعاش الفاخر.',
      'fact.1': 'وُلدت في مصر', 'fact.2': 'صفر تنازلات', 'fact.3': 'ارتفاع مطلق',
      'man.text': 'في سوق مبني على الإرث والتقليد، اخترنا <em class="u">الجرأة.</em> صودي هي المعيار الجديد للانتعاش الفاخر. صفر تنازلات. ارتفاع مطلق.',
      'shift.title': 'التشكيلة',
      'f.cola.short': 'كولا', 'f.zero.short': 'زيرو', 'f.lemon.short': 'ليمون', 'f.orange.short': 'برتقال',
      'f.cola': 'صودي كولا', 'f.cola.line': 'الكلاسيك المظلم. نكهة بلا اعتذار.',
      'f.zero': 'صودي كولا زيرو', 'f.zero.line': 'تأثير أقصى. بدون سكر.',
      'f.lemon': 'صودي ليمون', 'f.lemon.line': 'طاقة حمضية كهربائية.',
      'f.orange': 'صودي برتقال', 'f.orange.line': 'برتقال جريء وعميق.',
      'fmt.can': 'علبة 330 مل', 'fmt.pet': 'زجاجة PET 400 مل',
      'story.eyebrow': 'ارتفاع', 'story.t1': 'عهد جديد', 'story.t2': 'لصودي',
      'story.lead': 'وُلدت صودي في مصر — ليس لتتبع القاعدة، بل لتعيد كتابتها.',
      'story.p1': 'في سوق مبني على الإرث، اخترنا الجرأة. في عالم مليء بالعادي، اخترنا الأسلوب. هذا صودي لجيلٍ جديدٍ.',
      'story.p2': 'مظلم بما يكفي للتميز. جريء بما يكفي ليُحفر في الذاكرة.',
      'stat.flavours': 'نكهات', 'stat.formats': 'أحجام', 'stat.comp': 'تنازلات', 'stat.alt': 'ارتفاع',
      'p1.t': 'مصنوعة بجرأة', 'p1.d': 'كل نكهة مصممة لأقصى تأثير. لا مجاملات، لا اعتذارات.',
      'p2.t': 'مولودة مصرية', 'p2.d': 'متجذرة في حضارة غنية، مبنية لمستقبل عالمي. قوة أصيلة من شوارع القاهرة.',
      'p3.t': 'مختلفة بطبعها', 'p3.d': 'من الطلاء المطفي للعلب إلى شدة الفوران عند السكب. كل شيء مقصود.',
      'founder.role': 'المؤسس والرؤيوي', 'founder.name': 'آدم كرار', 'founder.eyebrow': 'العقل وراء صودي',
      'founder.bioHtml': 'بنى آدم هذه العلامة من الصفر — إيمان راسخ بأن مصر تستحق <mark>مشروبًا يهابه العالم.</mark>',
      'trait.1': 'جريء', 'trait.2': 'محسوب', 'trait.3': 'لا يعتذر',
      'founder.bio': 'العقل وراء صودي. بنى آدم هذه العلامة من الصفر — إيمان راسخ بأن مصر تستحق مشروبًا يهابه العالم. جريء، محسوب، لا يعتذر.',
      'arc.title': 'المعرض', 'arc.sub': 'كل علبة. كل زجاجة. كل نكهة.',
      'arc.hint': 'امسك واحدة وارمِها.', 'arc.hintTouch': 'المس واحدة وشوف الفوران.', 'arc.shuffle': 'هزّ الثلاجة',
      'c.t1': 'تواصل', 'c.t2': 'معنا', 'c.sub': 'صُنعت في مصر. للعالم كله.',
      'c.where': 'المكان', 'c.city': 'القاهرة، مصر', 'c.mail': 'البريد', 'c.social': 'تابعنا',
      'c.name': 'الاسم', 'c.email': 'البريد الإلكتروني', 'c.msg': 'الرسالة',
      'concept': 'تصميم مقترح — ليس موقع صودي الرسمي', 'c.connect': 'تواصل معنا', 'c.note': 'يفتح تطبيق البريد لديك موجّهًا إلى فريقنا.', 'f.explore': 'استكشف', 'f.connect': 'تواصل', 'founder.scrawl': 'جريء. محسوب. لا يعتذر.', 'c.sentDone': 'اتفتحت! شوف تطبيق البريد.',
      'c.err': 'املأ الخانات الثلاث — نريد أن نسمعك جيدًا.', 'c.send': 'أرسل', 'c.sent': 'جارٍ فتح البريد…',
      'f.line': 'صُنعت في مصر. للعالم كله. ليست مشروبًا عاديًا.',
      'f.rights': 'جميع الحقوق محفوظة.', 'f.privacy': 'سياسة الخصوصية', 'f.terms': 'شروط الخدمة',
      cursorDrag: 'ارمِ', cursorTilt: 'حرّك', prev: 'السابق', next: 'التالي',
      langLabel: 'Switch to English', langShort: 'EN',
      title: 'صودي — صودا هي صودي. ليست مشروبًا عاديًا، وُلدت في مصر.'
    }
  };

  var hash = location.hash.replace('#', '');
  var lang = hash === 'ar' ? 'ar' : hash === 'en' ? 'en' : (new URLSearchParams(location.search).get('lang') === 'ar' ? 'ar' : 'en');
  var t = D[lang];
  window.SODI = { lang: lang, t: t };

  var html = document.documentElement;
  html.lang = lang;
  html.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.title = t.title;

  if (lang !== 'en') {
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var v = t[el.getAttribute('data-i18n')];
      if (v != null) el.textContent = v;
    });
    document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      var v = t[el.getAttribute('data-i18n-html')];
      if (v != null) el.innerHTML = v;
    });
  }

  var otherLang = lang === 'ar' ? 'en' : 'ar';
  var other = D[otherLang];

  // Twins: the same line in the other language, so both scripts live in the design.
  document.querySelectorAll('[data-twin]').forEach(function (el) {
    var v = other[el.getAttribute('data-twin')];
    if (v != null) { el.textContent = v; el.lang = otherLang; }
  });

  // Tapes: tape B mixes in the other language. Enough copies to loop seamlessly.
  document.querySelectorAll('[data-i18n-tape]').forEach(function (track) {
    var isA = track.getAttribute('data-i18n-tape') === 'a';
    var html = '';
    if (isA) {
      html = t.tapeA.map(function (w) { return '<span>' + w + '</span>'; }).join('');
    } else {
      t.tapeB.forEach(function (w, i) {
        html += '<span>' + w + '</span>';
        if (other.tapeA[i]) html += '<span class="tw" lang="' + otherLang + '">' + other.tapeA[i] + '</span>';
      });
    }
    track.innerHTML = html + html + html + html;
  });

  var btn = document.querySelector('[data-lang-toggle]');
  if (btn) {
    btn.setAttribute('aria-label', t.langLabel);
    btn.querySelector('span').textContent = t.langShort;
  }
})();
