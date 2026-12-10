(function () {
  function swipe(el, onNext, onPrev) {
    var x = null;
    el.addEventListener('pointerdown', function (e) { x = e.clientX; });
    el.addEventListener('pointerup', function (e) {
      if (x === null) return;
      var d = e.clientX - x; x = null;
      if (Math.abs(d) > 40) (d > 0 ? onNext : onPrev)();
    });
  }

  /* المنيو */
  var pages = document.querySelectorAll('.page');
  var tabs = document.querySelectorAll('.tabs button');
  var page = 0;
  function show(n, forward) {
    n = (n + pages.length) % pages.length;
    if (n === page) return;
    /* عربي: الصفحة التالية تدخل من الشمال */
    pages[n].style.transition = 'none';
    pages[n].style.setProperty('--shift', forward ? '-40px' : '40px');
    void pages[n].offsetWidth;
    pages[n].style.transition = '';
    pages[page].style.setProperty('--shift', forward ? '40px' : '-40px');
    pages[page].classList.remove('active');
    pages[n].classList.add('active');
    page = n;
    document.getElementById('zoom').href = pages[n].getAttribute('src');
    tabs.forEach(function (t, i) { t.setAttribute('aria-pressed', i === n); });
    document.getElementById('count').textContent = (n + 1) + ' / ' + pages.length;
  }
  function next() { show(page + 1, true); }
  function prev() { show(page - 1, false); }
  document.getElementById('next').addEventListener('click', next);
  document.getElementById('prev').addEventListener('click', prev);
  document.querySelectorAll('[data-page]').forEach(function (b) {
    b.addEventListener('click', function () {
      var n = Number(b.dataset.page);
      show(n, n > page);
    });
  });
  swipe(document.querySelector('.book'), next, prev);

  /* السلايدر العلوي */
  var row = document.querySelector('#offers .slides-row');
  var dotsBox = document.querySelector('#offers .dots');
  var slides = row.children, i = 0, pausedUntil = 0;
  function go(n, auto) {
    i = (n + slides.length) % slides.length;
    if (!auto) pausedUntil = Date.now() + 6000;
    row.style.transform = 'translateX(' + (i * 100) + '%)';
    Array.prototype.forEach.call(slides, function (s, k) { s.inert = k !== i; });
    Array.prototype.forEach.call(dotsBox.children, function (d, k) {
      if (k === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
    });
  }
  Array.prototype.forEach.call(slides, function (_, k) {
    var d = document.createElement('button');
    d.type = 'button';
    d.setAttribute('aria-label', 'الشريحة ' + (k + 1));
    d.addEventListener('click', function () { go(k); });
    dotsBox.appendChild(d);
  });
  document.querySelector('#offers .nav.l').addEventListener('click', function () { go(i + 1); });
  document.querySelector('#offers .nav.r').addEventListener('click', function () { go(i - 1); });
  swipe(document.querySelector('#offers .track'), function () { go(i + 1); }, function () { go(i - 1); });
  go(0, true);
  setInterval(function () {
    if (!document.hidden && Date.now() >= pausedUntil) go(i + 1, true);
  }, 5500);
})();


document.addEventListener('DOMContentLoaded', function () {
  function copyTextSafe(text, onSuccess, onFail) {
    if (!text) {
      if (onFail) onFail();
      return;
    }

    if (navigator.clipboard && window.isSecureContext && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(onSuccess).catch(function () {
        if (fallbackExecCopy(text)) onSuccess();
        else if (onFail) onFail();
      });
    } else if (fallbackExecCopy(text)) {
      onSuccess();
    } else if (onFail) {
      onFail();
    }
  }

  function fallbackExecCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '0';
      ta.style.left = '0';
      ta.style.opacity = '0.01';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, text.length);
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (err) {
      return false;
    }
  }

  document.addEventListener('click', function (e) {
    var copyBtn = e.target.closest('[data-copy]');
    if (copyBtn) {
      var originalLabel = copyBtn.getAttribute('data-label') || copyBtn.textContent.trim();
      copyBtn.setAttribute('data-label', originalLabel);

      var phoneNum = (copyBtn.getAttribute('data-copy') || '').trim();
      var boxId = copyBtn.getAttribute('data-code-target');
      var fullCode = '*9*7*' + phoneNum + '#';

      var cardEl = copyBtn.closest('.pm');
      var dialBtn = cardEl
        ? cardEl.querySelector('.voda-direct-btn, .voda-dial-btn')
        : null;

      if (boxId) {
        var box = document.getElementById(boxId);
        if (box) {
          box.classList.add('is-open');
          var ussdEl = box.querySelector('#voda-ussd');
          var copyCodeBtn = box.querySelector('[data-copy-code]');
          if (!dialBtn) {
            dialBtn = box.querySelector('.voda-direct-btn, .voda-dial-btn');
          }

          if (ussdEl) ussdEl.textContent = fullCode;
          if (copyCodeBtn) copyCodeBtn.setAttribute('data-copy-code', fullCode);
        }
      }

      if (dialBtn) {
        dialBtn.setAttribute('href', 'tel:' + encodeURIComponent(fullCode));
      }

      copyTextSafe(
        phoneNum,
        function () {
          copyBtn.textContent = 'تم النسخ ✓';
          setTimeout(function () {
            copyBtn.textContent = originalLabel;
          }, 2200);
        },
        function () {
          copyBtn.textContent = 'انسخ الرقم يدويًا';
          setTimeout(function () {
            copyBtn.textContent = originalLabel;
          }, 2200);
        }
      );
      return;
    }

    var codeBtn = e.target.closest('[data-copy-code]');
    if (codeBtn) {
      var codeLabel = codeBtn.getAttribute('data-label') || codeBtn.textContent.trim();
      codeBtn.setAttribute('data-label', codeLabel);
      var codeVal = (codeBtn.getAttribute('data-copy-code') || '').trim();

      copyTextSafe(
        codeVal,
        function () {
          codeBtn.textContent = 'تم نسخ الكود ✓';
          setTimeout(function () {
            codeBtn.textContent = codeLabel;
          }, 2200);
        },
        function () {
          codeBtn.textContent = 'انسخ الكود يدويًا';
          setTimeout(function () {
            codeBtn.textContent = codeLabel;
          }, 2200);
        }
      );
    }
  });
});