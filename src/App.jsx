import { useEffect, useState } from 'react'
import './App.css'

import Sidebar from './components/Sidebar'
import TransactionModal from './components/TransactionModal'
import Dashboard from './pages/Dashboard'
import Transactions from './pages/Transactions'
import Budgets from './pages/Budgets'
import Reports from './pages/Reports'
import RecurringTransactions from './pages/RecurringTransactions'
import SavingsGoals from './pages/SavingsGoals'

import { getToday } from './utils/formatters'

// Initial transactions
const initialTransactions = [
  {
    id: 1,
    name: 'Salary',
    category: 'Income',
    date: '2026-11-20',
    amount: 35000,
    type: 'income',
  },
  {
    id: 2,
    name: 'Groceries',
    category: 'Food',
    date: '2026-11-19',
    amount: 2500,
    type: 'expense',
  },
  {
    id: 3,
    name: 'Netflix',
    category: 'Entertainment',
    date: '2026-11-18',
    amount: 649,
    type: 'expense',
  },
  {
    id: 4,
    name: 'Freelance Work',
    category: 'Income',
    date: '2026-11-17',
    amount: 5000,
    type: 'income',
  },
]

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

function getSavedTransactions() {
  try {
    const savedTransactions = localStorage.getItem(
      'spendwise-transactions'
    )

    return savedTransactions
      ? JSON.parse(savedTransactions)
      : initialTransactions
  } catch {
    return initialTransactions
  }
}

