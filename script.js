const stillShot = location.search.includes('still');
const reduceMotion = stillShot || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (stillShot) document.documentElement.classList.add('still');

function typeStatus() {
  const typed = document.getElementById('now');
  const rest = document.getElementById('rest');
  if (!typed || !rest) return;

  const text = rest.textContent;
  let length = reduceMotion ? text.length : 0;

  (function next() {
    typed.textContent = text.slice(0, length);
    rest.textContent = text.slice(length);
    if (length++ < text.length) setTimeout(next, 62);
  })();
}

function highlightOnScroll() {
  const links = [...document.querySelectorAll('.idx a[href^="#"]')];
  const linkFor = new Map(links.map(link => [link.hash.slice(1), link]));
  const records = [...document.querySelectorAll('.rec[id]')];
  const rail = document.querySelector('.rail');
  const bar = document.querySelector('.cats');
  const categories = bar ? [...bar.querySelectorAll('a')] : [];
  if (!records.length) return;

  let marked;
  let queued = false;

  function mark() {
    queued = false;

    // Capped so a project jumped to on a tall screen isn't passed over for the one below it.
    const line = Math.min(window.innerHeight * 0.4, 240);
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
    const key = row.map(record => record.id).join(' ') + (atEnd ? ' end' : '');

    if (key === marked) return;
    marked = key;

    const activeLinks = new Set(row.map(record => linkFor.get(record.id)));

    for (const link of links) setActive(link, activeLinks.has(link));

    const section = '#' + current.closest('.sec').id;

    for (const link of categories) {
      const active = link.hash === section;
      setActive(link, active);
      if (active) bar.scrollTo({ left: link.offsetLeft - (bar.clientWidth - link.offsetWidth) / 2 });
    }

    revealInRail([...activeLinks].filter(Boolean), atEnd, current === records[0]);
  }

  function setActive(link, active) {
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }

  // When the rail is shorter than its contents, scroll it so the marked links stay in view.
  // The rail's ends follow the page's: the name shows at the top, the last project at the bottom.
  function revealInRail(marks, atEnd, atStart) {
    if (!rail || rail.scrollHeight <= rail.clientHeight) return;

    const behavior = reduceMotion ? 'auto' : 'smooth';

    if (atEnd || atStart) {
      rail.scrollTo({ top: atEnd ? rail.scrollHeight : 0, behavior });
      return;
    }

    if (!marks.length) return;

    const railTop = rail.getBoundingClientRect().top;
    const boxes = marks.map(link => link.getBoundingClientRect());
    const top = Math.min(...boxes.map(box => box.top)) - railTop;
    const bottom = Math.max(...boxes.map(box => box.bottom)) - railTop;
    const margin = 48;

    if (top >= margin && bottom <= rail.clientHeight - margin) return;

    rail.scrollTo({
      top: rail.scrollTop + (top + bottom) / 2 - rail.clientHeight / 2,
      behavior,
    });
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

typeStatus();
highlightOnScroll();
