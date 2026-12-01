// jamaulford.com interactions
(function () {
  var body = document.body;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Menu
  var burger = document.querySelector('.burger');
  if (burger) {
    burger.addEventListener('click', function () {
      var open = body.classList.toggle('menu-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.querySelectorAll('.menu a').forEach(function (a) {
      a.addEventListener('click', function () { body.classList.remove('menu-open'); });
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') body.classList.remove('menu-open'); });
  }

  // Carousels: arrows and dots
  document.querySelectorAll('[data-carousel]').forEach(function (box) {
    var track = box.querySelector('.track');
    var prev = box.querySelector('[data-prev]');
    var next = box.querySelector('[data-next]');
    var dots = box.querySelector('.dots');
    var items = track.children;
    function step() { return items[0] ? items[0].getBoundingClientRect().width + 14 : 300; }
    if (prev) prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: 'smooth' }); });
    if (next) next.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: 'smooth' }); });
    if (dots) {
      for (var i = 0; i < items.length; i++) dots.appendChild(document.createElement('i'));
      var update = function () {
        var idx = Math.round(track.scrollLeft / step());
        var max = track.scrollWidth - track.clientWidth;
        if (track.scrollLeft >= max - 4) idx = items.length - 1;
        Array.prototype.forEach.call(dots.children, function (d, n) { d.classList.toggle('on', n === idx); });
      };
      track.addEventListener('scroll', function () { requestAnimationFrame(update); }, { passive: true });
      update();
    }
  });

  // Quote band: switch quotes, rotate on its own
  var qText = document.querySelector('.quote-text');
  var people = document.querySelectorAll('.person');
  if (qText && people.length) {
    var current = 0, timer;
    var show = function (i) {
      current = i;
      qText.classList.add('swap');
      setTimeout(function () {
        qText.textContent = '“' + people[i].getAttribute('data-quote') + '”';
        qText.classList.remove('swap');
      }, 300);
      people.forEach(function (p, n) { p.classList.toggle('on', n === i); });
    };
    var start = function () {
      clearInterval(timer);
      if (!reduce) timer = setInterval(function () { show((current + 1) % people.length); }, 7000);
    };
    people.forEach(function (p, i) { p.addEventListener('click', function () { show(i); start(); }); });
    show(0); start();
  }

  // Video reviews: tap to play with sound, only one at a time
  var reviews = document.querySelectorAll('.review');
  reviews.forEach(function (r) {
    var v = r.querySelector('video');
    var box = r.querySelector('.vid');
    box.addEventListener('click', function () {
      if (r.classList.contains('playing')) return;
      reviews.forEach(function (o) {
        if (o !== r) { var ov = o.querySelector('video'); ov.pause(); ov.removeAttribute('controls'); o.classList.remove('playing'); }
      });
      r.classList.add('playing');
      v.setAttribute('controls', '');
      v.muted = false;
      v.play();
    });
    v.addEventListener('ended', function () { r.classList.remove('playing'); v.removeAttribute('controls'); v.load(); });
  });

  // Fade sections up as they arrive
  var targets = document.querySelectorAll('[data-reveal], [data-reveal-kids] > *, .page > p, .page section > *');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    targets.forEach(function (el) {
      var parent = el.parentNode;
      if (parent && parent.hasAttribute && parent.hasAttribute('data-reveal-kids')) {
        el.style.setProperty('--d', (Math.min(Array.prototype.indexOf.call(parent.children, el), 6) * 0.08) + 's');
      }
      el.classList.add('reveal');
      io.observe(el);
    });
  }

  // Method list lights up word by word as you scroll past
  var steps = document.querySelectorAll('.method li');
  if (steps.length) {
    var light = function () {
      var mid = window.innerHeight * 0.55, best = null, dist = 1e9;
      steps.forEach(function (li) {
        var r = li.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - mid);
        if (d < dist) { dist = d; best = li; }
      });
      steps.forEach(function (li) { li.classList.toggle('lit', li === best); });
    };
    window.addEventListener('scroll', function () { requestAnimationFrame(light); }, { passive: true });
    light();
  }

  // Slow drift on the big statement photo
  var stImg = document.querySelector('.statement img');
  if (stImg && !reduce) {
    window.addEventListener('scroll', function () {
      requestAnimationFrame(function () {
        var r = stImg.parentNode.getBoundingClientRect();
        var p = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
        stImg.style.transform = 'translateY(' + (p * -50).toFixed(1) + 'px)';
      });
    }, { passive: true });
  }

  requestAnimationFrame(function () { requestAnimationFrame(function () { body.classList.add('ready'); }); });
})();
