
const amountInput = document.querySelector('#amount');
const categoryInput = document.querySelector('#category');
const noteInput = document.querySelector('#note');
const profit = document.querySelector('#money-plus');
const loss = document.querySelector('#money-minus');
const balanceDisplay = document.querySelector('#balance');
const form = document.querySelector('#form');
const historyList = document.querySelector('#history');
const clearAllBtn = document.querySelector('#clear-all');
const clearHistoryBtn = document.querySelector('#clear-history');
const errorMsg = document.querySelector('#error');
let transactions = [];
(() => {
  const raw = localStorage.getItem('transactions');
  if (!raw) {
    transactions = [];
    return;}
  try {
    const parsed = JSON.parse(raw);
    transactions = Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.warn('Failed to parse transactions from localStorage — resetting.', err);
    localStorage.removeItem('transactions');
    transactions = [];
  }})();
function formatAmt(amount) {
  if (typeof amount !== 'number') amount = Number(amount) || 0;
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(amount);} catch (e) {
    return `₹${amount.toFixed(2)}`;}}
function escapeHtml(str) {
  if (!str) return '';
  return String(str).replace(/[&<>"']/g, ch =>
    ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' })[ch]);}
function updateUI() {
  let totalProfit = 0;
  let totalLoss = 0;
  let currentBalance = 0;
  historyList.innerHTML = '';
  transactions.forEach(txn => {
    const amount = Number(txn.amount) || 0;
    currentBalance += amount;
    if (amount >= 0) totalProfit += amount;
    else totalLoss += amount;
     const li = document.createElement('li');
    li.classList.add(amount >= 0 ? 'plus' : 'minus');
    li.innerHTML = `
      <div class="txn-left">
        <strong>${escapeHtml(txn.category)}</strong>
        <div class="txn-note">${escapeHtml(txn.note || '')}</div>
      </div>
      <div class="txn-right">
        <span class="txn-amount">${formatAmt(amount)}</span>
        <small>[${escapeHtml(txn.date)} ${escapeHtml(txn.time)}]</small>
        <button class="delete-btn" data-id="${txn.id}">❌</button>
      </div>
    `;

    li.querySelector('.delete-btn').addEventListener('click', () => {
      deleteTransaction(txn.id);});

    historyList.appendChild(li);});
  balanceDisplay.innerText = formatAmt(currentBalance);
  profit.innerText = formatAmt(totalProfit);
  loss.innerText = formatAmt(totalLoss);
  balanceDisplay.classList.toggle('negative', currentBalance < 0);}
function saveTransactions() {
  localStorage.setItem('transactions', JSON.stringify(transactions));}
function addTransaction(amount, category, note) {
  const now = new Date();
  const txn = {
    id: Date.now(),
    amount: Number(amount),
    category,
    note,
    date: now.toLocaleDateString('en-IN'),
    time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
  transactions.push(txn);saveTransactions(); updateUI();}
function deleteTransaction(id) {
  transactions = transactions.filter(t => t.id !== id);
  saveTransactions();
  updateUI();}
form.addEventListener('submit', function (e) {
  e.preventDefault();
  errorMsg.innerText = '';
  const amount = parseFloat(amountInput.value);
  const category = categoryInput.value.trim() || 'General';
  const note = noteInput.value.trim();
  if (isNaN(amount)) {
    errorMsg.innerText = 'Enter a valid number for amount.';
    return;}
  if (amount === 0) {
    errorMsg.innerText = 'Zero amount will not be added.';
    return;
  }
  addTransaction(amount, category, note);
  amountInput.value = '';
  categoryInput.value = '';
  noteInput.value = '';
});
clearAllBtn.addEventListener('click', function () {
  if (!confirm('Are you sure you want to clear all history and reset balance?')) return;
  transactions = [];
  saveTransactions();
  updateUI();
});
clearHistoryBtn.addEventListener('click', function () {
  if (!confirm('Do you want to clear only the history? Balances will remain.')) return;
  const currentBalance = transactions.reduce((s, t) => s + (Number(t.amount) || 0), 0);
  if (currentBalance === 0) {
    transactions = [];
  } else {
    const now = new Date();
    transactions = [{
      id: Date.now(),
      amount: currentBalance,
      category: 'Carryover',
      note: 'Balance carried after clearing history',
      date: now.toLocaleDateString('en-IN'),
      time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }];
  }
 saveTransactions();updateUI();});
updateUI();
