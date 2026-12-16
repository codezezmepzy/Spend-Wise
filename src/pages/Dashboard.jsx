
import { formatAmount } from '../utils/formatters'
import TransactionItem from '../components/TransactionItem'
import Notifications from './Notifications'

function Dashboard({
  transactions,
  totalIncome,
  totalExpenses,
  balance,
  onAddTransaction,
  onEditTransaction,
  onDeleteTransaction,
}) {
  const recentTransactions = transactions.slice(0, 5)

  return (
    <main className="main-content">
      <header className="page-header">
        <div>
          <h1>Good evening!</h1>
          <p>Here's an overview of your finances.</p>
        </div>

        <div className="dashboard-header-actions">
          <Notifications transactions={transactions} />

          <button
            className="add-button"
            onClick={onAddTransaction}
          >
            + Add Transaction
          </button>
        </div>
      </header>

      <section className="summary-grid">
        <div className="summary-card balance-card">
          <p>Total Balance</p>
          <h2>{formatAmount(balance)}</h2>
          <span>Available balance</span>
        </div>

        <div className="summary-card">
          <p>Total Income</p>
          <h2>{formatAmount(totalIncome)}</h2>
          <span>All recorded income</span>
        </div>

        <div className="summary-card">
          <p>Total Expenses</p>
          <h2>{formatAmount(totalExpenses)}</h2>
          <span>All recorded expenses</span>
        </div>
      </section>

      <section className="transactions-card">
        <div className="section-heading">
          <div>
            <h2>Recent Transactions</h2>
            <p>Your latest financial activities</p>
          </div>

          <span className="transaction-count">
            {transactions.length} transactions
          </span>
        </div>

        <div className="transaction-list">
          {recentTransactions.length === 0 ? (
            <div className="empty-state">
              <p>No transactions yet.</p>
              <span>
                Add your first transaction to get started.
              </span>
            </div>
          ) : (
            recentTransactions.map((transaction) => (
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

export default Dashboard
