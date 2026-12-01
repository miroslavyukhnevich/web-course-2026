import * as api from './api.js';
import * as ui from './ui.js';

const FILTERS_KEY = 'zenmoney:filters';
const THEME_KEY = 'zenmoney:theme';

let categories = [];
let transactions = [];
let editingId = null;

const today = () => new Date().toISOString().slice(0, 10);

// ---------- localStorage: только настройки интерфейса ----------

function readStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // хранилище недоступно, не критично
  }
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  document.getElementById('theme-btn').textContent =
    theme === 'dark' ? 'Светлая тема' : 'Тёмная тема';
  writeStorage(THEME_KEY, theme);
}

function saveFilters() {
  writeStorage(FILTERS_KEY, JSON.stringify(getFilters()));
}

function restoreFilters() {
  const raw = readStorage(FILTERS_KEY);
  if (!raw) return;
  try {
    const saved = JSON.parse(raw);
    document.getElementById('filter-type').value = saved.type || '';
    document.getElementById('filter-category').value = saved.category_id || '';
    document.getElementById('filter-from').value = saved.from || '';
    document.getElementById('filter-to').value = saved.to || '';
  } catch {
    // битые данные в хранилище игнорируем
  }
}

// ---------- загрузка данных ----------

// Значения фильтров уходят на сервер как параметры GET-запроса
function getFilters() {
  return {
    type: document.getElementById('filter-type').value,
    category_id: document.getElementById('filter-category').value,
    from: document.getElementById('filter-from').value,
    to: document.getElementById('filter-to').value,
  };
}

async function loadTransactions() {
  try {
    saveFilters();
    transactions = await api.getTransactions(getFilters());
    ui.renderTransactions(transactions);
    ui.renderSummary(transactions);
  } catch (err) {
    ui.showMessage(err.message);
  }
}

// ---------- форма операции ----------

function resetForm() {
  document.getElementById('transaction-form').reset();
  document.getElementById('date').value = today();
  ui.renderCategories(categories, document.getElementById('type').value);
  editingId = null;
  ui.setEditMode(false);
}

function startEdit(id) {
  const t = transactions.find((item) => item.id === id);
  if (!t) return;

  editingId = id;
  document.getElementById('type').value = t.type;
  ui.renderCategories(categories, t.type);
  document.getElementById('category').value = t.category_id;
  document.getElementById('amount').value = t.amount;
  document.getElementById('date').value = t.date;
  document.getElementById('comment').value = t.comment || '';
  ui.setEditMode(true);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function removeTransaction(id) {
  if (!confirm('Удалить операцию?')) return;
  try {
    await api.deleteTransaction(id);
    if (editingId === id) resetForm();
    ui.showMessage('Операция удалена', false);
    await loadTransactions();
  } catch (err) {
    ui.showMessage(err.message);
  }
}

// ---------- старт ----------

async function init() {
  applyTheme(readStorage(THEME_KEY) === 'dark' ? 'dark' : 'light');

  try {
    categories = await api.getCategories();
    ui.renderCategories(categories, document.getElementById('type').value);
    ui.renderFilterCategories(categories);
    restoreFilters();
  } catch (err) {
    ui.showMessage(err.message);
  }
  document.getElementById('date').value = today();
  await loadTransactions();
}

// ---------- обработчики ----------

document.getElementById('theme-btn').addEventListener('click', () => {
  const isDark = document.documentElement.dataset.theme === 'dark';
  applyTheme(isDark ? 'light' : 'dark');
});

// Смена типа в форме: показываем только подходящие категории
document.getElementById('type').addEventListener('change', (e) => {
  ui.renderCategories(categories, e.target.value);
});

// Добавление и редактирование операции
document.getElementById('transaction-form').addEventListener('submit', async (e) => {
  e.preventDefault();

  const amount = parseFloat(document.getElementById('amount').value);
  const category_id = Number(document.getElementById('category').value);
  const date = document.getElementById('date').value;
  const comment = document.getElementById('comment').value.trim();

  // Клиентская валидация (сервер всё равно проверяет заново)
  if (!Number.isFinite(amount) || amount <= 0) {
    return ui.showMessage('Введите сумму больше 0');
  }
  if (!category_id) {
    return ui.showMessage('Выберите категорию');
  }
  if (!date) {
    return ui.showMessage('Выберите дату');
  }

  try {
    const data = { amount, category_id, date, comment };
    if (editingId) {
      await api.updateTransaction(editingId, data);
      ui.showMessage('Операция обновлена', false);
    } else {
      await api.createTransaction(data);
      ui.showMessage('Операция добавлена', false);
    }
    resetForm();
    await loadTransactions();
  } catch (err) {
    ui.showMessage(err.message);
  }
});

document.getElementById('cancel-btn').addEventListener('click', resetForm);

// Создание своей категории
document.getElementById('category-form').addEventListener('submit', async (e) => {
  e.preventDefault();

  const nameInput = document.getElementById('new-category-name');
  const name = nameInput.value.trim();
  const type = document.getElementById('new-category-type').value;

  if (!name) {
    return ui.showMessage('Введите название категории');
  }

  try {
    await api.createCategory({ name, type });
    categories = await api.getCategories();

    // Обновляем списки, сохраняя то, что уже выбрано в форме
    const categorySelect = document.getElementById('category');
    const selected = categorySelect.value;
    ui.renderCategories(categories, document.getElementById('type').value);
    categorySelect.value = selected;
    ui.renderFilterCategories(categories);

    nameInput.value = '';
    ui.showMessage('Категория создана', false);
  } catch (err) {
    ui.showMessage(err.message);
  }
});

// Кнопки «Изменить» и «Удалить» в списке (делегирование событий)
document.getElementById('transactions').addEventListener('click', (e) => {
  const button = e.target.closest('button[data-action]');
  if (!button) return;
  const id = Number(button.dataset.id);
  if (button.dataset.action === 'edit') startEdit(id);
  if (button.dataset.action === 'delete') removeTransaction(id);
});

// Фильтры: любое изменение отправляет новый запрос на сервер
document.getElementById('filters-form').addEventListener('change', loadTransactions);

document.getElementById('filter-reset').addEventListener('click', () => {
  document.getElementById('filters-form').reset();
  loadTransactions();
});

init();