import { useState, useEffect } from "react";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line
} from "recharts";

import "./App.css";

function App() {

  // Load transactions from LocalStorage
  const [transactions, setTransactions] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("transactions")
      ) || [];
    } catch {
      return [];
    }
  });

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("Expense");
  const [category, setCategory] = useState("Food");
  const [date, setDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  // Save transactions in LocalStorage
  useEffect(() => {
    localStorage.setItem(
      "transactions",
      JSON.stringify(transactions)
    );
  }, [transactions]);

  // Add Transaction
  const addTransaction = (e) => {

    e.preventDefault();

    if (!title.trim() || !amount || Number(amount) <= 0 || !date) {
      alert("Please enter valid details!");
      return;
    }

    const newTransaction = {
      id: crypto.randomUUID(),
      title: title.trim(),
      amount: Number(amount),
      type,
      category,
      date
    };

    setTransactions(prev => [
      newTransaction,
      ...prev
    ]);

    setTitle("");
    setAmount("");
    setType("Expense");
    setCategory("Food");
    setDate(new Date().toISOString().split("T")[0]);

  };

  // Delete Transaction
  const deleteTransaction = (id) => {

    if (window.confirm("Delete this transaction?")) {
      setTransactions(prev =>
        prev.filter(t => t.id !== id)
      );
    }

  };

  // Overall Summary
  const totalIncome = transactions
    .filter(t => t.type === "Income")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter(t => t.type === "Expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = totalIncome - totalExpense;

  // Monthly Summary
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const monthlyTransactions = transactions.filter(t => {

    const d = new Date(t.date + "T00:00:00");

    return (
      d.getMonth() === currentMonth &&
      d.getFullYear() === currentYear
    );

  });

  const monthlyIncome = monthlyTransactions
    .filter(t => t.type === "Income")
    .reduce((sum, t) => sum + t.amount, 0);

  const monthlyExpense = monthlyTransactions
    .filter(t => t.type === "Expense")
    .reduce((sum, t) => sum + t.amount, 0);

  // Search and Category Filter
  const filteredTransactions = transactions.filter(t => {

    const searchMatch = t.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const categoryMatch =
      filter === "All" || t.category === filter;

    return searchMatch && categoryMatch;

  });

  // Pie Chart Data
  const pieData = Object.values(
    transactions
      .filter(t => t.type === "Expense")
      .reduce((acc, t) => {

        if (!acc[t.category]) {
          acc[t.category] = {
            name: t.category,
            value: 0
          };
        }

        acc[t.category].value += t.amount;

        return acc;

      }, {})
  );

  const colors = [
    "#6366f1",
    "#22c55e",
    "#f97316",
    "#ec4899",
    "#06b6d4",
    "#eab308",
    "#8b5cf6",
    "#64748b"
  ];

  // Bar Chart Data
  const barData = [
    {
      name: "Income",
      amount: totalIncome
    },
    {
      name: "Expense",
      amount: totalExpense
    }
  ];

  // Line Chart Data
  const lineData = Object.values(
    transactions
      .filter(t => t.type === "Expense")
      .reduce((acc, t) => {

        if (!acc[t.date]) {
          acc[t.date] = {
            date: t.date,
            expense: 0
          };
        }

        acc[t.date].expense += t.amount;

        return acc;

      }, {})
  ).sort((a, b) => a.date.localeCompare(b.date));

  // Export CSV
  const exportCSV = () => {

    if (transactions.length === 0) {
      alert("No transactions available!");
      return;
    }

    const headers = [
      "Title",
      "Amount",
      "Type",
      "Category",
      "Date"
    ];

    const rows = transactions.map(t => [
      t.title,
      t.amount,
      t.type,
      t.category,
      t.date
    ]);

    const escapeCSV = value =>
      `"${String(value).replace(/"/g, '""')}"`;

    const csv = [
      headers,
      ...rows
    ]
      .map(row => row.map(escapeCSV).join(","))
      .join("\n");

    const blob = new Blob(
      ["\uFEFF" + csv],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "Expense_Tracker.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);

  };

  return (

    <div className="app">

      {/* Header */}

      <header className="header">

        <h2>💰 Expense Tracker</h2>

        <nav>
          <a href="#dashboard">Dashboard</a>
          <a href="#transactions">Transactions</a>
          <a href="#analytics">Analytics</a>
        </nav>

      </header>

      <main className="container" id="dashboard">

        {/* Welcome Section */}

        <section className="welcome">

          <div>
            <h1>Expense Tracker Dashboard</h1>
            <p>Manage your income and expenses easily.</p>
          </div>

          <button
            className="export-btn"
            onClick={exportCSV}
          >
            📥 Export CSV
          </button>

        </section>

        {/* Overall Summary */}

        <section className="summary">

          <div className="card income">
            <h3>Total Income</h3>
            <h2>₹{totalIncome.toFixed(2)}</h2>
          </div>

          <div className="card expense">
            <h3>Total Expense</h3>
            <h2>₹{totalExpense.toFixed(2)}</h2>
          </div>

          <div className="card balance">
            <h3>Available Balance</h3>
            <h2>₹{balance.toFixed(2)}</h2>
          </div>

        </section>

        {/* Monthly Summary */}

        <section className="monthly">

          <h2>📅 Monthly Summary</h2>

          <div className="monthly-grid">

            <div>
              <h4>Monthly Income</h4>
              <h2 className="green">
                ₹{monthlyIncome.toFixed(2)}
              </h2>
            </div>

            <div>
              <h4>Monthly Expense</h4>
              <h2 className="red">
                ₹{monthlyExpense.toFixed(2)}
              </h2>
            </div>

            <div>
              <h4>Monthly Savings</h4>
              <h2>
                ₹{(monthlyIncome - monthlyExpense).toFixed(2)}
              </h2>
            </div>

          </div>

        </section>

        {/* Add Transaction */}

        <section className="form-container">

          <h2>➕ Add New Transaction</h2>

          <form onSubmit={addTransaction}>

            <input
              type="text"
              placeholder="Transaction Name"
              value={title}
              onChange={e => setTitle(e.target.value)}
              required
            />

            <input
              type="number"
              placeholder="Amount (₹)"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              min="0.01"
              step="0.01"
              required
            />

            <select
              value={type}
              onChange={e => setType(e.target.value)}
            >
              <option value="Expense">Expense</option>
              <option value="Income">Income</option>
            </select>

            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
            >
              <option value="Food">Food</option>
              <option value="Shopping">Shopping</option>
              <option value="Transport">Transport</option>
              <option value="Education">Education</option>
              <option value="Entertainment">Entertainment</option>
              <option value="Salary">Salary</option>
              <option value="Business">Business</option>
              <option value="Other">Other</option>
            </select>

            <input
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              required
            />

            <button type="submit">
              + Add Transaction
            </button>

          </form>

        </section>

        {/* Transaction List */}

        <section className="transaction-container" id="transactions">

          <h2>📋 Recent Transactions</h2>

          <div className="filters">

            <input
              type="text"
              placeholder="🔍 Search transaction..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />

            <select
              value={filter}
              onChange={e => setFilter(e.target.value)}
            >
              <option value="All">All Categories</option>
              <option value="Food">Food</option>
              <option value="Shopping">Shopping</option>
              <option value="Transport">Transport</option>
              <option value="Education">Education</option>
              <option value="Entertainment">Entertainment</option>
              <option value="Salary">Salary</option>
              <option value="Business">Business</option>
              <option value="Other">Other</option>
            </select>

          </div>

          <div className="table-wrapper">

            <table>

              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>

                {filteredTransactions.length === 0 ? (

                  <tr>
                    <td colSpan="6" className="empty">
                      No transactions found.
                    </td>
                  </tr>

                ) : (

                  filteredTransactions.map(t => (

                    <tr key={t.id}>

                      <td>{t.title}</td>
                      <td>{t.category}</td>
                      <td>{t.date}</td>

                      <td>
                        <span className={
                          t.type === "Income"
                            ? "income-label"
                            : "expense-label"
                        }>
                          {t.type}
                        </span>
                      </td>

                      <td>
                        ₹{t.amount.toFixed(2)}
                      </td>

                      <td>
                        <button
                          className="delete-btn"
                          onClick={() => deleteTransaction(t.id)}
                        >
                          Delete
                        </button>
                      </td>

                    </tr>

                  ))

                )}

              </tbody>

            </table>

          </div>

        </section>

        {/* Analytics */}

        <section className="analytics" id="analytics">

          <h2>📊 Financial Analytics</h2>

          <div className="charts-grid">

            {/* Pie Chart */}

            <div className="chart-card">

              <h3>Expenses by Category</h3>

              {pieData.length === 0 ? (

                <p className="empty-chart">
                  Add expenses to view the chart.
                </p>

              ) : (

                <ResponsiveContainer width="100%" height={300}>

                  <PieChart>

                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      outerRadius={100}
                      label
                    >

                      {pieData.map((entry, index) => (

                        <Cell
                          key={entry.name}
                          fill={colors[index % colors.length]}
                        />

                      ))}

                    </Pie>

                    <Tooltip formatter={value => `₹${value}`} />
                    <Legend />

                  </PieChart>

                </ResponsiveContainer>

              )}

            </div>

            {/* Bar Chart */}

            <div className="chart-card">

              <h3>Income vs Expense</h3>

              <ResponsiveContainer width="100%" height={300}>

                <BarChart data={barData}>

                  <CartesianGrid strokeDasharray="3 3" />

                  <XAxis dataKey="name" />
                  <YAxis />

                  <Tooltip formatter={value => `₹${value}`} />

                  <Legend />

                  <Bar
                    dataKey="amount"
                    fill="#6366f1"
                    name="Amount"
                  />

                </BarChart>

              </ResponsiveContainer>

            </div>

            {/* Line Chart */}

            <div className="chart-card line-card">

              <h3>Daily Expense Trend</h3>

              {lineData.length === 0 ? (

                <p className="empty-chart">
                  Add expenses to view the trend.
                </p>

              ) : (

                <ResponsiveContainer width="100%" height={300}>

                  <LineChart data={lineData}>

                    <CartesianGrid strokeDasharray="3 3" />

                    <XAxis dataKey="date" />
                    <YAxis />

                    <Tooltip formatter={value => `₹${value}`} />

                    <Legend />

                    <Line
                      type="monotone"
                      dataKey="expense"
                      stroke="#ef4444"
                      strokeWidth={3}
                      name="Daily Expense"
                    />

                  </LineChart>

                </ResponsiveContainer>

              )}

            </div>

          </div>

        </section>

      </main>

      {/* Footer */}

      <footer>
        <p>© 2026 Expense Tracker | Developed using React</p>
      </footer>

    </div>

  );

}

export default App;