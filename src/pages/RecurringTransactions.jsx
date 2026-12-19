
import { useState } from 'react'
import { formatAmount } from '../utils/formatters'

function RecurringTransactions({
  recurringTransactions,
  onAddRecurring,
  onToggleRecurring,
  onDeleteRecurring,
}) {
  const [formData, setFormData] = useState({
    name: '',
    amount: '',
    type: 'expense',
    category: 'Food',
    frequency: 'monthly',
    startDate: new Date().toISOString().slice(0, 10),
  })

  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState('')

  const expenseCategories = [
    'Food',
    'Shopping',
    'Transport',
    'Entertainment',
    'Bills',
    'Health',
    'Education',
    'Other',
  ]

  const incomeCategories = [
    'Salary',
    'Freelance',
    'Business',
    'Investment',
    'Gift',
    'Other',
  ]

  function handleChange(event) {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
      ...(name === 'type'
        ? { category: value === 'income' ? 'Salary' : 'Food' }
        : {}),
    }))
  }

  function handleSubmit(event) {
    event.preventDefault()

    if (!formData.name.trim()) {
      setError('Please enter a transaction name.')
      return
    }

    if (!formData.amount || Number(formData.amount) <= 0) {
      setError('Please enter a valid amount.')
      return
    }

    if (!formData.startDate) {
      setError('Please select a starting date.')
      return
    }

    onAddRecurring({
      ...formData,
      name: formData.name.trim(),
      amount: Number(formData.amount),
    })

    setFormData({
      name: '',
      amount: '',
      type: 'expense',
      category: 'Food',
      frequency: 'monthly',
      startDate: new Date().toISOString().slice(0, 10),
    })

    setError('')
    setShowForm(false)
  }

  const activeCount = recurringTransactions.filter(
    (item) => item.active
  ).length

  const totalMonthlyExpenses = recurringTransactions
    .filter(
      (item) => item.active && item.type === 'expense'
    )
    .reduce((total, item) => {
      const multiplier = {
        daily: 30,
        weekly: 4.33,
        monthly: 1,
        yearly: 1 / 12,
      }

      return total + item.amount * multiplier[item.frequency]
    }, 0)

  return (
    <main className="main-content">
      <header className="page-header">
        <div>
          <h1>Recurring Transactions</h1>
          <p>Manage your regular income and expenses.</p>
        </div>

        <button
          className="add-button"
          onClick={() => {
            setError('')
            setShowForm(!showForm)
          }}
        >
          {showForm ? 'Cancel' : '+ Add Recurring'}
        </button>
      </header>

      <section className="summary-grid">
        <div className="summary-card">
          <p>Active Recurring Rules</p>
          <h2>{activeCount}</h2>
        </div>

        <div className="summary-card">
          <p>Estimated Monthly Expenses</p>
          <h2>{formatAmount(totalMonthlyExpenses)}</h2>
        </div>
      </section>

      {showForm && (
        <section className="recurring-form-card">
          <h2>New Recurring Transaction</h2>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Transaction Name</label>
              <input
                type="text"
                name="name"
                placeholder="e.g. Monthly Rent"
                value={formData.name}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Amount</label>
              <input
                type="number"
                name="amount"
                min="0.01"
                step="0.01"
                placeholder="Enter amount"
                value={formData.amount}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Transaction Type</label>
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>

            <div className="form-group">
              <label>Category</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
              >
                {(formData.type === 'expense'
                  ? expenseCategories
                  : incomeCategories
                ).map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Frequency</label>
              <select
                name="frequency"
                value={formData.frequency}
                onChange={handleChange}
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </select>
            </div>

            <div className="form-group">
              <label>Starting Date</label>
              <input
                type="date"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
              />
            </div>

            {error && <p className="form-error">{error}</p>}

            <button type="submit" className="add-button">
              Save Recurring Transaction
            </button>
          </form>
        </section>
      )}

      <section className="recurring-list">
        <h2>Your Recurring Transactions</h2>

        {recurringTransactions.length === 0 ? (
          <div className="empty-state">
            <h3>No recurring transactions yet</h3>
            <p>
              Add regular income or expenses to keep track of
              transactions that repeat.
            </p>
          </div>
        ) : (
          recurringTransactions.map((item) => (
            <div className="recurring-item" key={item.id}>
              <div className="recurring-item-details">
                <h3>{item.name}</h3>
                <p>
                  {item.category} ·{' '}
                  {item.frequency.charAt(0).toUpperCase() +
                    item.frequency.slice(1)}
                </p>
                <small>
                  Starts on: {item.startDate}
                </small>
              </div>

              <div className="recurring-item-actions">
                <strong>
                  {item.type === 'income' ? '+' : '-'}
                  {formatAmount(item.amount)}
                </strong>

                <span className={item.active ? 'status-active' : 'status-paused'}>
                  {item.active ? 'Active' : 'Paused'}
                </span>

                <button
                  type="button"
                  onClick={() => onToggleRecurring(item.id)}
                >
                  {item.active ? 'Pause' : 'Resume'}
                </button>

                <button
                  type="button"
                  onClick={() => onDeleteRecurring(item.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </section>
    </main>
  )
}

export default RecurringTransactions
