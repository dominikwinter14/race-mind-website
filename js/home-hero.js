function mountHero(hero) {
  const questions = [...hero.querySelectorAll('.home-questions a')];
  const shots = [...hero.querySelectorAll('.home-hero-shot')];
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let activeIndex = 0;
  let hoveredIndex = null;
  let focusedIndex = null;
  let timer;

  function show(index) {
    if (index === activeIndex) return;
    questions[activeIndex].classList.remove('is-active');
    shots[activeIndex].classList.remove('is-active');
    shots[activeIndex].setAttribute('aria-hidden', 'true');
    questions[index].classList.add('is-active');
    shots[index].classList.add('is-active');
    shots[index].removeAttribute('aria-hidden');
    activeIndex = index;
  }

  function syncRotation() {
    window.clearInterval(timer);
    if (motion.matches || hoveredIndex !== null || focusedIndex !== null) return;
    timer = window.setInterval(() => show((activeIndex + 1) % shots.length), 3500);
  }

  questions.forEach((question, index) => {
    question.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'touch') return;
      hoveredIndex = index;
      show(index);
      syncRotation();
    });
    question.addEventListener('pointerleave', (event) => {
      if (event.pointerType === 'touch') return;
      hoveredIndex = null;
      if (focusedIndex !== null) show(focusedIndex);
      syncRotation();
    });
    question.addEventListener('focus', () => {
      focusedIndex = index;
      show(index);
      syncRotation();
    });
    question.addEventListener('blur', () => {
      focusedIndex = null;
      if (hoveredIndex !== null) show(hoveredIndex);
      syncRotation();
    });
  });

  motion.addEventListener('change', syncRotation);
  syncRotation();
}

const hero = document.querySelector('[data-home-hero]');
if (hero) mountHero(hero);
