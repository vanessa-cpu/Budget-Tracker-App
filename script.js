class BudgetApp {
  constructor() {
    // Cache DOM
    this.balanceEl = document.getElementById("balance");
    this.form = document.getElementById("transactionForm");
    this.descEl = document.getElementById("description");
    this.amountEl = document.getElementById("amount");
    this.typeEl = document.getElementById("type");
    this.listEl = document.getElementById("transactionList");

    // Data
    this.transactions = [];

    // Events
    this.form.addEventListener("submit", (e) => {
      e.preventDefault();
      this.addTransaction();
    });

    // Event delegation for delete buttons
    this.listEl.addEventListener("click", (e) => {
      if (e.target.classList.contains("delete-btn")) {
        const id = Number(e.target.dataset.id);
        this.deleteTransaction(id);
      }
    });

    // Init
    this.loadTransactions();
    this.renderTransactions();
    this.updateBalance();
  }

  addTransaction() {
    const description = this.descEl.value.trim();
    const amountRaw = this.amountEl.value;
    const amountNum = parseFloat(amountRaw);
    const type = this.typeEl.value; // "income" | "expense"

    if (!description || isNaN(amountNum)) {
      alert("Please provide a valid description and amount.");
      return;
    }

    const transaction = {
      id: Date.now(),
      description,
      // Ensure correct sign
      amount: type === "expense" ? -Math.abs(amountNum) : Math.abs(amountNum),
      type
    };

    this.transactions.push(transaction);
    this.saveTransactions();
    this.renderTransactions();
    this.updateBalance();
    this.form.reset();
  }

  deleteTransaction(id) {
    this.transactions = this.transactions.filter(t => t.id !== id);
    this.saveTransactions();
    this.renderTransactions();
    this.updateBalance();
  }

  updateBalance() {
    // Guard against any weird values
    const safeAmounts = this.transactions
      .map(t => Number(t.amount))
      .filter(n => !isNaN(n));

    const balance = safeAmounts.reduce((sum, n) => sum + n, 0);
    this.balanceEl.textContent = `Balance: $${balance.toFixed(2)}`;
    this.balanceEl.style.color = balance >= 0 ? "#2ecc71" : "#e74c3c";
  }

  renderTransactions() {
    this.listEl.innerHTML = "";

    this.transactions.forEach(t => {
      const row = document.createElement("div");
      row.classList.add("transaction", t.type);
      row.innerHTML = `
        <span>${t.description}</span>
        <span class="transaction-amount-container">
          ${t.amount < 0 ? "-" : "+"}$${Math.abs(Number(t.amount)).toFixed(2)}
          <button class="delete-btn" data-id="${t.id}">Delete</button>
        </span>
      `;
      this.listEl.appendChild(row);
    });
  }

  saveTransactions() {
    localStorage.setItem("transactions", JSON.stringify(this.transactions));
  }

  loadTransactions() {
    const saved = localStorage.getItem("transactions");
    if (!saved) {
      this.transactions = [];
      return;
    }
    try {
      const parsed = JSON.parse(saved);
      this.transactions = this.sanitizeTransactions(parsed);
    } catch {
      // If parsing fails, start clean
      this.transactions = [];
      this.saveTransactions();
    }
  }

  // Clean any old/bad data to avoid NaN
  sanitizeTransactions(arr) {
    if (!Array.isArray(arr)) return [];
    return arr
      .filter(t =>
        t &&
        typeof t.description === "string" &&
        (t.type === "income" || t.type === "expense") &&
        !isNaN(Number(t.amount))
      )
      .map(t => ({
        id: typeof t.id === "number" ? t.id : Date.now() + Math.floor(Math.random()*1000),
        description: t.description.trim(),
        // Normalize sign based on type
        amount: t.type === "expense"
          ? -Math.abs(Number(t.amount))
          : Math.abs(Number(t.amount)),
        type: t.type
      }));
  }
}

// You can instantiate immediately since your script tag is at the bottom
new BudgetApp();

// Optional: expose a quick reset helper (run from console: clearBudgetApp())
window.clearBudgetApp = function () {
  localStorage.removeItem("transactions");
  location.reload();
};
