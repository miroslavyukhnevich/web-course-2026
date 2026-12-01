const messageEl = document.getElementById('message');

export function showMessage(text, isError = true) {
  messageEl.textContent = text;
  messageEl.className = 'message ' + (isError ? 'error' : 'success');
  messageEl.hidden = false;
  setTimeout(() => { messageEl.hidden = true; }, 4000);
}

export function renderCategories(categories, type) {
  const select = document.getElementById('category');
  const filtered = categories.filter((c) => c.type === type);
  select.innerHTML = filtered
    .map((c) => `<option value="${c.id}">${c.name}</option>`)
    .join('');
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
    list.innerHTML = '<li class="empty">Операций пока нет</li>';
    return;
  }

  list.innerHTML = transactions
    .map((t) => `
      <li class="transaction ${t.type}">
        <div>
          <strong>${t.category_name}</strong>
          <span class="comment">${escapeHtml(t.comment || '')}</span>
          <small>${t.date}</small>
        </div>
        <span class="amount">${t.type === 'income' ? '+' : '−'}${t.amount.toFixed(2)}</span>
      </li>
    `)
    .join('');
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}