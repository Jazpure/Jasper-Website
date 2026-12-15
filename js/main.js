/* Arriving on a #section link: land on it straight away, then turn on smooth
   scrolling for clicks within the page. (Smooth scrolling during page load
   makes some browsers skip the jump.) */
(function () {
  var root = document.documentElement;
  if (location.hash.length > 1 && !window.scrollY) {
    var target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) target.scrollIntoView();
  }
  window.addEventListener('load', function () {
    requestAnimationFrame(function () { root.classList.add('smooth'); });
  });
})();

(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = window.matchMedia('(hover: hover)').matches;

  /* Background video. iOS in Low Power Mode won't autoplay a <video>, and draws a play
     button over it that does nothing here. Safari will still play the same file as an
     <img> (it treats an MP4 there like a GIF), so swap to that: the still frame shows
     straight away and the moving one takes over once it has loaded. Browsers that can't
     show video in an <img> keep the still frame, and so does anyone who asks for less
     motion. */
  var video = document.querySelector('video.stage-bg');
  function swapOut(animate) {
    if (!video || !video.parentNode) return;
    var files = [video.currentSrc].concat([].map.call(video.querySelectorAll('source'), function (s) { return s.src; }))
      .filter(function (f, i, all) { return f && all.indexOf(f) === i; });   // the one this browser chose first
    var img = document.createElement('img');
    img.className = video.className;
    img.src = video.getAttribute('poster');
    img.alt = '';
    img.setAttribute('aria-hidden', 'true');
    video.parentNode.insertBefore(img, video);
    video.pause();
    while (video.firstChild) video.removeChild(video.firstChild);
    video.removeAttribute('src');
    video.load();                                  // stops the <video>'s own download
    video.parentNode.removeChild(video);
    if (!animate) return;
    (function next() {
      var f = files.shift();
      if (!f) return;
      var probe = new Image();
      probe.onload = function () { img.src = f; };
      probe.onerror = next;
      probe.src = f;
    })();
  }
  if (video) {
    if (reduce) swapOut(false);
    else {
      var playing = video.play();
      if (playing && playing.catch) playing.catch(function (err) {
        if (!err || err.name !== 'AbortError') swapOut(true);   // autoplay refused, or no playable file
      });
    }
  }

  /* Hovering an image lights its project in the nav, and the other way round. */
  var byProject = {};
  document.querySelectorAll('[data-project]').forEach(function (el) {
    (byProject[el.dataset.project] = byProject[el.dataset.project] || []).push(el);
  });

  function light(key, on) {
    (byProject[key] || []).forEach(function (el) {
      el.classList.toggle('is-lit', on);
      var tag = el.querySelector('.tag');
      if (tag) on ? typeOut(tag) : resetTag(tag);
    });
  }

  /* The project label types itself out, one Courier character at a time. */
  function typeOut(tag) {
    if (!canHover || reduce || tag._typing) return;
    var text = tag.dataset.text, numEnd = text.indexOf(' '), i = 0;
    tag._typing = setInterval(function () {
      i++;
      tag.innerHTML = '<span class="tag-num">' + esc(text.slice(0, Math.min(i, numEnd))) + '</span>' +
                      esc(text.slice(numEnd, Math.max(i, numEnd))) +
                      '<span class="tag-rest">' + esc(text.slice(i)) + '</span>';
      if (i >= text.length) { clearInterval(tag._typing); tag._typing = 0; }
    }, 22);
  }
  function resetTag(tag) {
    if (tag._typing) { clearInterval(tag._typing); tag._typing = 0; }
    var text = tag.dataset.text, numEnd = text.indexOf(' ');
    tag.innerHTML = '<span class="tag-num">' + esc(text.slice(0, numEnd)) + '</span>' + esc(text.slice(numEnd));
  }
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  Object.keys(byProject).forEach(function (key) {
    byProject[key].forEach(function (el) {
      el.addEventListener('mouseenter', function () { light(key, true); });
      el.addEventListener('mouseleave', function () { light(key, false); });
      el.addEventListener('focus', function () { light(key, true); });
      el.addEventListener('blur', function () { light(key, false); });
    });
  });
})();

/* Nav: "work" folds the project list away. When it is opened by hand the
   lines drop in one after another (pages that start open skip this). */
(function () {
  var work = document.querySelector('.nav-work');
  if (!work || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  work.querySelector('summary').addEventListener('click', function () {
    if (work.open) return;                        // this click closes it
    work.classList.remove('is-dropping');
    void work.offsetWidth;                        // replay on every opening
    work.classList.add('is-dropping');
    clearTimeout(work._t);
    work._t = setTimeout(function () { work.classList.remove('is-dropping'); }, 900);
  });
})();

/* Section pages: the nav follows along — the project you are reading is lit red. */
(function () {
  var sections = document.querySelectorAll('[data-spy]');
  if (!sections.length || !('IntersectionObserver' in window)) return;
  function mark(key) {
    document.querySelectorAll('.nav-list a').forEach(function (a) {
      a.classList.toggle('is-current', a.dataset.project === key);
    });
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) mark(en.target.dataset.spy); });
  }, { rootMargin: '-35% 0px -60% 0px' });
  sections.forEach(function (s) { io.observe(s); });
})();

/* Lightbox: click a photo to see it large; arrow keys step through the page. */
(function () {
  var links = Array.prototype.slice.call(document.querySelectorAll('[data-lightbox]'));
  var box = document.querySelector('.lightbox');
  if (!links.length || !box || typeof box.showModal !== 'function') return;
  var img = box.querySelector('img'), cap = box.querySelector('figcaption'),
      count = box.querySelector('.lightbox-count'), at = 0;

  function show(i) {
    at = (i + links.length) % links.length;
    var a = links[at];
    img.src = a.getAttribute('href');
    img.alt = a.querySelector('img').alt;
    cap.textContent = a.dataset.caption || '';
    count.textContent = (at + 1) + ' / ' + links.length;
  }
  links.forEach(function (a, i) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;   // let "open in new tab" work
      e.preventDefault();
      show(i);
      document.documentElement.style.overflow = 'hidden';
      box.showModal();
    });
  });
  box.addEventListener('close', function () {
    document.documentElement.style.overflow = '';
    links[at].focus({ preventScroll: true });
  });
  box.addEventListener('click', function (e) {
    var act = e.target.closest('[data-lb]');
    if (act) {
      var k = act.dataset.lb;
      if (k === 'prev') show(at - 1);
      else if (k === 'next') show(at + 1);
      else box.close();
    } else if (!e.target.closest('img')) {
      box.close();                                          // click outside the photo
    }
  });
  box.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(at - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); show(at + 1); }
  });
})();

/* Contact: clicking the address copies it, and a "copied" stamp lands on it.
   Where the clipboard is off limits, the address is selected instead. */
(function () {
  var btn = document.querySelector('[data-email]');
  if (!btn) return;
  var stamp = document.querySelector('.copied'), timer;
  function show(text) {
    stamp.textContent = text;
    stamp.classList.remove('show');
    void stamp.offsetWidth;                       // restart the stamp on repeat clicks
    stamp.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(function () { stamp.classList.remove('show'); }, 1800);
  }
  function selectIt() {
    var r = document.createRange(), sel = window.getSelection();
    r.selectNodeContents(btn); sel.removeAllRanges(); sel.addRange(r);
  }
  function fallback() {
    selectIt();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (err) {}
    show(ok ? 'copied' : 'selected');
  }
  btn.addEventListener('click', function () {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(btn.dataset.email).then(function () { show('copied'); }, fallback);
    } else fallback();
  });
})();
