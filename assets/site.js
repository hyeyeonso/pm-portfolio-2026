(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* 다른 쪽에서 #주소로 들어오면 그 자리로 바로 가고(미끄러지지 않게), 보이는 내용은 바로 보여 줌.
     부드러운 스크롤은 쪽 안에서 목차를 누를 때만 */
  var root = document.documentElement;
  if (location.hash) root.classList.add('jump');
  addEventListener('load', function () {
    setTimeout(function () {
      root.classList.add('smooth');
      requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.remove('jump'); }); });
    }, 80);
  });

  /* 1. 화면에 들어오면 나타나기 */
  var targets = [].slice.call(document.querySelectorAll('.rv, [data-watch]'));
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0, rootMargin: '0px 0px -20% 0px' });
    targets.forEach(function (t) { io.observe(t); });
    /* 화면 아래 20%에 걸린 채 멈춘 것(이미 화면 안에 있는 것)만 잠시 뒤 보여 주고,
       화면 밖에 있는 것은 그대로 두어 내려갈 때 나타나게 함. 맨 아래까지 내리면 남은 것을 모두 보여 줌 */
    function show(list) { list.forEach(function (t) { if (!t.classList.contains('in')) { t.classList.add('in'); io.unobserve(t); } }); }
    function settle() {
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) return show(targets);
      show(targets.filter(function (t) { var r = t.getBoundingClientRect(); return r.top < innerHeight - 24 && r.bottom > 0; }));
    }
    var st = 0;
    addEventListener('scroll', function () { clearTimeout(st); st = setTimeout(settle, 450); }, { passive: true });
    addEventListener('load', function () { settle(); setTimeout(settle, 60); });
  } else targets.forEach(function (t) { t.classList.add('in'); });

  /* 2. BEFORE / AFTER 전환 (←, → 키로도) */
  [].forEach.call(document.querySelectorAll('.cmp'), function (c) {
    var tabs = [].slice.call(c.querySelectorAll('[role="tab"]'));
    function set(to, focus) {
      c.dataset.state = to;
      if (to === 'after') c.setAttribute('data-seen', '');
      tabs.forEach(function (t) { var on = t.dataset.to === to; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
    }
    tabs.forEach(function (t) {
      t.addEventListener('click', function () { set(t.dataset.to); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); set(t.dataset.to === 'before' ? 'after' : 'before', true); }
      });
    });
    set('before');
  });

  /* 3. 목차 표시 + 읽은 만큼 막대 */
  var links = [].slice.call(document.querySelectorAll('.toc a'));
  var secs = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  var bar = document.getElementById('bar'), tocBox = document.querySelector('.toc');
  if (!bar) bar = { style: {} };
  var last = -1;
  function track() {
    var y = innerHeight * 0.35, idx = -1;
    secs.forEach(function (s, i) { if (s.getBoundingClientRect().top <= y) idx = i; });
    if (idx !== last) {
      last = idx;
      links.forEach(function (a, i) { a.classList.toggle('on', i === idx); if (i === idx) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      if (idx >= 0 && tocBox) { var a = links[idx]; tocBox.scrollTo({ left: a.offsetLeft - 24, behavior: reduce ? 'auto' : 'smooth' }); }
    }
    var max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, scrollY / max) : 0) + ')';
  }
  var tk = false;
  addEventListener('scroll', function () { if (!tk) { tk = true; requestAnimationFrame(function () { tk = false; track(); }); } }, { passive: true });
  addEventListener('resize', track); track();

  /* 3-1. 아래로 내리면 맨 윗줄 숨김, 위로 올리면 다시 보임 */
  var top = document.querySelector('.top'), lastY = scrollY, hold = 0;
  if (top) {
    addEventListener('scroll', function () {
      var y = scrollY, dy = y - lastY;
      if (y < 80) top.classList.remove('tuck');
      else if (Date.now() < hold) { top.classList.add('tuck'); hold = Math.max(hold, Date.now() + 250); }
      else if (dy > 6) top.classList.add('tuck');
      else if (dy < -6) top.classList.remove('tuck');
      if (Math.abs(dy) > 6 || y < 80) lastY = y;
    }, { passive: true });
    /* 목차를 눌러 이동할 때는 윗줄을 숨긴 채로 두어 제목이 가리지 않게 */
    [].forEach.call(document.querySelectorAll('a[href^="#"]'), function (a) {
      a.addEventListener('click', function () { hold = Date.now() + 1200; top.classList.add('tuck'); });
    });
    if (scrollY > 80) top.classList.add('tuck');
    addEventListener('load', function () { lastY = scrollY; if (scrollY > 80) top.classList.add('tuck'); });
  }

  /* 5. 권한 표: 등급을 고르면 그 열만 강조 */
  [].forEach.call(document.querySelectorAll('[data-mx]'), function (box) {
    var tbl = box.querySelector('.mx'), bs = [].slice.call(box.querySelectorAll('[data-col]'));
    bs.forEach(function (b) {
      b.addEventListener('click', function () {
        var on = b.getAttribute('aria-pressed') !== 'true';
        bs.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        if (on) { b.setAttribute('aria-pressed', 'true'); tbl.dataset.col = b.dataset.col; } else tbl.removeAttribute('data-col');
      });
    });
  });
})();
