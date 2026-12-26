// Light or dark: CSS follows the device on its own. This file serves the switch in the devices
// section, which sets the look of the whole page for this visit. Nothing is stored.

const deviceLight = window.matchMedia('(prefers-color-scheme: light)');
const buttons = [...document.querySelectorAll('[data-theme-pick]')];
let picked = null;

function apply() {
  const theme = picked ?? (deviceLight.matches ? 'light' : 'dark');

  if (picked) {
    document.documentElement.dataset.theme = picked;
    // Queried here, not once at load: the pinned phone clones its pictures later.
    document.querySelectorAll('[data-light-source]').forEach((source) => {
      source.media = picked === 'light' ? 'all' : 'not all';
    });
    document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
      meta.content = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
    });
  }

  buttons.forEach((button) => {
    const active = button.dataset.themePick === theme;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
}

buttons.forEach((button) => {
  button.addEventListener('click', () => {
    picked = button.dataset.themePick;
    apply();
  });
});

deviceLight.addEventListener('change', apply);
apply();
