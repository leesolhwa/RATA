/* =========================================================
   RATA · 모바일웹 MVP 인터랙션
   1) 히어로 슬라이드     2) 일정 탭 필터       3) 저장(북마크)·좋아요 토글 + 토스트
   4) 라이트/라타 모드    5) 로그인 유도 모달    6) 스크롤 효과(헤더 그림자·맨 위로·등장)
   ========================================================= */

const store = {
  get(key, fallback) {
    try { return JSON.parse(localStorage.getItem('rata:' + key)) ?? fallback; }
    catch (e) { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem('rata:' + key, JSON.stringify(value)); } catch (e) { /* 저장 불가 환경 */ }
  }
};

/* ---------- 공통: 토스트 ---------- */
let toastTimer;
function showToast(message) {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('is-show');
  clearTimeout(toastTimer);                       // 이전 토스트의 '닫기 예약'을 취소
  toastTimer = setTimeout(() => toast.classList.remove('is-show'), 1800);
}

/* ---------- 1) 히어로 슬라이드 ---------- */
function initSlider() {
  const slider = document.querySelector('[data-slider]');
  if (!slider) return;

  const track = slider.querySelector('[data-track]');
  const slides = track.children;
  const dotsBox = slider.querySelector('[data-dots]');
  const count = slider.querySelector('[data-count]');
  let index = 0;
  let timer;

  for (let i = 0; i < slides.length; i++) {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', (i + 1) + '번 슬라이드');
    dotsBox.appendChild(dot);
  }

  function goTo(n) {
    const total = slides.length;
    index = (n + total) % total;                  // 마지막 → 처음, 처음 → 마지막으로 순환
    track.style.transform = `translateX(-${index * 100}%)`;
    count.textContent = `${index + 1} / ${slides.length}`;
    [...dotsBox.children].forEach((d, i) => d.setAttribute('aria-current', i === index));
  }

  function next() { goTo(index + 1); }
  function prev() { goTo(index - 1); }

  // 자동 넘김: 사용자가 직접 넘기면 4초를 처음부터 다시 센다
  function restart() {
    clearInterval(timer);
    timer = setInterval(next, 4000);
  }
  function byUser(action) {
    return () => { action(); restart(); };
  }

  slider.querySelector('[data-next]').addEventListener('click', byUser(next));
  slider.querySelector('[data-prev]').addEventListener('click', byUser(prev));
  [...dotsBox.children].forEach((dot, i) => dot.addEventListener('click', byUser(() => goTo(i))));

  // 손가락으로 밀기(스와이프)
  let startX = 0;
  slider.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
  slider.addEventListener('touchend', e => {
    const diff = e.changedTouches[0].clientX - startX;
    if (diff < -40) byUser(next)();
    if (diff > 40) byUser(prev)();
  });

  // 다른 탭으로 가 있는 동안은 멈춤
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearInterval(timer); else restart();
  });

  restart();
  goTo(0);
}

/* ---------- 2) 일정 탭 필터 ---------- */
function initTabs() {
  const tabs = document.querySelectorAll('[data-tab]');
  if (!tabs.length) return;
  // 목록마다 [항목들, 개수 표시, 빈 상태, 섹션]을 묶어서 같은 규칙으로 거른다
  const groups = [...document.querySelectorAll('[data-group]')].map(group => ({
    group,
    items: group.querySelectorAll('[data-type]'),
    counter: group.querySelector('[data-count-of]'),
    empty: group.querySelector('[data-empty]')
  }));

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const type = tab.dataset.tab;
      tabs.forEach(t => t.setAttribute('aria-selected', t === tab));

      groups.forEach(({ group, items, counter, empty }) => {
        let visible = 0;
        items.forEach(item => {
          const match = type === 'all' || item.dataset.type === type;
          item.hidden = !match;
          if (match) visible++;
        });
        if (counter) counter.textContent = visible;
        if (empty) empty.hidden = visible > 0;
        // '지금 진행 중'처럼 빈 상태 문구가 없는 섹션은 통째로 숨김
        if (!empty) group.hidden = visible === 0;
      });
    });
  });
}

