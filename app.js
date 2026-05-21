const TRENDS = [
  { id: 'hero_movie', title: 'Ты — герой фильма', caption: 'Видео из фото', cover: 'assets/card_hero_movie.png', description: 'Кинематографичный стиль с атмосферным светом.' },
  { id: 'anime', title: 'Аниме в реальности', caption: 'Видео эффект', cover: 'assets/card_anime.png', description: 'Аниме стилизация с живой мимикой.' },
  { id: 'cyberpunk', title: 'Cyberpunk City', caption: 'Видео из фото', cover: 'assets/card_cyberpunk_city.png', description: 'Преврати своё фото в атмосферное видео в стиле киберпанк.' },
  { id: 'cat_space', title: 'Котик в космосе', caption: 'Фото эффект', cover: 'assets/card_cat_space.png', description: 'Питомец в космическом скафандре.' },
  { id: 'gothic', title: 'Готический образ', caption: 'Фото эффект', cover: 'assets/card_gothic.png', description: 'Тёмная эстетика и драматичный свет.' },
  { id: 'future', title: 'Будущее уже здесь', caption: 'Видео из фото', cover: 'assets/card_future.png', description: 'Sci‑fi образ с неоном и бронёй.' },
];

const screens = {
  list: document.getElementById('screen-list'),
  detail: document.getElementById('screen-detail'),
  step1: document.getElementById('screen-step1'),
  step2: document.getElementById('screen-step2'),
  step3: document.getElementById('screen-step3'),
};

const grid = document.getElementById('trend-grid');
const detailTitle = document.getElementById('detail-title');
const detailDescription = document.getElementById('detail-description');
const detailHero = document.getElementById('detail-hero');
let currentTrend = TRENDS[0];

function show(screen) {
  Object.values(screens).forEach((el) => {
    el.classList.remove('is-active');
    el.setAttribute('aria-hidden', 'true');
  });
  screens[screen].classList.add('is-active');
  screens[screen].removeAttribute('aria-hidden');
}

function renderGrid() {
  grid.innerHTML = TRENDS.map((t) => `
    <article class="card" data-id="${t.id}">
      <img src="${t.cover}" alt="${t.title}" />
      <div class="body">
        <h3>${t.title}</h3>
        <p>${t.caption}</p>
      </div>
    </article>`).join('');
}

function openDetail(trend) {
  currentTrend = trend;
  detailTitle.textContent = trend.title;
  detailDescription.textContent = trend.description;
  detailHero.src = trend.cover;
  show('detail');
}

document.addEventListener('click', (e) => {
  const card = e.target.closest('.card');
  if (card) {
    const trend = TRENDS.find((t) => t.id === card.dataset.id);
    if (trend) openDetail(trend);
  }

  const back = e.target.closest('[data-back]');
  if (back) show(back.dataset.back);
});

document.getElementById('start-flow-btn').addEventListener('click', () => show('step1'));
document.getElementById('to-step2').addEventListener('click', () => show('step2'));
document.getElementById('to-step3').addEventListener('click', () => show('step3'));
document.getElementById('to-trends').addEventListener('click', () => show('list'));
document.getElementById('close-tg').addEventListener('click', () => {
  if (window.Telegram?.WebApp?.close) {
    window.Telegram.WebApp.close();
  } else {
    show('list');
  }
});

renderGrid();
openDetail(currentTrend);
show('list');
