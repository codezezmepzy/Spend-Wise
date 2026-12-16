
import { useEffect, useState } from 'react'
import './App.css'

import Sidebar from './components/Sidebar'
import TransactionModal from './components/TransactionModal'
import Dashboard from './pages/Dashboard'
import Transactions from './pages/Transactions'
import Budgets from './pages/Budgets'
import Reports from './pages/Reports'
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

function App() {
  const [transactions, setTransactions] = useState(
    getSavedTransactions
  )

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

  useEffect(() => {
    localStorage.setItem(
      'spendwise-transactions',
      JSON.stringify(transactions)
    )
  }, [transactions])

  const totalIncome = transactions
    .filter((transaction) => transaction.type === 'income')
    .reduce(
      (total, transaction) => total + Number(transaction.amount),
      0
    )

  const totalExpenses = transactions
    .filter((transaction) => transaction.type === 'expense')
    .reduce(
      (total, transaction) => total + Number(transaction.amount),
      0
    )

  const balance = totalIncome - totalExpenses

  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5)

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

  return (
    <div className="app-layout">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
      />

      {activePage === 'dashboard' && (
        <Dashboard
          transactions={recentTransactions}
          totalIncome={totalIncome}
          totalExpenses={totalExpenses}
          balance={balance}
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
