const messageEl = document.getElementById('message');

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

export function showMessage(text, isError = true) {
  messageEl.textContent = text;
  messageEl.className = 'message ' + (isError ? 'error' : 'success');
  messageEl.hidden = false;
  setTimeout(() => { messageEl.hidden = true; }, 4000);
}

export function renderCategories(categories, type) {
  const select = document.getElementById('category');
  select.innerHTML = categories
    .filter((c) => c.type === type)
    .map((c) => `<option value="${c.id}">${escapeHtml(c.name)}</option>`)
    .join('');
}

export function renderFilterCategories(categories) {
  const select = document.getElementById('filter-category');
  const current = select.value;
  select.innerHTML =
    '<option value="">Все категории</option>' +
    categories
      .map((c) => `<option value="${c.id}">${escapeHtml(c.name)}</option>`)
      .join('');
  select.value = current;
}

export function renderSummary(transactions) {
  const income = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  const expense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  document.getElementById('sum-income').textContent = income.toFixed(2);
  document.getElementById('sum-expense').textContent = expense.toFixed(2);
  document.getElementById('sum-balance').textContent = (income - expense).toFixed(2);
}

export function renderTransactions(transactions) {
  const list = document.getElementById('transactions');
  if (transactions.length === 0) {
    list.innerHTML = '<li class="empty">Операций не найдено</li>';
    return;
  }

  list.innerHTML = transactions
    .map((t) => `
      <li class="transaction ${t.type}">
        <div class="info">
          <strong>${escapeHtml(t.category_name)}</strong>
          <span class="comment">${escapeHtml(t.comment || '')}</span>
          <small>${t.date}</small>
        </div>
        <div class="right">
          <span class="amount">${t.type === 'income' ? '+' : '−'}${t.amount.toFixed(2)}</span>
          <div class="actions">
            <button class="small secondary" data-action="edit" data-id="${t.id}">Изменить</button>
            <button class="small danger" data-action="delete" data-id="${t.id}">Удалить</button>
          </div>
        </div>
      </li>
    `)
    .join('');
}

// Переключает форму между режимами «добавление» и «редактирование»
export function setEditMode(isEditing) {
  document.getElementById('form-title').textContent =
    isEditing ? 'Редактирование операции' : 'Новая операция';
  document.getElementById('submit-btn').textContent = isEditing ? 'Сохранить' : 'Добавить';
  document.getElementById('cancel-btn').hidden = !isEditing;
}