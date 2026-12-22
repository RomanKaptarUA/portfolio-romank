// Переклад. Англійський текст живе в index.html, тут лише український.
const ukrainian = {
  title: 'Роман Каптарь | Веброзробник',
  skip: 'Перейти до проєктів',
  navLabel: 'Головне меню',
  name: 'Роман Каптарь',
  role: 'Фронтенд-розробник',
  projects: 'Проєкти',
  about: 'Про мене',
  contact: 'Контакти',
  code: 'Дивитися код',
  site: 'Відкрити сайт',
  radioText: 'Онлайн-радіо з європейськими станціями. Обираєте країну, слухаєте її найпопулярніші станції, а інтерфейс переходить на її мову.',
  radioAlt: 'Radio Kevin: програвач платівок і список країн',
  pizzaName: 'Піцерія Forno',
  pizzaText: 'Демо-сайт італійської піцерії: меню з фільтрами, комбо-набори, кошик і форма замовлення, англійською та українською.',
  pizzaAlt: 'Піцерія Forno: піца біля вогню та заголовок сайту',
  englishText: 'Лендинг школи англійської мови: програма навчання, варіанти занять і мобільне меню. Зроблено в команді.',
  englishAlt: 'Hellish English: головна сторінка мовної школи',
  aboutText: 'Програмую з 2023 року, вивчав frontend-розробку в GoITeens. Там у командних проєктах робив шапки сайтів, перемикачі теми та стилі компонентів. Поза кодом люблю кататися на велосипеді й подорожувати.',
  skills: 'HTML5, CSS3, SCSS, JavaScript, Node.js, адаптивна верстка, Git і GitHub, робота в команді',
  contactText: 'Маєте проєкт чи пропозицію? Буду радий вашому повідомленню.',
  copy: 'Скопіювати пошту',
  copied: 'Скопійовано',
  copyFailed: 'Не вдалося скопіювати',
};

const english = { copied: 'Copied', copyFailed: 'Copy failed' };
// data-i18n="ключ" перекладає текст, data-i18n-alt та data-i18n-aria-label перекладають атрибути
const translated = [];
for (const attribute of ['', 'alt', 'aria-label']) {
  const name = attribute ? `data-i18n-${attribute}` : 'data-i18n';
  document.querySelectorAll(`[${name}]`).forEach((element) => {
    const key = element.getAttribute(name);
    english[key] = attribute ? element.getAttribute(attribute) : element.textContent.trim().replace(/\s+/g, ' ');
    translated.push({ element, attribute, key });
  });
}

let language = 'en';
const translate = (key) => (language === 'uk' ? ukrainian : english)[key];

function setLanguage(next) {
  language = next;
  document.documentElement.lang = next;
  translated.forEach(({ element, attribute, key }) => {
    if (attribute) element.setAttribute(attribute, translate(key));
    else element.textContent = translate(key);
  });
  document.querySelectorAll('[data-language]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.language === next));
  });
}

// Спершу збережений вибір, потім мова браузера
let saved = null;
try { saved = localStorage.getItem('language'); } catch { /* сховище вимкнене */ }
const preferred = saved || (navigator.language || '').slice(0, 2);
setLanguage(preferred === 'uk' ? 'uk' : 'en');

document.querySelectorAll('[data-language]').forEach((button) => {
  button.addEventListener('click', () => {
    setLanguage(button.dataset.language);
    try { localStorage.setItem('language', language); } catch { /* сховище вимкнене */ }
  });
});
