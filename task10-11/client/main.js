import * as api from './api.js';
import * as ui from './ui.js';

let categories = [];

async function loadTransactions() {
  try {
    const transactions = await api.getTransactions();
    ui.renderTransactions(transactions);
    ui.renderSummary(transactions);
  } catch (err) {
    ui.showMessage(err.message);
  }
}

async function init() {
  try {
    categories = await api.getCategories();
    ui.renderCategories(categories, document.getElementById('type').value);
  } catch (err) {
    ui.showMessage(err.message);
  }
  await loadTransactions();

  document.getElementById('date').value = new Date().toISOString().slice(0, 10);
}

document.getElementById('type').addEventListener('change', (e) => {
  ui.renderCategories(categories, e.target.value);
});

document.getElementById('transaction-form').addEventListener('submit', async (e) => {
  e.preventDefault();

  const amount = parseFloat(document.getElementById('amount').value);
  const category_id = Number(document.getElementById('category').value);
  const date = document.getElementById('date').value;
  const comment = document.getElementById('comment').value.trim();

  // Клиентская валидация (для удобства, сервер всё равно проверяет заново)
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
    await api.createTransaction({ amount, category_id, date, comment });
    e.target.reset();
    document.getElementById('date').value = new Date().toISOString().slice(0, 10);
    ui.renderCategories(categories, document.getElementById('type').value);
    ui.showMessage('Операция добавлена', false);
    await loadTransactions();
  } catch (err) {
    ui.showMessage(err.message);
  }
});

init();