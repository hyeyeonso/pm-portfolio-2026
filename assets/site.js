// 목차: 지금 보고 있는 구역 표시
(function () {
  var links = Array.prototype.slice.call(document.querySelectorAll('.toc a'));
  if (!links.length || !('IntersectionObserver' in window)) return;
  var map = {};
  links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      links.forEach(function (a) { a.classList.remove('on'); });
      var a = map[e.target.id];
      if (a) {
        a.classList.add('on');
        // 목차 줄만 가로로 옮긴다(페이지 스크롤을 멈추지 않게 scrollIntoView는 쓰지 않음)
        var t = a.parentNode, l = a.offsetLeft - t.offsetLeft;
        if (l < t.scrollLeft || l + a.offsetWidth > t.scrollLeft + t.clientWidth) t.scrollLeft = l - 20;
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  Object.keys(map).forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
})();

// 스크롤하면 구역 안 덩어리가 차례로 나타나기
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var blocks = [];
  document.querySelectorAll('main .wrap').forEach(function (w) {
    var i = 0;
    Array.prototype.forEach.call(w.children, function (c) {
      c.classList.add('rv'); c.style.setProperty('--d', Math.min(i++, 5) * 0.08 + 's'); blocks.push(c);
    });
  });
  if (reduce || !('IntersectionObserver' in window)) { blocks.forEach(function (b) { b.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  blocks.forEach(function (b) { io.observe(b); });
  // 목차·링크로 이동할 땐 도착한 구역을 바로 보여 준다
  function reveal(id) {
    var s = id && document.getElementById(id); if (!s) return;
    document.documentElement.classList.add('jump');
    s.querySelectorAll('.rv').forEach(function (b) { b.classList.add('in'); io.unobserve(b); });
    setTimeout(function () { document.documentElement.classList.remove('jump'); }, 50);
  }
  reveal(location.hash.slice(1));
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]'); if (a) reveal(a.getAttribute('href').slice(1));
  });
})();
