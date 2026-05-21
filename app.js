// ────────── Data ──────────
const TRENDS = [
  {
    id: 'hero_movie',
    title: 'Ты — герой фильма',
    caption: 'Видео из фото',
    kind: 'Видео',
    status: 'Популярное',
    cover: 'assets/card_hero_movie.png',
    description:
      'Превращаем твоё фото в кинематографичный кадр: глубина, свет, киноплёнка.',
  },
  {
    id: 'anime',
    title: 'Аниме в реальности',
    caption: 'Видео эффект',
    kind: 'Видео',
    status: 'Новое',
    cover: 'assets/card_anime.png',
    description:
      'Преврати любое селфи в стилизованного аниме-героя с живой мимикой.',
  },
  {
    id: 'cyberpunk',
    title: 'Cyberpunk City',
    caption: 'Видео из фото',
    kind: 'Видео',
    status: 'Популярное',
    cover: 'assets/card_cyberpunk_city.png',
    description:
      'Преврати своё фото в атмосферное видео в стиле киберпанк.',
  },
  {
    id: 'cat_space',
    title: 'Котик в космосе',
    caption: 'Фото эффект',
    kind: 'Фото',
    status: 'Новое',
    cover: 'assets/card_cat_space.png',
    description:
      'Отправь фото своего питомца — вернём его в скафандре среди звёзд.',
  },
  {
    id: 'gothic',
    title: 'Готический образ',
    caption: 'Фото эффект',
    kind: 'Фото',
    status: 'Популярное',
    cover: 'assets/card_gothic.png',
    description:
      'Тёмная эстетика, замки, бархат и драматичный свет — твой портрет в готике.',
  },
  {
    id: 'future',
    title: 'Будущее уже здесь',
    caption: 'Видео из фото',
    kind: 'Видео',
    status: 'Новое',
    cover: 'assets/card_future.png',
    description:
      'Технологичный sci-fi образ: неон, броня, и едва уловимое движение.',
  },
];

// ────────── DOM ──────────
const grid = document.getElementById('trend-grid');
const emptyState = document.getElementById('empty-state');
const chipsEl = document.getElementById('filter-chips');
const searchInput = document.getElementById('search-input');
const screenList = document.getElementById('screen-list');
const screenDetail = document.getElementById('screen-detail');
const backBtn = document.getElementById('back-btn');
const repeatBtn = document.getElementById('repeat-btn');
const detailTitle = document.getElementById('detail-title');
const detailDescription = document.getElementById('detail-description');
const detailTagText = document.getElementById('detail-tag-text');

let activeFilter = 'all';
let searchQuery = '';

// ────────── Telegram WebApp ──────────
const tg = window.Telegram?.WebApp;
if (tg) {
  tg.ready();
  tg.expand();
  if (tg.setHeaderColor) tg.setHeaderColor('#0b0a14');
  if (tg.setBackgroundColor) tg.setBackgroundColor('#0b0a14');
}

const haptic = (kind = 'light') => {
  if (!tg?.HapticFeedback) return;
  if (['light', 'medium', 'heavy', 'rigid', 'soft'].includes(kind)) {
    tg.HapticFeedback.impactOccurred(kind);
  } else {
    tg.HapticFeedback.selectionChanged();
  }
};

// ────────── Render ──────────
function renderGrid() {
  const q = searchQuery.trim().toLowerCase();
  const filtered = TRENDS.filter((t) => {
    if (activeFilter !== 'all') {
      if (t.kind !== activeFilter && t.status !== activeFilter) return false;
    }
    if (q && !t.title.toLowerCase().includes(q)) return false;
    return true;
  });

  grid.innerHTML = filtered
    .map((t) => {
      const kindIcon =
        t.kind === 'Видео'
          ? '<svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><rect x="3" y="6" width="14" height="12" rx="2" fill="#fff"/><path d="M21 8l-4 3v2l4 3z" fill="#fff"/></svg>'
          : '<svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><rect x="3" y="6" width="18" height="14" rx="2" fill="#fff"/><circle cx="12" cy="13" r="3.2" fill="#7c3aff"/><rect x="9" y="3" width="6" height="4" rx="1" fill="#fff"/></svg>';
      const statusBadge =
        t.status === 'Популярное'
          ? '<span class="badge badge--popular"><span class="badge__fire">🔥</span>Хит</span>'
          : '<span class="badge badge--new"><span class="badge__dot"></span>Новое</span>';
      return `
      <article class="card" data-id="${t.id}" role="button" tabindex="0">
        <div class="card__cover">
          <img class="card__img" src="${t.cover}" alt="" loading="lazy" />
          <div class="card__overlays">
            <span class="badge badge--kind"><span class="badge__icon">${kindIcon}</span>${t.kind}</span>
            ${statusBadge}
          </div>
        </div>
        <div class="card__body">
          <h3 class="card__title">${t.title}</h3>
          <p class="card__caption">${t.caption}</p>
        </div>
      </article>`;
    })
    .join('');

  emptyState.hidden = filtered.length > 0;
}

// ────────── Filter chips ──────────
chipsEl.addEventListener('click', (e) => {
  const btn = e.target.closest('.chip');
  if (!btn) return;
  haptic('selection');
  chipsEl.querySelectorAll('.chip').forEach((c) => c.classList.remove('is-active'));
  btn.classList.add('is-active');
  activeFilter = btn.dataset.filter;
  renderGrid();
});

// ────────── Search ──────────
searchInput.addEventListener('input', (e) => {
  searchQuery = e.target.value;
  renderGrid();
});

// ────────── Card → detail ──────────
grid.addEventListener('click', (e) => {
  const card = e.target.closest('.card');
  if (!card) return;
  const trend = TRENDS.find((t) => t.id === card.dataset.id);
  if (trend) openDetail(trend);
});
grid.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const card = e.target.closest('.card');
  if (!card) return;
  e.preventDefault();
  const trend = TRENDS.find((t) => t.id === card.dataset.id);
  if (trend) openDetail(trend);
});

// ────────── Navigation ──────────
function openDetail(trend) {
  detailTitle.textContent = trend.title;
  detailDescription.textContent = trend.description;
  detailTagText.textContent = trend.caption;

  screenList.classList.remove('is-active');
  screenDetail.classList.add('is-active');
  screenList.setAttribute('aria-hidden', 'true');
  screenDetail.removeAttribute('aria-hidden');
  document.querySelector('.detail-scroll')?.scrollTo({ top: 0 });

  haptic('light');
  tg?.BackButton?.show();
}

function closeDetail() {
  screenDetail.classList.remove('is-active');
  screenList.classList.add('is-active');
  screenDetail.setAttribute('aria-hidden', 'true');
  screenList.removeAttribute('aria-hidden');
  haptic('light');
  tg?.BackButton?.hide();
}

backBtn.addEventListener('click', closeDetail);
tg?.BackButton?.onClick(closeDetail);

repeatBtn.addEventListener('click', () => {
  haptic('medium');
  const title = detailTitle.textContent;
  if (tg?.showPopup) {
    tg.showPopup({
      title: 'Тренд запущен',
      message: `Готовим: «${title}». Загрузи фото в боте.`,
      buttons: [{ type: 'ok' }],
    });
  } else {
    alert(`Запускаем тренд: ${title}`);
  }
});

// ────────── Init ──────────
renderGrid();
