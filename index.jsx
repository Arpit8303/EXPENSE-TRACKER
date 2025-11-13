import React, { useState, useEffect } from "react";

//Helper Functions
function formatAmt(amount) {
  if (typeof amount !== "number") amount = Number(amount) || 0;
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `₹${amount.toFixed(2)}`;
  }
}

function escapeHtml(str) {
  if (!str) return "";
  return String(str).replace(/[&<>"']/g, (ch) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch])
  );
}

//  Main App 
export default function App() {
  const [transactions, setTransactions] = useState([]);
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  //  Load from localStorage
  useEffect(() => {
    const raw = localStorage.getItem("transactions");
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      setTransactions(Array.isArray(parsed) ? parsed : []);
    } catch {
      localStorage.removeItem("transactions");
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem("transactions", JSON.stringify(transactions));
  }, [transactions]);

  
  const totalProfit = transactions
    .filter((t) => t.amount >= 0)
    .reduce((sum, t) => sum + t.amount, 0);

  const totalLoss = transactions
    .filter((t) => t.amount < 0)
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = transactions.reduce((sum, t) => sum + t.amount, 0);

  
  function addTransaction(e) {
    e.preventDefault();
    setError("");

    const amt = parseFloat(amount);
    if (isNaN(amt)) {
      setError("Enter a valid number for amount.");
      return;
    }
    if (amt === 0) {
      setError("Zero amount will not be added.");
      return;
    }

    const now = new Date();
    const newTxn = {
      id: Date.now(),
      amount: amt,
      category: category.trim() || "General",
      note: note.trim(),
      date: now.toLocaleDateString("en-IN"),
      time: now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setTransactions((prev) => [...prev, newTxn]);

    setAmount("");
    setCategory("");
    setNote("");
  }

  function deleteTransaction(id) {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  }

  function clearAll() {
    if (!window.confirm("Are you sure you want to clear all history and reset balance?")) return;
    setTransactions([]);
  }

  function clearHistory() {
    if (!window.confirm("Do you want to clear only the history? Balances will remain.")) return;

    const currentBalance = transactions.reduce(
      (s, t) => s + (Number(t.amount) || 0),
      0
    );

    if (currentBalance === 0) {
      setTransactions([]);
    } else {
      const now = new Date();
      setTransactions([
        {
          id: Date.now(),
          amount: currentBalance,
          category: "Carryover",
          note: "Balance carried after clearing history",
          date: now.toLocaleDateString("en-IN"),
          time: now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    }
  }

  // UI 
  return (
    <div className="container">
      <h2>Expense Tracker</h2>

 
      <div className="left-panel">
        <h4>Your Balance</h4>
        <h1 className={balance < 0 ? "negative" : ""}>{formatAmt(balance)}</h1>

        <div className="inc-exp-container">
          <div>
            <h4>Income</h4>
            <p className="money-plus">{formatAmt(totalProfit)}</p>
          </div>
          <div>
            <h4>Expense</h4>
            <p className="money-minus">{formatAmt(totalLoss)}</p>
          </div>
        </div>

        <h3>Add New Transaction</h3>
        {error && <p className="error-msg">{error}</p>}

        <form onSubmit={addTransaction}>
          <div className="form-control">
            <label>Amount</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount"
              required
            />
          </div>

          <div className="form-control">
            <label>Category</label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Enter category (e.g., Food)"
              required
            />
          </div>

          <div className="form-control">
            <label>Note</label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Enter note (optional)"
            />
          </div>

          <button className="btn" type="submit">
            Add
          </button>
        </form>

        <button className="btn danger-btn" onClick={clearAll}>
          Clear All
        </button>
        <button className="btn danger-btn" onClick={clearHistory}>
          Clear Only History
        </button>
      </div>

    
      <div className="right-panel">
        <h3>History</h3>
        <ul className="list">
          {transactions.map((txn) => (
            <li key={txn.id} className={txn.amount >= 0 ? "plus" : "minus"}>
              <div className="txn-left">
                <strong>{escapeHtml(txn.category)}</strong>
                <div className="txn-note">{escapeHtml(txn.note || "")}</div>
              </div>
              <div className="txn-right">
                <span className="txn-amount">{formatAmt(txn.amount)}</span>
                <small>[{txn.date} {txn.time}]</small>
                <button
                  className="delete-btn"
                  onClick={() => deleteTransaction(txn.id)}
                >
                  ❌
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
