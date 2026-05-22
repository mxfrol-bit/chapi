# Замена страницы /admin/trend-editor

Что меняется в твоей админке — **только эта одна страница**.  
Sidebar, layout, остальные разделы (Пользователи, Платежи, Тарифы, Модели и т.д.) не трогаем — они корректные.

---

## Что внутри

Прежний flow сохранён: **6 шагов** (Категория → Модель → Режим → Параметры → Контент → Проверка), все существующие API-эндпоинты используются как были:

```
GET  /admin/api/groups
GET  /admin/api/group/{id}/models
GET  /admin/api/model/{id}/modes
GET  /admin/api/model/{id}/dimensions
POST /admin/api/trend/save
```

Никаких изменений на бэке не нужно.

### Что добавлено для контент-менеджеров

На шаге **5 «Контент»** (где раньше был только заголовок/описание/промпт):

1. **AI-помощник** — КМ пишет короткую идею по-русски («девушка в неоновом городе под дождём») → нажимает кнопку → промпт собирается на английском с правильными ключевыми словами. Работает по локальной эвристике, без API. При желании можно заменить на вызов твоего AI-роутера (см. ниже).

2. **12 готовых шаблонов промптов** в карусели:
   🎬 Кинематограф, 🌃 Киберпанк, 🌸 Аниме, 📼 80-е VHS, 🎈 3D Pixar, 🦇 Готика, 💄 Fashion, 🧱 Пластилин (Aardman), 🚀 Sci-Fi, 🕶️ Нуар, 🐉 Фэнтези, 🎨 Акварель.
   Клик → промпт заполнен. Если был свой текст — спросит подтверждение замены.

3. **Библиотека блоков** — 8 вкладок: Стиль / Освещение / Настроение / Локация / Камера / Цвет / Качество / Движение. Внутри — десятки готовых чипов. Клик → блок добавляется в конец промпта (с проверкой на дубли). Это самый быстрый способ — КМ собирает рабочий промпт за минуту.

4. **Счётчик символов** и кнопка «Очистить промпт».

5. **Negative prompt** — отдельным полем.

6. **Live превью телефона справа** — показывает как тренд будет выглядеть в ленте ЧАППИ и на детальной карточке. Обновляется на каждый ввод, подхватывает загруженное превью-фото.

7. Подсказки под полями («Главная картинка тренда в ленте», «Пример входного фото пользователя»).

---

## Установка

Файл `trend-editor.html` — это HTML-фрагмент, готовый встраиваться в `{% block content %}` твоего FastAPI Admin layout.

### Если у тебя Jinja2 templates на бэке

1. Найди где сейчас рендерится страница `/admin/trend-editor` — это, скорее всего, что-то типа `templates/trend_editor.html`
2. Замени её содержимое на содержимое **`trend-editor.html`**
3. Если используется `{% extends "layout.html" %}` — оберни всё в `{% block content %}{% endblock %}`

### Если страница встроена прямо в Python-код

Скорее всего у тебя в роутере что-то типа:
```python
@app.get("/admin/trend-editor")
async def trend_editor():
    return HTMLResponse(content=TEMPLATE_HTML)
```

Замени `TEMPLATE_HTML` на содержимое `trend-editor.html` (можно прочитать из файла или вставить как `dedent`-строку).

---

## Замена локального AI-помощника на настоящий API

В `trend-editor.html` есть функция `composeFromIdea(idea)` — она работает по эвристике (детектит ключевые слова `кибер/неон → cyberpunk`, `дождь → rain`, и т.д.). На проде заменишь на вызов твоего AI-роутера:

```javascript
async function composeFromIdea(idea) {
  const resp = await fetch('/admin/api/ai/compose-prompt', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      idea: idea,
      model_id: state.modelId,
      style_hints: state.modeCode,
    }),
  });
  const data = await resp.json();
  return { prompt: data.prompt, negative: data.negative };
}
```

И на бэке делаешь эндпоинт что-то вроде:

```python
@app.post("/admin/api/ai/compose-prompt")
async def compose_prompt(idea: str, model_id: int = None):
    # OpenRouter / Claude / GPT-4
    completion = await ai_client.complete(
        system="You are a prompt engineer for an AI image/video generator. "
               "Given a short idea in any language, produce a detailed English prompt "
               "and a negative prompt. Return JSON: {prompt, negative}.",
        user=idea,
    )
    return json.loads(completion)
```

---

## Где поправить шаблоны и блоки

Шаблоны промптов и библиотека блоков сейчас захардкожены в JS — два больших массива в `trend-editor.html`:

```javascript
var PROMPT_TEMPLATES = [ ... ];   // 12 готовых пресетов
var BLOCK_LIBRARY = { ... };       // 8 категорий блоков
```

Если хочешь чтобы КМ или ты сами добавляли новые без редеплоя — вынеси их в таблицы Supabase/Postgres и подгружай в `loadTemplates()`:

```sql
CREATE TABLE prompt_templates (
  id text primary key,
  emoji text, title text, tags text,
  prompt text, negative text,
  sort_order int default 0
);

CREATE TABLE prompt_blocks (
  id serial primary key,
  category text,    -- 'style' | 'lighting' | 'mood' | etc.
  value text,
  sort_order int default 0
);
```

---

## Демо без бэка

Открой `demo.html` двойным кликом — увидишь страницу с замоканными API. Перетащи `trend-editor.html` рядом, чтобы демо его подтянуло. Это удобно показать команде до интеграции.

---

## Что не сделал

- **Тест-генерация в редакторе** — кнопка «Сгенерировать пробник» прямо на шаге 5, отправляет промпт во fal.ai / Replicate / твой бэк, показывает 4 варианта результата под формой. Стоит делать после того как утвердишь сам интерфейс.
- **Версионирование промптов** — хранить историю изменений тренда, чтобы откатиться. Делается отдельной таблицей `trend_prompt_history`.
- **Co-edit locking** — если 2 КМ откроют один тренд одновременно. Решается через `locked_by` + `locked_at` поле и проверку при сохранении.

Скажи, какой из этих трёх стоит делать следующим — соберу.
