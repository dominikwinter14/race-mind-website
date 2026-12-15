const MOVE_DURATION = 500;

function animateMove(card, first) {
  const last = card.getBoundingClientRect();
  const offsetX = first.left - last.left;
  const offsetY = first.top - last.top;

  return card.animate([
    { transform: `translate(${offsetX}px, ${offsetY}px)`, zIndex: 1 },
    { transform: 'translate(0, 0)', zIndex: 1 },
  ], { duration: MOVE_DURATION, easing: 'ease-in-out' });
}

function mountWeekPlan(visual) {
  const [monday, tuesday, wednesday, thursday, friday, , sunday] = visual.querySelectorAll('.week-day');
  const missedLongRun = monday.querySelector('.week-session');
  const threshold = tuesday.querySelector('.week-session');
  const stability = wednesday.querySelector('.week-session');
  const easyRun = thursday.querySelector('.week-session');
  const rest = friday.querySelector('.week-session');
  const [sundayRest, longRun] = sunday.querySelectorAll('.week-session');
  const longDuration = longRun.querySelector('small');
  const events = [...visual.querySelectorAll('.week-events li')];
  const note = visual.querySelector('.week-note');
  const movingCards = [easyRun, rest, longRun];
  const missedCards = [longRun, threshold, stability];

  function showMisses(count) {
    missedCards.forEach((card, index) => {
      card.classList.toggle('week-missed', index < count);
      events[index].toggleAttribute('data-week-pending', index >= count);
    });
    note.toggleAttribute('data-week-pending', count < events.length);
  }

  function placeCards(planned) {
    missedLongRun.hidden = planned;
    sundayRest.hidden = !planned;
    (planned ? monday : sunday).append(longRun);
    (planned ? friday : thursday).append(easyRun);
    (planned ? thursday : friday).append(rest);
    longDuration.textContent = planned ? '90′' : '75′';
    movingCards.forEach((card) => card.classList.toggle('week-adjusted', !planned));
  }

  function prepare() {
    placeCards(true);
    showMisses(0);
  }

  function replan(animate) {
    const origins = animate ? movingCards.map((card) => card.getBoundingClientRect()) : [];
    placeCards(false);
    showMisses(3);
    longRun.classList.remove('week-missed');
    return origins.map((first, index) => animateMove(movingCards[index], first));
  }

  return { prepare, replan, showMisses };
}

function mountWeekScene(scene) {
  const visual = scene.querySelector('.week-visual');
  const plan = mountWeekPlan(visual);
  const replay = scene.querySelector('[data-week-replay]');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let timers = [];
  let moves = [];
  let played = false;

  function clearPlayback() {
    timers.forEach((timer) => window.clearTimeout(timer));
    timers = [];
    moves.forEach((move) => move.cancel());
    moves = [];
  }

  function finish() {
    clearPlayback();
    delete scene.dataset.weekPlaying;
    replay.hidden = motion.matches;
  }

  function play() {
    if (motion.matches) return;
    clearPlayback();
    played = true;
    scene.dataset.weekPlaying = '';
    plan.prepare();
    timers = [650, 1350, 2050].map((delay, index) => window.setTimeout(() => plan.showMisses(index + 1), delay));
    timers.push(window.setTimeout(() => {
      moves = plan.replan(typeof visual.animate === 'function');
      timers.push(window.setTimeout(finish, moves.length ? MOVE_DURATION + 20 : 0));
    }, 2900));
  }

  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.intersectionRatio >= 0.45)) return;
    observer.disconnect();
    play();
  }, { threshold: 0.45 });

  function syncMotion() {
    if (motion.matches) {
      observer.disconnect();
      played = true;
      finish();
      plan.replan(false);
    } else if (played) {
      replay.hidden = false;
    } else {
      scene.dataset.weekPlaying = '';
      plan.prepare();
      observer.observe(visual);
    }
  }

  replay.addEventListener('click', play);
  motion.addEventListener('change', syncMotion);
  syncMotion();
}

const scene = document.querySelector('[data-week-scene]');
if (scene && 'IntersectionObserver' in window) mountWeekScene(scene);
