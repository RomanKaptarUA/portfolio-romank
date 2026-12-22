// ===== Активний пункт меню =====
const links = [...document.querySelectorAll('.nav a')];
const sections = links.map((link) => document.querySelector(link.hash));
let clicked = null; // натиснутий пункт лишається активним, доки людина не прокрутить сама

function updateNav() {
  const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
  let current = sections.filter((s) => s.getBoundingClientRect().top <= innerHeight * .4).pop() || sections[0];
  if (atEnd) current = sections[sections.length - 1];
  if (clicked) current = clicked;
  links.forEach((link, i) => {
    const active = sections[i] === current;
    link.classList.toggle('is-active', active);
    if (active) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });
}
links.forEach((link, i) => link.addEventListener('click', () => {
  clicked = sections[i];
  updateNav();
}));
['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach((type) => {
  addEventListener(type, () => { clicked = null; }, { passive: true });
});
addEventListener('scroll', updateNav, { passive: true });
addEventListener('resize', updateNav);
updateNav();

// ===== Копіювання пошти =====
const copyButton = document.getElementById('copy-mail');
copyButton.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText('romankaptar82@gmail.com');
    copyButton.textContent = translate('copied');
  } catch {
    copyButton.textContent = translate('copyFailed');
  }
  setTimeout(() => { copyButton.textContent = translate('copy'); }, 2000);
});
