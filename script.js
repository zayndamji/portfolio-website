const stillShot = location.search.includes('still');
const reduceMotion = stillShot || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (stillShot) document.documentElement.classList.add('still');

function typeStatus(text) {
  const target = document.getElementById('now');
  if (!target || !text) return;

  if (reduceMotion) {
    target.textContent = text;
    return;
  }

  let length = 0;

  (function next() {
    target.textContent = text.slice(0, ++length);
    if (length < text.length) setTimeout(next, 62);
  })();
}

function highlightRailOnScroll() {
  const links = [...document.querySelectorAll('.idx a[href^="#"]')];
  const linkFor = new Map(links.map(link => [link.hash.slice(1), link]));
  const records = [...document.querySelectorAll('.rec[id]')];
  if (!records.length) return;

  let marked;
  let queued = false;

  function mark() {
    queued = false;

    const line = window.innerHeight * 0.4;
    const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    let current = records[0];

    if (atEnd) {
      current = records[records.length - 1];
    } else {
      for (const record of records) {
        if (record.getBoundingClientRect().top <= line) current = record;
      }
    }

    // Records laid out side by side share a top edge; mark the whole row.
    const rowTop = current.getBoundingClientRect().top;
    const row = records.filter(record => Math.abs(record.getBoundingClientRect().top - rowTop) < 1);
    const key = row.map(record => record.id).join(' ');

    if (key === marked) return;
    marked = key;

    const activeLinks = new Set(row.map(record => linkFor.get(record.id)));

    for (const link of links) {
      const active = activeLinks.has(link);
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
  }

  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(mark);
  }

  mark();
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule, { passive: true });
}

function backToTop() {
  const button = document.querySelector('.totop');
  const hero = document.querySelector('.ident');
  const footer = document.querySelector('footer');
  if (!button || !hero) return;

  let pastHero = false;
  let nearEnd = false;

  function update() {
    button.classList.toggle('show', pastHero && !nearEnd);
  }

  new IntersectionObserver(([entry]) => {
    pastHero = !entry.isIntersecting;
    update();
  }).observe(hero);

  if (footer) {
    new IntersectionObserver(([entry]) => {
      nearEnd = entry.isIntersecting;
      update();
    }, { rootMargin: '0px 0px 24px 0px' }).observe(footer);
  }
}

const fallback = document.querySelector('.typed noscript');
typeStatus(fallback ? fallback.textContent.trim() : '');
highlightRailOnScroll();
backToTop();
