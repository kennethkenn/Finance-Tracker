import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(value);

const formatDate = (value) => {
  if (!value) {
    return "";
  }
  const [year, month, day] = String(value).slice(0, 10).split("-").map(Number);
  if (!year || !month || !day) {
    return value;
  }
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC"
  });
};

const toNumber = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const safePercent = (numerator, denominator) => {
  const top = toNumber(numerator);
  const bottom = toNumber(denominator);
  if (bottom <= 0) {
    return 0;
  }
  return Math.round((top / bottom) * 100);
};

const today = new Date().toISOString().slice(0, 10);

export default function App() {
  const [months, setMonths] = useState([]);
  const [month, setMonth] = useState("");
  const [weeklyExpenses, setWeeklyExpenses] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [recurringTransactions, setRecurringTransactions] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [incomeStreams, setIncomeStreams] = useState([]);
  const [status, setStatus] = useState({ loading: true, error: "" });
  const [modal, setModal] = useState({ open: false, type: "", mode: "create", item: null });
  const [feedback, setFeedback] = useState("");
  const [errors, setErrors] = useState([]);
  const [categories, setCategories] = useState([]);
  const [goals, setGoals] = useState([]);
  const [insights, setInsights] = useState(null);
  const [budgetForm, setBudgetForm] = useState({
    categoryId: "",
    limit: "",
    month: ""
  });
  const [recurringForm, setRecurringForm] = useState({
    name: "",
    amount: "",
    cadence: "Monthly",
    categoryId: "",
    startDate: today
  });
  const [incomeForm, setIncomeForm] = useState({
    name: "",
    amount: "",
    cadence: "Monthly"
  });
  const [transactionForm, setTransactionForm] = useState({
    label: "",
    amount: "",
    type: "expense",
    date: today,
    categoryId: "",
    accountId: ""
  });
  const [goalForm, setGoalForm] = useState({
    name: "",
    target: "",
    current: ""
  });
  const [categoryForm, setCategoryForm] = useState({
    name: "",
    groupName: ""
  });

  const baseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";

  const fetchJson = useCallback(
    async (path, options = {}) => {
      const response = await fetch(`${baseUrl}${path}`, options);
      if (!response.ok) {
        let message = `Request failed: ${response.status}`;
        try {
          const payload = await response.json();
          if (payload?.error) {
            message = payload.error;
          }
        } catch (error) {
          // ignore body parsing
        }
        throw new Error(message);
      }
      return response.json();
    },
    [baseUrl]
  );

  const loadMonths = useCallback(async () => {
    try {
      const monthsData = await fetchJson("/api/months");
      const nextMonths = monthsData.months ?? [];
      setMonths(nextMonths);
      if (!month && nextMonths.length > 0) {
        setMonth(nextMonths[0].value);
        setBudgetForm((prev) => ({ ...prev, month: nextMonths[0].value }));
      }
      setStatus({ loading: false, error: "" });
    } catch (error) {
      setStatus({
        loading: false,
        error: "Unable to reach the API."
      });
    }
  }, [fetchJson, month]);

  const loadData = useCallback(async () => {
    if (!month) {
      return;
    }

    try {
      const [
        budgetsData,
        recurringData,
        transactionsData,
        incomeData,
        categoriesData,
        goalsData,
        insightsData,
        weeklyData
      ] = await Promise.all([
        fetchJson(`/api/budgets?month=${month}`),
        fetchJson("/api/recurring"),
        fetchJson("/api/transactions"),
        fetchJson("/api/income-streams"),
        fetchJson("/api/categories"),
        fetchJson("/api/goals"),
        fetchJson(`/api/insights?month=${month}`),
        fetchJson(`/api/weekly-expenses?month=${month}`)
      ]);

      setBudgets(budgetsData.budgets ?? []);
      setRecurringTransactions(recurringData.recurring ?? []);
      setTransactions(transactionsData.transactions ?? []);
      setIncomeStreams(incomeData.incomeStreams ?? []);
      setCategories(categoriesData.categories ?? []);
      setGoals(goalsData.goals ?? []);
      setInsights(insightsData ?? null);
      setWeeklyExpenses(weeklyData.weeks ?? []);
      setStatus({ loading: false, error: "" });
    } catch (error) {
      setStatus({
        loading: false,
        error: "Unable to reach the API."
      });
    }
  }, [fetchJson, month]);

  useEffect(() => {
    setStatus({ loading: true, error: "" });
    loadMonths();
  }, [loadMonths]);

  useEffect(() => {
    setStatus({ loading: true, error: "" });
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (month) {
      setBudgetForm((prev) => ({ ...prev, month }));
    }
  }, [month]);

  const openModal = (type, mode = "create", item = null) => {
    setFeedback("");
    setModal({ open: true, type, mode, item });

    if (type === "budget") {
      setBudgetForm({
        categoryId: item?.category_id ? String(item.category_id) : "",
        limit: item?.limit ? String(item.limit) : "",
        month: item?.month || month || ""
      });
    }

    if (type === "recurring") {
      setRecurringForm({
        name: item?.name || "",
        amount: item?.amount ? String(item.amount) : "",
        cadence: item?.cadence || "Monthly",
        categoryId: item?.category_id ? String(item.category_id) : "",
        startDate: item?.start_date ? String(item.start_date).slice(0, 10) : today
      });
    }

    if (type === "income") {
      setIncomeForm({
        name: item?.name || "",
        amount: item?.amount ? String(item.amount) : "",
        cadence: item?.cadence || "Monthly"
      });
    }

    if (type === "goals") {
      setGoalForm({
        name: item?.name || "",
        target: item?.target ? String(item.target) : "",
        current: item?.current ? String(item.current) : ""
      });
    }

    if (type === "categories") {
      setCategoryForm({
        name: item?.name || "",
        groupName: item?.group_name || ""
      });
    }

    if (type === "transaction") {
      setTransactionForm({
        label: item?.label || "",
        amount: item?.amount ? String(item.amount) : "",
        type: item?.type || "expense",
        date: item?.date ? String(item.date).slice(0, 10) : today,
        categoryId: item?.category_id ? String(item.category_id) : "",
        accountId: item?.account_id ? String(item.account_id) : ""
      });
    }
  };

  const closeModal = () => setModal({ open: false, type: "", mode: "create", item: null });
  const pushError = (message) => {
    setErrors((prev) => [{ id: Date.now(), message }, ...prev].slice(0, 3));
  };
  const dismissError = (id) => {
    setErrors((prev) => prev.filter((item) => item.id !== id));
  };

  const postJson = async (path, body) =>
    fetchJson(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });

  const putJson = async (path, body) =>
    fetchJson(path, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });

  const deleteJson = async (path) =>
    fetchJson(path, {
      method: "DELETE"
    });

  const handleBudgetSubmit = async (event) => {
    event.preventDefault();
    const isEdit = modal.mode === "edit" && modal.item?.id;
    try {
      const payload = {
        categoryId: Number(budgetForm.categoryId),
        limit: Number(budgetForm.limit),
        month: budgetForm.month
      };
      if (isEdit) {
        await putJson(`/api/budgets/${modal.item.id}`, payload);
        setFeedback("Budget updated.");
      } else {
        await postJson("/api/budgets", payload);
        setFeedback("Budget added.");
      }
      closeModal();
      loadData();
    } catch (error) {
      const message = error?.message || "Could not save budget.";
      setFeedback(message);
      pushError(message);
    }
  };

  const handleRecurringSubmit = async (event) => {
    event.preventDefault();
    const isEdit = modal.mode === "edit" && modal.item?.id;
    try {
      const payload = {
        name: recurringForm.name,
        amount: Number(recurringForm.amount),
        cadence: recurringForm.cadence,
        categoryId: recurringForm.categoryId ? Number(recurringForm.categoryId) : null,
        startDate: recurringForm.startDate
      };
      if (isEdit) {
        await putJson(`/api/recurring/${modal.item.id}`, payload);
        setFeedback("Recurring transaction updated.");
      } else {
        await postJson("/api/recurring", payload);
        setFeedback("Recurring transaction added.");
      }
      closeModal();
      loadData();
    } catch (error) {
      const message =
        error?.message ||
        (isEdit
          ? "Could not update recurring transaction."
          : "Could not create recurring transaction.");
      setFeedback(message);
      pushError(message);
    }
  };

  const handleIncomeSubmit = async (event) => {
    event.preventDefault();
    const isEdit = modal.mode === "edit" && modal.item?.id;
    try {
      const payload = {
        name: incomeForm.name,
        amount: Number(incomeForm.amount),
        cadence: incomeForm.cadence
      };
      if (isEdit) {
        await putJson(`/api/income-streams/${modal.item.id}`, payload);
        setFeedback("Income stream updated.");
      } else {
        await postJson("/api/income-streams", payload);
        setFeedback("Income stream added.");
      }
      closeModal();
      loadData();
    } catch (error) {
      const message =
        error?.message ||
        (isEdit ? "Could not update income stream." : "Could not create income stream.");
      setFeedback(message);
      pushError(message);
    }
  };

  const handleGoalSubmit = async (event) => {
    event.preventDefault();
    const isEdit = modal.mode === "edit" && modal.item?.id;
    try {
      const payload = {
        name: goalForm.name,
        target: Number(goalForm.target),
        current: goalForm.current ? Number(goalForm.current) : 0
      };
      if (isEdit) {
        await putJson(`/api/goals/${modal.item.id}`, payload);
        setFeedback("Goal updated.");
      } else {
        await postJson("/api/goals", payload);
        setFeedback("Goal added.");
      }
      closeModal();
      setGoalForm({ name: "", target: "", current: "" });
      loadData();
    } catch (error) {
      const message = error?.message || (isEdit ? "Could not update goal." : "Could not create goal.");
      setFeedback(message);
      pushError(message);
    }
  };

  const handleCategorySubmit = async (event) => {
    event.preventDefault();
    const isEdit = modal.mode === "edit" && modal.item?.id;
    try {
      const payload = {
        name: categoryForm.name,
        groupName: categoryForm.groupName
      };
      if (isEdit) {
        await putJson(`/api/categories/${modal.item.id}`, payload);
        setFeedback("Category updated.");
      } else {
        await postJson("/api/categories", payload);
        setFeedback("Category added.");
      }
      closeModal();
      setCategoryForm({ name: "", groupName: "" });
      loadData();
    } catch (error) {
      const message =
        error?.message || (isEdit ? "Could not update category." : "Could not create category.");
      setFeedback(message);
      pushError(message);
    }
  };

  const handleTransactionSubmit = async (event) => {
    event.preventDefault();
    const isEdit = modal.mode === "edit" && modal.item?.id;
    try {
      const payload = {
        label: transactionForm.label,
        amount: Number(transactionForm.amount),
        type: transactionForm.type,
        date: transactionForm.date,
        categoryId: transactionForm.categoryId ? Number(transactionForm.categoryId) : null,
        accountId: transactionForm.accountId ? Number(transactionForm.accountId) : null
      };
      if (isEdit) {
        await putJson(`/api/transactions/${modal.item.id}`, payload);
        setFeedback("Transaction updated.");
      } else {
        await postJson("/api/transactions", payload);
        setFeedback("Transaction added.");
      }
      closeModal();
      loadData();
    } catch (error) {
      const message =
        error?.message ||
        (isEdit ? "Could not update transaction." : "Could not create transaction.");
      setFeedback(message);
      pushError(message);
    }
  };

  const handleExport = () => {
    const rows = [
      ["Transaction", "Date", "Amount", "Type"],
      ...transactions.map((item) => [item.label, item.date, item.amount, item.type])
    ];
    const csv = rows.map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `transactions-${month}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    setFeedback("Export downloaded.");
  };

  const confirmDelete = (label) =>
    window.confirm(`Delete ${label}? This action cannot be undone.`);

  const handleDeleteCategory = async (category) => {
    if (!confirmDelete(`category "${category.name}"`)) {
      return;
    }
    try {
      await deleteJson(`/api/categories/${category.id}`);
      setFeedback("Category deleted.");
      loadData();
    } catch (error) {
      const message = error?.message || "Could not delete category.";
      setFeedback(message);
      pushError(message);
    }
  };

  const handleDeleteBudget = async (budget) => {
    if (!confirmDelete(`budget for ${budget.category}`)) {
      return;
    }
    try {
      await deleteJson(`/api/budgets/${budget.id}`);
      setFeedback("Budget deleted.");
      loadData();
    } catch (error) {
      const message = error?.message || "Could not delete budget.";
      setFeedback(message);
      pushError(message);
    }
  };

  const handleDeleteRecurring = async (item) => {
    if (!confirmDelete(`recurring transaction "${item.name}"`)) {
      return;
    }
    try {
      await deleteJson(`/api/recurring/${item.id}`);
      setFeedback("Recurring transaction deleted.");
      loadData();
    } catch (error) {
      const message = error?.message || "Could not delete recurring transaction.";
      setFeedback(message);
      pushError(message);
    }
  };

  const handleDeleteIncome = async (item) => {
    if (!confirmDelete(`income stream "${item.name}"`)) {
      return;
    }
    try {
      await deleteJson(`/api/income-streams/${item.id}`);
      setFeedback("Income stream deleted.");
      loadData();
    } catch (error) {
      const message = error?.message || "Could not delete income stream.";
      setFeedback(message);
      pushError(message);
    }
  };

  const handleDeleteGoal = async (goal) => {
    if (!confirmDelete(`goal "${goal.name}"`)) {
      return;
    }
    try {
      await deleteJson(`/api/goals/${goal.id}`);
      setFeedback("Goal deleted.");
      loadData();
    } catch (error) {
      const message = error?.message || "Could not delete goal.";
      setFeedback(message);
      pushError(message);
    }
  };

  const handleDeleteTransaction = async (item) => {
    if (!confirmDelete(`transaction "${item.label}"`)) {
      return;
    }
    try {
      await deleteJson(`/api/transactions/${item.id}`);
      setFeedback("Transaction deleted.");
      loadData();
    } catch (error) {
      const message = error?.message || "Could not delete transaction.";
      setFeedback(message);
      pushError(message);
    }
  };

  const totals = useMemo(() => {
    const income = incomeStreams.reduce((sum, item) => sum + toNumber(item.amount), 0);
    const recurring = recurringTransactions.reduce((sum, item) => sum + toNumber(item.amount), 0);
    const budgeted = budgets.reduce((sum, item) => sum + toNumber(item.limit), 0);
    const spent =
      budgets.reduce((sum, item) => sum + toNumber(item.spent), 0) + recurring;
    const savingsRate = income === 0 ? 0 : Math.max((income - spent) / income, 0);

    return {
      income,
      recurring,
      budgeted,
      spent,
      savingsRate
    };
  }, [budgets, incomeStreams, recurringTransactions]);

  const healthScore = Math.min(Math.round(totals.savingsRate * 100 + 25), 100);

  return (
    <div className="page">
      <header className="hero">
        <div>
          <p className="eyebrow">Personal Finance Tracker</p>
          <h1>Monthly finance overview</h1>
          <p className="lede">
            Track income, budgets, recurring bills and savings goals for the selected month.
          </p>
          {status.error && <p className="status">{status.error}</p>}
          {status.loading && <p className="status">Loading live data...</p>}
        </div>
        <div className="month-select">
          <label htmlFor="month">Reporting month</label>
          <select id="month" value={month} onChange={(event) => setMonth(event.target.value)}>
            {!months.length && <option value="">No months yet</option>}
            {months.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </header>

      <section className="summary-grid">
        <article className="card highlight">
          <h3>Net Cashflow</h3>
          <p className="metric">{formatCurrency(totals.income - totals.spent)}</p>
          <p className="muted">After recurring + budgeted spend</p>
        </article>
        <article className="card">
          <h3>Income Streams</h3>
          <p className="metric">{formatCurrency(totals.income)}</p>
          <p className="muted">{incomeStreams.length} active sources</p>
        </article>
        <article className="card">
          <h3>Recurring Commitments</h3>
          <p className="metric">{formatCurrency(totals.recurring)}</p>
          <p className="muted">{recurringTransactions.length} automated bills</p>
        </article>
        <article className="card">
          <h3>Financial Health</h3>
          <div className="health">
            <svg
              className="health-ring"
              viewBox="0 0 56 56"
              role="img"
              aria-label={`Financial health score ${healthScore} of 100`}
            >
              <circle cx="28" cy="28" r="23" fill="none" stroke="#e9ecef" strokeWidth="5" />
              <circle
                cx="28"
                cy="28"
                r="23"
                fill="none"
                stroke="#0d6efd"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={`${(Math.max(0, healthScore) / 100) * 144.5} 144.5`}
                transform="rotate(-90 28 28)"
              />
              <text
                x="28"
                y="31.5"
                textAnchor="middle"
                fontSize="12"
                fontWeight="600"
                fill="#212529"
              >
                {healthScore}
              </text>
            </svg>
            <div>
              <p className="muted">Savings rate</p>
              <p className="metric">{Math.round(totals.savingsRate * 100)}%</p>
            </div>
          </div>
        </article>
      </section>

      <section className="grid">
        <article className="card span-2">
          <div className="card-head">
            <h3>Weekly Expenses</h3>
            <p className="muted">{month} snapshot</p>
          </div>
          <div className="chart-container">
            {weeklyExpenses.length === 0 ? (
              <p className="muted">No weekly expenses yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weeklyExpenses} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e9ecef" vertical={false} />
                  <XAxis dataKey="week" tickLine={false} axisLine={{ stroke: "#dee2e6" }} />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) =>
                      value >= 1000
                        ? `$${(value / 1000).toFixed(value % 1000 === 0 ? 0 : 1)}k`
                        : `$${Math.round(value)}`
                    }
                  />
                  <Tooltip
                    formatter={(value) => formatCurrency(toNumber(value))}
                    contentStyle={{
                      borderRadius: 6,
                      border: "1px solid #dee2e6",
                      boxShadow: "0 1px 2px rgba(33,37,41,0.06)",
                      fontSize: 12.5
                    }}
                    labelStyle={{ fontWeight: 600, color: "#212529" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="amount"
                    stroke="#0d6efd"
                    strokeWidth={2}
                    fill="#0d6efd"
                    fillOpacity={0.12}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </article>
        <article className="card">
          <div className="card-head">
            <h3>Savings Goals</h3>
            <button className="ghost" onClick={() => openModal("goals")}>
              Adjust targets
            </button>
          </div>
          <div className="goal-list">
            {goals.map((goal) => {
              const progress = safePercent(goal.current, goal.target);
              return (
                <div key={goal.id} className="goal">
                  <div>
                    <p>{goal.name}</p>
                    <span className="muted">
                      {formatCurrency(toNumber(goal.current))} of {formatCurrency(toNumber(goal.target))}
                    </span>
                  </div>
                  <div className="progress">
                    <div className="progress-fill" style={{ width: `${progress}%` }} />
                  </div>
                  <div className="item-actions">
                    <span className="muted">{progress}%</span>
                    <button className="tiny" onClick={() => openModal("goals", "edit", goal)}>
                      Edit
                    </button>
                    <button className="tiny danger" onClick={() => handleDeleteGoal(goal)}>
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </article>
      </section>

      <section className="grid">
        <article className="card">
          <div className="card-head">
            <h3>Budgets</h3>
            <div className="card-actions">
              <button className="ghost" onClick={() => openModal("categories")}>
                Add category
              </button>
              <button className="ghost" onClick={() => openModal("budget")}>
                New budget
              </button>
            </div>
          </div>
          <div className="budget-list">
            {budgets.map((budget) => {
              const usage = safePercent(budget.spent, budget.limit);
              return (
                <div key={budget.id} className="budget">
                  <div>
                    <p>{budget.category}</p>
                    <span className="muted">
                      {formatCurrency(toNumber(budget.spent))} of {formatCurrency(toNumber(budget.limit))}
                    </span>
                  </div>
                  <div className="progress">
                    <div className="progress-fill" style={{ width: `${Math.min(usage, 100)}%` }} />
                  </div>
                  <div className="item-actions">
                    <span className={usage > 90 ? "alert" : "muted"}>{usage}%</span>
                    <button className="tiny" onClick={() => openModal("budget", "edit", budget)}>
                      Edit
                    </button>
                    <button className="tiny danger" onClick={() => handleDeleteBudget(budget)}>
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </article>
        <article className="card">
          <div className="card-head">
            <h3>Recurring Transactions</h3>
            <button className="ghost" onClick={() => openModal("recurring")}>
              Manage
            </button>
          </div>
          <div className="stack">
            {recurringTransactions.map((item) => (
              <div key={item.id} className="line-item">
                <div>
                  <p>{item.name}</p>
                  <span className="muted">
                    {item.cadence} - {item.category || "Uncategorized"}
                  </span>
                </div>
                <div className="item-actions">
                <strong>{formatCurrency(toNumber(item.amount))}</strong>
                  <button className="tiny" onClick={() => openModal("recurring", "edit", item)}>
                    Edit
                  </button>
                  <button className="tiny danger" onClick={() => handleDeleteRecurring(item)}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </article>
        <article className="card">
          <div className="card-head">
            <h3>Income Streams</h3>
            <button className="ghost" onClick={() => openModal("income")}>
              Add stream
            </button>
          </div>
          <div className="stack">
            {incomeStreams.map((item) => (
              <div key={item.id} className="line-item">
                <div>
                  <p>{item.name}</p>
                  <span className="muted">{item.cadence}</span>
                </div>
                <div className="item-actions">
                  <strong>{formatCurrency(toNumber(item.amount))}</strong>
                  <button className="tiny" onClick={() => openModal("income", "edit", item)}>
                    Edit
                  </button>
                  <button className="tiny danger" onClick={() => handleDeleteIncome(item)}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="grid">
        <article className="card span-2">
          <div className="card-head">
            <h3>Recent Activity</h3>
            <div className="card-actions">
              <button className="ghost" onClick={() => openModal("transaction")}>
                Add transaction
              </button>
              <button className="ghost" onClick={handleExport}>
                Export
              </button>
            </div>
          </div>
          <div className="table">
            <div className="table-row table-head">
              <span>Transaction</span>
              <span>Date</span>
              <span>Amount</span>
              <span>Type</span>
              <span>Actions</span>
            </div>
            {transactions.map((item) => (
              <div key={item.id} className="table-row">
                <span>{item.label}</span>
                <span>{formatDate(item.date)}</span>
                <span className={toNumber(item.amount) < 0 ? "neg" : "pos"}>
                  {formatCurrency(toNumber(item.amount))}
                </span>
                <span className="pill">{item.type}</span>
                <div className="item-actions">
                  <button className="tiny" onClick={() => openModal("transaction", "edit", item)}>
                    Edit
                  </button>
                  <button className="tiny danger" onClick={() => handleDeleteTransaction(item)}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </article>
        <article className="card">
          <div className="card-head">
            <h3>Insights</h3>
            <button className="ghost" onClick={() => openModal("insights")}>
              See more
            </button>
          </div>
          <div className="stack">
            <div className="insight">
              <strong>Top category</strong>
              <p className="muted">
                {insights?.topCategory?.name
                  ? `${insights.topCategory.name} leads with ${formatCurrency(
                      Number(insights.topCategory.total)
                    )}.`
                  : "No expense activity yet."}
              </p>
            </div>
            <div className="insight">
              <strong>Budget alert</strong>
              <p className="muted">
                {insights?.budgetAlert?.name
                  ? `${insights.budgetAlert.name} is at ${safePercent(
                      insights.budgetAlert.spent,
                      insights.budgetAlert.limit
                    )}% of its limit.`
                  : "No budgets configured."}
              </p>
            </div>
            <div className="insight">
              <strong>Cash buffer</strong>
              <p className="muted">
                {insights ? `${insights.cashBufferMonths} months of recurring covered.` : ""}
              </p>
            </div>
          </div>
        </article>
      </section>

      {errors.length > 0 && (
        <div className="error-stack">
          {errors.map((item) => (
            <div key={item.id} className="error-banner">
              <span>{item.message}</span>
              <button className="tiny" onClick={() => dismissError(item.id)}>
                Dismiss
              </button>
            </div>
          ))}
        </div>
      )}

      {feedback && <div className="toast">{feedback}</div>}

      {modal.open && (
        <div className="modal">
          <div className="modal-card">
            <div className="modal-head">
              <h3>
                {modal.type === "budget" &&
                  (modal.mode === "edit" ? "Edit Budget" : "Add Budget")}
                {modal.type === "recurring" &&
                  (modal.mode === "edit"
                    ? "Edit Recurring Transaction"
                    : "Add Recurring Transaction")}
                {modal.type === "income" &&
                  (modal.mode === "edit" ? "Edit Income Stream" : "Add Income Stream")}
                {modal.type === "goals" &&
                  (modal.mode === "edit" ? "Edit Savings Goal" : "Savings Goals")}
                {modal.type === "insights" && "Insights"}
                {modal.type === "categories" &&
                  (modal.mode === "edit" ? "Edit Category" : "Add Category")}
                {modal.type === "transaction" &&
                  (modal.mode === "edit" ? "Edit Transaction" : "Add Transaction")}
              </h3>
              <button className="ghost" onClick={closeModal}>
                Close
              </button>
            </div>

            {modal.type === "budget" && (
              <form className="modal-form" onSubmit={handleBudgetSubmit}>
                <label>
                  Category
                  <select
                    value={budgetForm.categoryId}
                    onChange={(event) =>
                      setBudgetForm((prev) => ({ ...prev, categoryId: event.target.value }))
                    }
                    required
                  >
                    <option value="">Select category</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.group_name} - {category.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Monthly limit
                  <input
                    type="number"
                    value={budgetForm.limit}
                    onChange={(event) =>
                      setBudgetForm((prev) => ({ ...prev, limit: event.target.value }))
                    }
                    required
                  />
                </label>
                <label>
                  Month (YYYY-MM)
                  <input
                    type="text"
                    value={budgetForm.month}
                    onChange={(event) =>
                      setBudgetForm((prev) => ({ ...prev, month: event.target.value }))
                    }
                    required
                  />
                </label>
                <button className="primary" type="submit">
                  {modal.mode === "edit" ? "Update budget" : "Save budget"}
                </button>
              </form>
            )}

            {modal.type === "recurring" && (
              <form className="modal-form" onSubmit={handleRecurringSubmit}>
                <label>
                  Name
                  <input
                    type="text"
                    value={recurringForm.name}
                    onChange={(event) =>
                      setRecurringForm((prev) => ({ ...prev, name: event.target.value }))
                    }
                    required
                  />
                </label>
                <label>
                  Amount
                  <input
                    type="number"
                    value={recurringForm.amount}
                    onChange={(event) =>
                      setRecurringForm((prev) => ({ ...prev, amount: event.target.value }))
                    }
                    required
                  />
                </label>
                <label>
                  Cadence
                  <select
                    value={recurringForm.cadence}
                    onChange={(event) =>
                      setRecurringForm((prev) => ({ ...prev, cadence: event.target.value }))
                    }
                  >
                    <option>Monthly</option>
                    <option>Quarterly</option>
                    <option>Yearly</option>
                  </select>
                </label>
                <label>
                  Category (optional)
                  <select
                    value={recurringForm.categoryId}
                    onChange={(event) =>
                      setRecurringForm((prev) => ({
                        ...prev,
                        categoryId: event.target.value
                      }))
                    }
                  >
                    <option value="">No category</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.group_name} - {category.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Start date
                  <input
                    type="date"
                    value={recurringForm.startDate}
                    onChange={(event) =>
                      setRecurringForm((prev) => ({ ...prev, startDate: event.target.value }))
                    }
                    required
                  />
                </label>
                <button className="primary" type="submit">
                  {modal.mode === "edit" ? "Update recurring" : "Save recurring"}
                </button>
              </form>
            )}

            {modal.type === "income" && (
              <form className="modal-form" onSubmit={handleIncomeSubmit}>
                <label>
                  Name
                  <input
                    type="text"
                    value={incomeForm.name}
                    onChange={(event) =>
                      setIncomeForm((prev) => ({ ...prev, name: event.target.value }))
                    }
                    required
                  />
                </label>
                <label>
                  Amount
                  <input
                    type="number"
                    value={incomeForm.amount}
                    onChange={(event) =>
                      setIncomeForm((prev) => ({ ...prev, amount: event.target.value }))
                    }
                    required
                  />
                </label>
                <label>
                  Cadence
                  <select
                    value={incomeForm.cadence}
                    onChange={(event) =>
                      setIncomeForm((prev) => ({ ...prev, cadence: event.target.value }))
                    }
                  >
                    <option>Monthly</option>
                    <option>Quarterly</option>
                    <option>Yearly</option>
                  </select>
                </label>
                <button className="primary" type="submit">
                  {modal.mode === "edit" ? "Update stream" : "Save stream"}
                </button>
              </form>
            )}

            {modal.type === "transaction" && (
              <form className="modal-form" onSubmit={handleTransactionSubmit}>
                <label>
                  Label
                  <input
                    type="text"
                    value={transactionForm.label}
                    onChange={(event) =>
                      setTransactionForm((prev) => ({ ...prev, label: event.target.value }))
                    }
                    required
                  />
                </label>
                <label>
                  Amount
                  <input
                    type="number"
                    value={transactionForm.amount}
                    onChange={(event) =>
                      setTransactionForm((prev) => ({ ...prev, amount: event.target.value }))
                    }
                    required
                  />
                </label>
                <label>
                  Type
                  <select
                    value={transactionForm.type}
                    onChange={(event) =>
                      setTransactionForm((prev) => ({ ...prev, type: event.target.value }))
                    }
                  >
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </label>
                <label>
                  Date
                  <input
                    type="date"
                    value={transactionForm.date}
                    onChange={(event) =>
                      setTransactionForm((prev) => ({ ...prev, date: event.target.value }))
                    }
                    required
                  />
                </label>
                <label>
                  Category (optional)
                  <select
                    value={transactionForm.categoryId}
                    onChange={(event) =>
                      setTransactionForm((prev) => ({
                        ...prev,
                        categoryId: event.target.value
                      }))
                    }
                  >
                    <option value="">No category</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.group_name} - {category.name}
                      </option>
                    ))}
                  </select>
                </label>
                <button className="primary" type="submit">
                  {modal.mode === "edit" ? "Update transaction" : "Save transaction"}
                </button>
              </form>
            )}

            {modal.type === "goals" && (
              <div className="modal-content">
                <form className="modal-form" onSubmit={handleGoalSubmit}>
                  <label>
                    Goal name
                    <input
                      type="text"
                      value={goalForm.name}
                      onChange={(event) =>
                        setGoalForm((prev) => ({ ...prev, name: event.target.value }))
                      }
                      required
                    />
                  </label>
                  <label>
                    Target amount
                    <input
                      type="number"
                      value={goalForm.target}
                      onChange={(event) =>
                        setGoalForm((prev) => ({ ...prev, target: event.target.value }))
                      }
                      required
                    />
                  </label>
                  <label>
                    Current amount
                    <input
                      type="number"
                      value={goalForm.current}
                      onChange={(event) =>
                        setGoalForm((prev) => ({ ...prev, current: event.target.value }))
                      }
                    />
                  </label>
                  <button className="primary" type="submit">
                    {modal.mode === "edit" ? "Update goal" : "Add goal"}
                  </button>
                </form>
                <div className="stack">
                  {goals.map((goal) => (
                    <div key={goal.id} className="line-item">
                      <div>
                        <p>{goal.name}</p>
                        <span className="muted">
                          {formatCurrency(toNumber(goal.current))} of {formatCurrency(toNumber(goal.target))}
                        </span>
                      </div>
                      <div className="item-actions">
                        <strong>{safePercent(goal.current, goal.target)}%</strong>
                        <button
                          className="tiny"
                          onClick={() => openModal("goals", "edit", goal)}
                        >
                          Edit
                        </button>
                        <button className="tiny danger" onClick={() => handleDeleteGoal(goal)}>
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {modal.type === "insights" && (
              <div className="modal-content">
                <p className="muted">Live insights for {month}.</p>
                <div className="stack">
                  <div className="insight">
                    <strong>Top category</strong>
                    <p className="muted">
                      {insights?.topCategory?.name
                        ? `${insights.topCategory.name} leads with ${formatCurrency(
                            Number(insights.topCategory.total)
                          )}.`
                        : "No expense activity yet."}
                    </p>
                  </div>
                  <div className="insight">
                    <strong>Budget alert</strong>
                    <p className="muted">
                      {insights?.budgetAlert?.name
                        ? `${insights.budgetAlert.name} is at ${safePercent(
                            insights.budgetAlert.spent,
                            insights.budgetAlert.limit
                          )}% of its limit.`
                        : "No budgets configured."}
                    </p>
                  </div>
                  <div className="insight">
                    <strong>Cash buffer</strong>
                    <p className="muted">
                      {insights ? `${insights.cashBufferMonths} months of recurring covered.` : ""}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {modal.type === "categories" && (
              <div className="modal-content">
                <form className="modal-form" onSubmit={handleCategorySubmit}>
                  <label>
                    Category name
                    <input
                      type="text"
                      value={categoryForm.name}
                      onChange={(event) =>
                        setCategoryForm((prev) => ({ ...prev, name: event.target.value }))
                      }
                      required
                    />
                  </label>
                  <label>
                    Group name
                    <input
                      type="text"
                      value={categoryForm.groupName}
                      onChange={(event) =>
                        setCategoryForm((prev) => ({
                          ...prev,
                          groupName: event.target.value
                        }))
                      }
                      required
                    />
                  </label>
                  <button className="primary" type="submit">
                    {modal.mode === "edit" ? "Update category" : "Add category"}
                  </button>
                </form>
                <div className="stack">
                  {categories.map((category) => (
                    <div key={category.id} className="line-item">
                      <div>
                        <p>{category.name}</p>
                        <span className="muted">{category.group_name}</span>
                      </div>
                      <div className="item-actions">
                        <button
                          className="tiny"
                          onClick={() => openModal("categories", "edit", category)}
                        >
                          Edit
                        </button>
                        <button
                          className="tiny danger"
                          onClick={() => handleDeleteCategory(category)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
