function mountStage(stage) {
  const steps = [...stage.querySelectorAll('[data-stage-step]')];
  const screens = stage.querySelector('[data-stage-screens]');
  const device = screens.parentElement;
  const counter = stage.querySelector('[data-stage-count]');
  const desktop = window.matchMedia('(min-width: 901px)');
  const formatIndex = (index) => String(index).padStart(2, '0');
  let observer;
  let visibleScreens = [];
  let activeIndex = -1;

  function showScreen(index) {
    if (activeIndex === index) return;
    visibleScreens[activeIndex]?.classList.remove('is-active');
    visibleScreens[index].classList.add('is-active');
    activeIndex = index;
    counter.textContent = `${formatIndex(index + 1)} / ${formatIndex(steps.length)}`;
  }

  function observeSteps() {
    observer?.disconnect();
    if (!desktop.matches) return;
    const inset = Math.floor(window.innerHeight * 0.47);
    observer = new IntersectionObserver((entries) => {
      const entering = entries.filter((entry) => entry.isIntersecting);
      if (!entering.length) return;
      const center = window.innerHeight / 2;
      const next = entering.find(({ boundingClientRect: rect }) => rect.top <= center && rect.bottom > center) || entering[0];
      showScreen(steps.indexOf(next.target));
    }, { rootMargin: `-${inset}px 0px -${inset}px` });
    steps.forEach((step) => observer.observe(step));
  }

  function syncLayout() {
    if (!desktop.matches) {
      observer?.disconnect();
      device.hidden = true;
      stage.classList.remove('is-staged');
      return;
    }
    if (!visibleScreens.length) {
      visibleScreens = steps.map((step) => {
        const image = step.querySelector('.home-stage-image');
        // The whole <picture>: its light source has to come along.
        const shot = (image.closest('picture') ?? image).cloneNode(true);
        screens.append(shot);
        const copy = shot.querySelector('img') ?? shot;
        copy.alt = '';
        return copy;
      });
      showScreen(0);
    }
    device.hidden = false;
    stage.classList.add('is-staged');
    observeSteps();
  }

  desktop.addEventListener('change', syncLayout);
  window.addEventListener('resize', observeSteps, { passive: true });
  syncLayout();
}

const stage = document.querySelector('[data-home-stage]');
if (stage && 'IntersectionObserver' in window && CSS.supports('position', 'sticky')) mountStage(stage);