/* ---------- 3) 저장(북마크) · 좋아요 토글 ---------- */
function initBookmarks() {
  const saved = store.get('saved', []);

  document.querySelectorAll('[data-bookmark]').forEach(btn => {
    const id = btn.dataset.bookmark;
    btn.setAttribute('aria-pressed', saved.includes(id));

    btn.addEventListener('click', () => {
      const on = !saved.includes(id);                    // 화면 상태가 아니라 저장 데이터를 기준으로 판단
      if (on) saved.push(id); else saved.splice(saved.indexOf(id), 1);
      store.set('saved', saved);
      // 같은 대상을 가리키는 버튼(헤더·하단 CTA 등)을 모두 같은 상태로 맞춤
      document.querySelectorAll(`[data-bookmark="${id}"]`)
        .forEach(b => b.setAttribute('aria-pressed', on));
      showToast(on ? '저장했어요 · 마이 > 저장 목록' : '저장을 해제했어요');
    });
  });
}

function initLikes() {
  document.querySelectorAll('[data-like]').forEach(btn => {
    btn.addEventListener('click', () => {
      const num = btn.querySelector('b');
      const on = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', on);
      num.textContent = Number(num.textContent) + (on ? 1 : -1);
    });
  });
}

/* ---------- 4) 라이트 / 라타 모드 ---------- */
function initMode() {
  const header = document.querySelector('.gnb');
  const buttons = document.querySelectorAll('[data-mode]');
  if (!header || !buttons.length) return;

  const logo = header.querySelector('.logo img');

  function apply(mode) {
    header.classList.toggle('gnb--rata', mode === 'rata');
    // 배경색이 바뀌면 로고 파일도 바꿔야 보인다 (흰 배경 ↔ 잉크 배경)
    if (logo) logo.src = mode === 'rata' ? 'images/logo-white.svg' : 'images/logo-ink.svg';
    buttons.forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === mode));
  }

  buttons.forEach(b => b.addEventListener('click', () => {
    store.set('mode', b.dataset.mode);
    apply(b.dataset.mode);
    showToast(b.dataset.mode === 'rata' ? '라타 모드 · 깊은 취향 정보를 보여드려요' : '라이트 모드 · 처음이어도 쉽게');
  }));

  apply(store.get('mode', header.classList.contains('gnb--rata') ? 'rata' : 'light'));
}

/* ---------- 5) 로그인 유도 모달 ---------- */
function initLoginModal() {
  const modal = document.querySelector('[data-modal]');
  const trigger = document.querySelector('[data-need-login]');
  if (!modal || !trigger) return;

  function onKey(e) {
    if (e.key === 'Escape') close();
  }
  function open() {
    modal.hidden = false;
    document.body.classList.add('is-locked');
    document.addEventListener('keydown', onKey);         // 열려 있을 때만 ESC 감지
    modal.querySelector('[data-login]').focus();         // 키보드 포커스를 모달 안으로
  }
  function close() {
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove('is-locked');
    document.removeEventListener('keydown', onKey);
    trigger.focus();                                     // 닫으면 누른 버튼으로 포커스 복귀
  }

  trigger.addEventListener('click', () => {
    if (store.get('login', false)) {
      showToast('일정을 저장했어요 · 하루 전에 알려드릴게요');
    } else {
      open();
    }
  });

  modal.querySelectorAll('[data-close]').forEach(el => el.addEventListener('click', close));
  modal.querySelector('[data-login]').addEventListener('click', () => {
    store.set('login', true);
    close();
    showToast('카카오로 로그인했어요 · 일정을 저장했어요');
  });
}

/* ---------- 6) 스크롤 효과 ---------- */
function initScroll() {
  const header = document.querySelector('.gnb, .ctx');
  const topBtn = document.querySelector('[data-top]');

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (header) header.classList.toggle('is-scrolled', y > 8);   // 헤더가 없는 로그인 화면 대비
    if (topBtn) topBtn.classList.toggle('is-show', y > 600);
  }, { passive: true });

  if (topBtn) topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.section, .post').forEach(el => {
    el.classList.add('reveal');
    io.observe(el);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initSlider();
  initTabs();
  initBookmarks();
  initLikes();
  initMode();
  initLoginModal();
  initScroll();
});