function getSavedRecurringTransactions() {
  try {
    const saved = localStorage.getItem(
      'spendwise-recurring-transactions'
    )

    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
}

// Load saved goals from localStorage.
function getSavedGoals() {
  try {
    const saved = localStorage.getItem('spendwise-savings-goals')

    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
}

// Calculate the next occurrence of a recurring transaction.
function getNextDueDate(dateString, frequency) {
  const [year, month, day] = dateString.split('-').map(Number)

  const date = new Date(Date.UTC(year, month - 1, day))

  if (frequency === 'daily') {
    date.setUTCDate(date.getUTCDate() + 1)
  }

  if (frequency === 'weekly') {
    date.setUTCDate(date.getUTCDate() + 7)
  }

  if (frequency === 'monthly') {
    const nextMonth = new Date(
      Date.UTC(year, month, 1)
    )

    const lastDay = new Date(
      Date.UTC(
        nextMonth.getUTCFullYear(),
        nextMonth.getUTCMonth() + 1,
        0
      )
    ).getUTCDate()

    nextMonth.setUTCDate(Math.min(day, lastDay))

    return nextMonth.toISOString().slice(0, 10)
  }

  if (frequency === 'yearly') {
    const nextYear = year + 1

    const lastDay = new Date(
      Date.UTC(nextYear, month, 0)
    ).getUTCDate()

    const nextDate = new Date(
      Date.UTC(nextYear, month - 1, Math.min(day, lastDay))
    )

    return nextDate.toISOString().slice(0, 10)
  }

  return date.toISOString().slice(0, 10)
}

function App() {
  const [transactions, setTransactions] = useState(
    getSavedTransactions
  )

  const [recurringTransactions, setRecurringTransactions] =
    useState(getSavedRecurringTransactions)

  const [goals, setGoals] = useState(getSavedGoals)

  const [activePage, setActivePage] = useState('dashboard')
  const [showForm, setShowForm] = useState(false)
  const [calendarOpen, setCalendarOpen] = useState(false)
  const [type, setType] = useState('expense')
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')

  const [formData, setFormData] = useState({
    name: '',
    amount: '',
    category: 'Food',
    date: getToday(),
  })

  const [calendarMonth, setCalendarMonth] = useState(
    new Date(getToday().slice(0, 7) + '-01T00:00:00')
  )

  // Save normal transactions.
  useEffect(() => {
    localStorage.setItem(
      'spendwise-transactions',
      JSON.stringify(transactions)
    )
  }, [transactions])

  // Save recurring transaction rules.
  useEffect(() => {
    localStorage.setItem(
      'spendwise-recurring-transactions',
      JSON.stringify(recurringTransactions)
    )
  }, [recurringTransactions])

  // Save savings goals.
  useEffect(() => {
    localStorage.setItem(
      'spendwise-savings-goals',
      JSON.stringify(goals)
    )
  }, [goals])

  // Automatically generate transactions when they become due.
  useEffect(() => {
    const today = getToday()
    const generatedTransactions = []

    const updatedRecurringTransactions = recurringTransactions.map(
      (recurring) => {
        if (!recurring.active) {
          return recurring
        }

        let nextDueDate = recurring.nextDueDate || recurring.startDate

        while (nextDueDate <= today) {
          generatedTransactions.push({
            id: `${recurring.id}-${nextDueDate}`,
            name: recurring.name,
            category: recurring.category,
            date: nextDueDate,
            amount: Number(recurring.amount),
            type: recurring.type,
            recurring: true,
            recurringId: recurring.id,
          })

          nextDueDate = getNextDueDate(
            nextDueDate,
            recurring.frequency
          )
        }

        return {
          ...recurring,
          nextDueDate,
        }
      }
    )

    if (generatedTransactions.length > 0) {
      setTransactions((previous) => {
        const existingIds = new Set(
          previous.map((transaction) => String(transaction.id))
        )

        const newTransactions = generatedTransactions.filter(
          (transaction) => !existingIds.has(String(transaction.id))
        )

        return [...newTransactions, ...previous]
      })
    }

    if (
      updatedRecurringTransactions.some(
        (item, index) =>
          item.nextDueDate !== recurringTransactions[index].nextDueDate
      )
    ) {
      setRecurringTransactions(updatedRecurringTransactions)
    }
  }, [recurringTransactions])

  // Calculate total income.
  const totalIncome = transactions
    .filter((transaction) => transaction.type === 'income')
    .reduce(
      (total, transaction) => total + Number(transaction.amount),
      0
    )

  // Calculate total expenses.
  const totalExpenses = transactions
    .filter((transaction) => transaction.type === 'expense')
    .reduce(
      (total, transaction) => total + Number(transaction.amount),
      0
    )

  // Total money after recorded income and expenses.
  const balance = totalIncome - totalExpenses

  // Money currently allocated to savings goals.
  const reservedSavings = goals.reduce(
    (total, goal) => total + Number(goal.savedAmount || 0),
    0
  )

  // Money that is still available to spend.
  const availableBalance = balance - reservedSavings

  const firstDay = new Date(
    calendarMonth.getFullYear(),
    calendarMonth.getMonth(),
    1
  ).getDay()

  const daysInMonth = new Date(
    calendarMonth.getFullYear(),
    calendarMonth.getMonth() + 1,
    0
  ).getDate()

  const calendarDays = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ]

  function handleInputChange(event) {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  function openAddForm() {
    setEditingId(null)
    setType('expense')

    setFormData({
      name: '',
      amount: '',
      category: 'Food',
      date: getToday(),
    })

    setError('')
    setCalendarOpen(false)
    setShowForm(true)
  }

  function openEditForm(transaction) {
    setEditingId(transaction.id)
    setType(transaction.type)

    setFormData({
      name: transaction.name,
      amount: String(transaction.amount),
      category: transaction.category,
      date: transaction.date,
    })

    setError('')
    setCalendarOpen(false)
    setShowForm(true)
  }

  function closeForm() {
    setShowForm(false)
    setCalendarOpen(false)
    setError('')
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

    const transactionData = {
      ...formData,
      amount: Number(formData.amount),
      type,
    }

    if (editingId !== null) {
      setTransactions((previous) =>
        previous.map((transaction) =>
          transaction.id === editingId
            ? { ...transaction, ...transactionData }
            : transaction
        )
      )
    } else {
      setTransactions((previous) => [
        {
          ...transactionData,
          id: Date.now(),
        },
        ...previous,
      ])
    }

    closeForm()
  }

  function handleDelete(id) {
    setTransactions((previous) =>
      previous.filter((transaction) => transaction.id !== id)
    )
  }

  function handleTypeChange(newType) {
    setType(newType)

    setFormData((previous) => ({
      ...previous,
      category: newType === 'income' ? 'Salary' : 'Food',
    }))
  }

  function handleMonthChange(direction) {
    setCalendarMonth((previous) =>
      new Date(
        previous.getFullYear(),
        previous.getMonth() + direction,
        1
      )
    )
  }

  function handleDateSelect(day) {
    if (!day) return

    const year = calendarMonth.getFullYear()
    const month = String(calendarMonth.getMonth() + 1).padStart(2, '0')
    const date = String(day).padStart(2, '0')

    setFormData((previous) => ({
      ...previous,
      date: `${year}-${month}-${date}`,
    }))

    setCalendarOpen(false)
  }

  function toggleCalendar() {
    setCalendarOpen((previous) => !previous)
  }

  function selectToday() {
    const today = getToday()

    setFormData((previous) => ({
      ...previous,
      date: today,
    }))

    setCalendarMonth(
      new Date(today.slice(0, 7) + '-01T00:00:00')
    )

    setCalendarOpen(false)
  }

  // Add a new recurring transaction rule.
  function handleAddRecurring(data) {
    const newRecurring = {
      ...data,
      id: Date.now(),
      active: true,
      nextDueDate: data.startDate,
    }

    setRecurringTransactions((previous) => [
      ...previous,
      newRecurring,
    ])
  }

  // Pause or resume a recurring rule.
  function handleToggleRecurring(id) {
    setRecurringTransactions((previous) =>
      previous.map((item) =>
        item.id === id
          ? { ...item, active: !item.active }
          : item
      )
    )
  }

  // Delete a recurring rule.
  function handleDeleteRecurring(id) {
    setRecurringTransactions((previous) =>
      previous.filter((item) => item.id !== id)
    )
  }

  // Create a new savings goal.
  function handleAddGoal(goalData) {
    setGoals((previous) => [
      ...previous,
      goalData,
    ])
  }

  // Update an existing savings goal.
  function handleUpdateGoal(id, updatedData) {
    setGoals((previous) =>
      previous.map((goal) =>
        goal.id === id
          ? { ...goal, ...updatedData }
          : goal
      )
    )
  }

  // Delete a savings goal.
  // Its reserved money is automatically released.
  function handleDeleteGoal(id) {
    setGoals((previous) =>
      previous.filter((goal) => goal.id !== id)
    )
  }

  // Add money to a savings goal only if enough balance is available.
  function handleAddContribution(id, amount) {
    const contribution = Number(amount)

    if (!Number.isFinite(contribution) || contribution <= 0) {
      window.alert('Please enter a valid contribution amount.')
      return
    }

    if (contribution > availableBalance) {
      window.alert(
        `Insufficient available balance. You currently have ${availableBalance.toLocaleString('en-IN', {
          style: 'currency',
          currency: 'INR',
          maximumFractionDigits: 2,
        })} available.`
      )
      return
    }

    setGoals((previous) =>
      previous.map((goal) =>
        goal.id === id
          ? {
              ...goal,
              savedAmount:
                Number(goal.savedAmount || 0) + contribution,
            }
          : goal
      )
    )
  }

  return (
    <div className="app-layout">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
      />

      {activePage === 'dashboard' && (
        <Dashboard
          transactions={transactions}
          totalIncome={totalIncome}
          totalExpenses={totalExpenses}
          balance={balance}
          goals={goals}
          onAddTransaction={openAddForm}
          onEditTransaction={openEditForm}
          onDeleteTransaction={handleDelete}
        />
      )}

      {activePage === 'transactions' && (
        <Transactions
          transactions={transactions}
          onAddTransaction={openAddForm}
          onEditTransaction={openEditForm}
          onDeleteTransaction={handleDelete}
        />
      )}

      {activePage === 'budgets' && (
        <Budgets transactions={transactions} />
      )}

      {activePage === 'reports' && (
        <Reports transactions={transactions} />
      )}

      {activePage === 'recurring-transactions' && (
        <RecurringTransactions
          recurringTransactions={recurringTransactions}
          onAddRecurring={handleAddRecurring}
          onToggleRecurring={handleToggleRecurring}
          onDeleteRecurring={handleDeleteRecurring}
        />
      )}

      {activePage === 'savings-goals' && (
        <SavingsGoals
          goals={goals}
          onAddGoal={handleAddGoal}
          onUpdateGoal={handleUpdateGoal}
          onDeleteGoal={handleDeleteGoal}
          onAddContribution={handleAddContribution}
        />
      )}

      {showForm && (
        <TransactionModal
          editingId={editingId}
          type={type}
          formData={formData}
          error={error}
          calendarOpen={calendarOpen}
          calendarMonth={calendarMonth}
          calendarDays={calendarDays}
          expenseCategories={expenseCategories}
          incomeCategories={incomeCategories}
          onClose={closeForm}
          onSubmit={handleSubmit}
          onInputChange={handleInputChange}
          onTypeChange={handleTypeChange}
          onToggleCalendar={toggleCalendar}
          onMonthChange={handleMonthChange}
          onDateSelect={handleDateSelect}
          onSelectToday={selectToday}
        />
      )}
    </div>
  )
}

export default App