import * as api from './api.js';
import * as ui from './ui.js';

let categories = [];
let transactions = [];
let editingId = null;

const today = () => new Date().toISOString().slice(0, 10);

// Читает значения фильтров, они уходят на сервер как параметры GET-запроса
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
    transactions = await api.getTransactions(getFilters());
    ui.renderTransactions(transactions);
    ui.renderSummary(transactions);
  } catch (err) {
    ui.showMessage(err.message);
  }
}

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

async function init() {
  try {
    categories = await api.getCategories();
    ui.renderCategories(categories, document.getElementById('type').value);
    ui.renderFilterCategories(categories);
  } catch (err) {
    ui.showMessage(err.message);
  }
  document.getElementById('date').value = today();
  await loadTransactions();
}

// Смена типа в форме: показываем только подходящие категории
document.getElementById('type').addEventListener('change', (e) => {
  ui.renderCategories(categories, e.target.value);
});

// Добавление и редактирование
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