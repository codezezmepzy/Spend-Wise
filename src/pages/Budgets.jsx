
import { useEffect, useMemo, useState } from 'react'
import { formatAmount } from '../utils/formatters'

const categories = [
  'Food',
  'Shopping',
  'Transport',
  'Entertainment',
  'Bills',
  'Health',
  'Education',
  'Other',
]

const STORAGE_KEY = 'spendwise-budgets'

function getCurrentMonth() {
  const today = new Date()
  return `${today.getFullYear()}-${String(
    today.getMonth() + 1
  ).padStart(2, '0')}`
}

function getSavedBudgets() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)

    return saved
      ? JSON.parse(saved)
      : { monthlyLimit: '', categoryLimits: {} }
  } catch {
    return { monthlyLimit: '', categoryLimits: {} }
  }
}

function Budgets({ transactions }) {
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth)
  const [budgetSettings, setBudgetSettings] = useState(getSavedBudgets)

  const [monthlyDraft, setMonthlyDraft] = useState(
    () => getSavedBudgets().monthlyLimit
  )

  const [categoryDrafts, setCategoryDrafts] = useState(
    () => getSavedBudgets().categoryLimits || {}
  )

  const [editingMonthly, setEditingMonthly] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(budgetSettings))
  }, [budgetSettings])

  const monthlyExpenses = useMemo(() => {
    return transactions.filter(
      (transaction) =>
        transaction.type === 'expense' &&
        transaction.date?.startsWith(selectedMonth)
    )
  }, [transactions, selectedMonth])

  const totalSpent = monthlyExpenses.reduce(
    (total, transaction) => total + Number(transaction.amount),
    0
  )

  const monthlyLimit = Number(budgetSettings.monthlyLimit) || 0
  const remaining = monthlyLimit - totalSpent

  const overallProgress =
    monthlyLimit > 0
      ? Math.min((totalSpent / monthlyLimit) * 100, 100)
      : 0

  const categorySpending = categories.map((category) => {
    const spent = monthlyExpenses
      .filter((transaction) => transaction.category === category)
      .reduce(
        (total, transaction) => total + Number(transaction.amount),
        0
      )

    const limit =
      Number(budgetSettings.categoryLimits[category]) || 0

    return {
      name: category,
      spent,
      limit,
      remaining: limit - spent,
      progress:
        limit > 0 ? Math.min((spent / limit) * 100, 100) : 0,
    }
  })

  const formattedMonth = new Date(
    `${selectedMonth}-01T00:00:00`
  ).toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  })

  function setMonthlyBudget() {
    const value = Number(monthlyDraft)

    if (!monthlyDraft || !Number.isFinite(value) || value <= 0) {
      return
    }

    setBudgetSettings((previous) => ({
      ...previous,
      monthlyLimit: String(value),
    }))

    setMonthlyDraft(String(value))
    setEditingMonthly(false)
  }

  function cancelMonthlyEdit() {
    setMonthlyDraft(budgetSettings.monthlyLimit || '')
    setEditingMonthly(false)
  }

  function setCategoryBudget(category) {
    const value = Number(categoryDrafts[category])

    if (
      !categoryDrafts[category] ||
      !Number.isFinite(value) ||
      value <= 0
    ) {
      return
    }

    setBudgetSettings((previous) => ({
      ...previous,
      categoryLimits: {
        ...previous.categoryLimits,
        [category]: String(value),
      },
    }))

    setCategoryDrafts((previous) => ({
      ...previous,
      [category]: String(value),
    }))

    setEditingCategory(null)
  }

  function cancelCategoryEdit(category) {
    setCategoryDrafts((previous) => ({
      ...previous,
      [category]: budgetSettings.categoryLimits[category] || '',
    }))

    setEditingCategory(null)
  }

  function getProgressColor(progress) {
    if (progress >= 100) return 'over-budget'
    if (progress >= 80) return 'near-limit'
    return 'within-budget'
  }

  return (
    <main className="main-content budgets-page">
      <div className="page-header">
        <div>
          <h1>Budgets</h1>
          <p>Plan your spending and stay in control of your money.</p>
        </div>

        <div className="budget-month-selector">
          <input
            className="budget-month-input"
            type="month"
            value={selectedMonth}
            onChange={(event) => setSelectedMonth(event.target.value)}
          />
          <span>
            Showing budget activity for <strong>{formattedMonth}</strong>
          </span>
        </div>
      </div>

      {/* Monthly Budget */}

      <section className="budget-overview">
        <div className="budget-overview-header">
          <div>
            <p>Monthly spending limit</p>
            <h2>{formatAmount(monthlyLimit)}</h2>
          </div>

          <div className="budget-overview-icon">₹</div>
        </div>

        <div className="monthly-budget-input">
          <label>
            {monthlyLimit > 0 ? 'Your monthly budget' : 'Set monthly budget'}
          </label>

          {monthlyLimit > 0 && !editingMonthly ? (
            <div className="saved-budget-display">
              <strong>{formatAmount(monthlyLimit)}</strong>

              <button
                type="button"
                className="edit-budget-button"
                onClick={() => {
                  setMonthlyDraft(String(monthlyLimit))
                  setEditingMonthly(true)
                }}
              >
                Edit
              </button>
            </div>
          ) : (
            <div className="budget-input-actions">
              <input
                type="number"
                min="1"
                placeholder="Enter your monthly limit"
                value={monthlyDraft}
                onChange={(event) => setMonthlyDraft(event.target.value)}
              />

              <button
                type="button"
                className="set-budget-button"
                onClick={setMonthlyBudget}
              >
                {monthlyLimit > 0 ? 'Save' : 'Set Limit'}
              </button>

              {monthlyLimit > 0 && (
                <button
                  type="button"
                  className="cancel-budget-button"
                  onClick={cancelMonthlyEdit}
                >
                  Cancel
                </button>
              )}
            </div>
          )}
        </div>

        <div className="budget-progress-track">
          <div
            className={`budget-progress-fill ${getProgressColor(overallProgress)}`}
            style={{ width: `${overallProgress}%` }}
          />
        </div>

        <div className="budget-overview-stats">
          <div>
            <span>Spent</span>
            <strong>{formatAmount(totalSpent)}</strong>
          </div>

          <div>
            <span>
              {monthlyLimit > 0 && remaining < 0
                ? 'Over budget'
                : 'Remaining'}
            </span>

            <strong className={remaining < 0 ? 'negative-amount' : ''}>
              {monthlyLimit > 0
                ? formatAmount(Math.abs(remaining))
                : 'Set a limit'}
            </strong>
          </div>
        </div>
      </section>

      {/* Category Budgets */}

      <section className="category-budgets-section">
        <div className="section-heading">
          <div>
            <h2>Category budgets</h2>
            <p>Set spending limits for individual categories.</p>
          </div>
        </div>

        <div className="category-budget-grid">
          {categorySpending.map((category) => (
            <article className="category-budget-card" key={category.name}>
              <div className="category-budget-heading">
                <div>
                  <h3>{category.name}</h3>
                  <p>Spent: {formatAmount(category.spent)}</p>
                </div>

                <span className="category-budget-percentage">
                  {category.limit > 0
                    ? `${Math.round(
                        (category.spent / category.limit) * 100
                      )}%`
                    : '—'}
                </span>
              </div>

              <div className="budget-progress-track">
                <div
                  className={`budget-progress-fill ${getProgressColor(
                    category.progress
                  )}`}
                  style={{ width: `${category.progress}%` }}
                />
              </div>

              <div className="category-budget-footer">
                <span>
                  {category.limit > 0
                    ? category.remaining >= 0
                      ? `${formatAmount(category.remaining)} left`
                      : `${formatAmount(
                          Math.abs(category.remaining)
                        )} over`
                    : 'No limit set'}
                </span>

                <strong>
                  {category.limit > 0
                    ? `Limit: ${formatAmount(category.limit)}`
                    : 'No limit'}
                </strong>
              </div>

              <div className="category-limit-label">
                <span>Monthly category limit</span>

                {category.limit > 0 &&
                editingCategory !== category.name ? (
                  <div className="saved-budget-display">
                    <strong>{formatAmount(category.limit)}</strong>

                    <button
                      type="button"
                      className="edit-budget-button"
                      onClick={() => {
                        setCategoryDrafts((previous) => ({
                          ...previous,
                          [category.name]: String(category.limit),
                        }))
                        setEditingCategory(category.name)
                      }}
                    >
                      Edit
                    </button>
                  </div>
                ) : (
                  <div className="budget-input-actions">
                    <input
                      type="number"
                      min="1"
                      placeholder="Enter amount"
                      value={categoryDrafts[category.name] || ''}
                      onChange={(event) =>
                        setCategoryDrafts((previous) => ({
                          ...previous,
                          [category.name]: event.target.value,
                        }))
                      }
                    />

                    <button
                      type="button"
                      className="set-budget-button"
                      onClick={() => setCategoryBudget(category.name)}
                    >
                      {category.limit > 0 ? 'Save' : 'Set'}
                    </button>

                    {category.limit > 0 && (
                      <button
                        type="button"
                        className="cancel-budget-button"
                        onClick={() => cancelCategoryEdit(category.name)}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}

export default Budgets
