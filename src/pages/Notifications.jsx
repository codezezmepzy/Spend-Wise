
import { useMemo, useState } from 'react'

function Notifications({ transactions }) {
  const [isOpen, setIsOpen] = useState(false)

  // Get the current month using local time
  const now = new Date()
  const currentMonth = `${now.getFullYear()}-${String(
    now.getMonth() + 1
  ).padStart(2, '0')}`

  const budgetSettings = useMemo(() => {
    try {
      return JSON.parse(
        localStorage.getItem('spendwise-budgets')
      ) || {
        monthlyLimit: '',
        categoryLimits: {},
      }
    } catch {
      return {
        monthlyLimit: '',
        categoryLimits: {},
      }
    }
  }, [])

  const notifications = useMemo(() => {
    const alerts = []

    const monthlyTransactions = transactions.filter(
      (transaction) => transaction.date?.startsWith(currentMonth)
    )

    const expenses = monthlyTransactions.filter(
      (transaction) => transaction.type === 'expense'
    )

    const income = monthlyTransactions
      .filter((transaction) => transaction.type === 'income')
      .reduce(
        (total, transaction) => total + Number(transaction.amount),
        0
      )

    const totalExpenses = expenses.reduce(
      (total, transaction) => total + Number(transaction.amount),
      0
    )

    const formatAmount = (amount) =>
      new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
      }).format(amount)

    // Monthly budget alerts
    const monthlyLimit = Number(budgetSettings.monthlyLimit)

    if (monthlyLimit > 0) {
      const percentage = (totalExpenses / monthlyLimit) * 100

      if (percentage >= 100) {
        alerts.push({
          id: 'monthly-budget-exceeded',
          type: 'danger',
          title: 'Monthly budget exceeded',
          message: `You have spent ${formatAmount(totalExpenses)}, exceeding your monthly limit of ${formatAmount(monthlyLimit)}.`,
        })
      } else if (percentage >= 80) {
        alerts.push({
          id: 'monthly-budget-warning',
          type: 'warning',
          title: 'Monthly budget almost reached',
          message: `You have used ${percentage.toFixed(0)}% of your monthly budget.`,
        })
      }
    }

    // Category budget alerts
    Object.entries(budgetSettings.categoryLimits || {}).forEach(
      ([category, limit]) => {
        const categorySpent = expenses
          .filter((transaction) => transaction.category === category)
          .reduce(
            (total, transaction) => total + Number(transaction.amount),
            0
          )

        const categoryLimit = Number(limit)

        if (categoryLimit <= 0) return

        const percentage = (categorySpent / categoryLimit) * 100

        if (percentage >= 100) {
          alerts.push({
            id: `category-exceeded-${category}`,
            type: 'danger',
            title: `${category} budget exceeded`,
            message: `You spent ${formatAmount(categorySpent)} against a limit of ${formatAmount(categoryLimit)}.`,
          })
        } else if (percentage >= 80) {
          alerts.push({
            id: `category-warning-${category}`,
            type: 'warning',
            title: `${category} budget almost reached`,
            message: `You have used ${percentage.toFixed(0)}% of your ${category} budget.`,
          })
        }
      }
    )

    // High spending alerts
    const averageExpense =
      expenses.length > 0 ? totalExpenses / expenses.length : 0

    expenses.forEach((transaction) => {
      const amount = Number(transaction.amount)

      if (averageExpense > 0 && amount >= averageExpense * 2) {
        alerts.push({
          id: `high-spend-${transaction.id}`,
          type: 'info',
          title: 'Unusually high transaction',
          message: `${transaction.name} was recorded for ${formatAmount(amount)}.`,
        })
      }
    })

    // Monthly financial insights
    if (totalExpenses > income && monthlyTransactions.length > 0) {
      alerts.push({
        id: 'expenses-exceed-income',
        type: 'danger',
        title: 'Expenses exceed income',
        message: `You have spent ${formatAmount(totalExpenses - income)} more than your recorded income this month.`,
      })
    }

    if (income > 0 && totalExpenses <= income) {
      const savingsRate = ((income - totalExpenses) / income) * 100

      if (savingsRate < 20) {
        alerts.push({
          id: 'low-savings',
          type: 'warning',
          title: 'Your savings rate is low',
          message: `Your current savings rate is ${savingsRate.toFixed(1)}%. Consider reviewing your expenses.`,
        })
      }
    }

    return alerts
  }, [transactions, budgetSettings, currentMonth])

  return (
    <div className="notification-wrapper">
      <button
        className={`notification-bell ${isOpen ? 'active' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle notifications"
        aria-expanded={isOpen}
      >
        <svg
          width="21"
          height="21"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
          <path d="M10 21h4" />
        </svg>

        {notifications.length > 0 && (
          <span className="notification-badge">
            {notifications.length > 9 ? '9+' : notifications.length}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="notification-panel">
          <div className="notification-panel-header">
            <div>
              <h3>Notifications</h3>
              <p>
                {notifications.length === 0
                  ? 'You are all caught up'
                  : `${notifications.length} alerts need your attention`}
              </p>
            </div>

            <button
              className="notification-close"
              onClick={() => setIsOpen(false)}
              aria-label="Close notifications"
            >
              ×
            </button>
          </div>

          <div className="notification-panel-list">
            {notifications.length === 0 ? (
              <div className="notification-panel-empty">
                <span>✓</span>
                <h4>All clear!</h4>
                <p>No financial alerts right now.</p>
              </div>
            ) : (
              notifications.map((notification) => (
                <div
                  className={`notification-card notification-${notification.type}`}
                  key={notification.id}
                >
                  <div className="notification-indicator">
                    {notification.type === 'danger'
                      ? '!'
                      : notification.type === 'warning'
                        ? '⚠'
                        : 'i'}
                  </div>

                  <div className="notification-content">
                    <h3>{notification.title}</h3>
                    <p>{notification.message}</p>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="notification-panel-footer">
            <span>SpendWise financial alerts</span>
          </div>
        </div>
      )}
    </div>
  )
}

export default Notifications
