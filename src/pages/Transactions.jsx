
import { useState } from 'react'
import TransactionItem from '../components/TransactionItem'

function Transactions({
  transactions,
  onAddTransaction,
  onEditTransaction,
  onDeleteTransaction,
}) {
  const [searchTerm, setSearchTerm] = useState('')
  const [filter, setFilter] = useState('all')
  const [sortBy, setSortBy] = useState('newest')

  const filteredTransactions = transactions
    .filter((transaction) => {
      const matchesSearch =
        transaction.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        transaction.category.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesFilter =
        filter === 'all' || transaction.type === filter

      return matchesSearch && matchesFilter
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'oldest':
          return new Date(a.date) - new Date(b.date)

        case 'highest':
          return Number(b.amount) - Number(a.amount)

        case 'lowest':
          return Number(a.amount) - Number(b.amount)

        case 'newest':
        default:
          return new Date(b.date) - new Date(a.date)
      }
    })

  return (
    <main className="main-content">
      <header className="page-header">
        <div>
          <h1>Transactions</h1>
          <p>View and manage all your financial activities.</p>
        </div>

        <button
          className="add-button"
          onClick={onAddTransaction}
        >
          + Add Transaction
        </button>
      </header>

      <section className="transactions-card">
        <div className="section-heading">
          <div>
            <h2>All Transactions</h2>
            <p>
              {filteredTransactions.length} of {transactions.length} transactions
            </p>
          </div>
        </div>

        <div className="transaction-filters">
          <input
            type="search"
            placeholder="Search transactions..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            className="transaction-search"
          />

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="transaction-filter"
          >
            <option value="all">All Transactions</option>
            <option value="income">Income</option>
            <option value="expense">Expenses</option>
          </select>

          <select
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
            className="transaction-sort"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="highest">Highest Amount</option>
            <option value="lowest">Lowest Amount</option>
          </select>
        </div>

        <div className="transaction-list">
          {filteredTransactions.length === 0 ? (
            <div className="empty-state">
              <p>No transactions found.</p>
              <span>Try changing your search or filters.</span>
            </div>
          ) : (
            filteredTransactions.map((transaction) => (
              <TransactionItem
                key={transaction.id}
                transaction={transaction}
                onEdit={onEditTransaction}
                onDelete={onDeleteTransaction}
              />
            ))
          )}
        </div>
      </section>
    </main>
  )
}

export default Transactions
