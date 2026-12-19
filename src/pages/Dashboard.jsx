import { formatAmount } from '../utils/formatters'
import TransactionItem from '../components/TransactionItem'
import Notifications from './Notifications'

function Dashboard({
  transactions,
  totalIncome,
  totalExpenses,
  balance,
  goals = [],
  onAddTransaction,
  onEditTransaction,
  onDeleteTransaction,
}) {
  const recentTransactions = transactions.slice(0, 5)

  const reservedSavings = goals.reduce(
    (total, goal) => total + Number(goal.savedAmount || 0),
    0
  )

  const availableBalance = balance - reservedSavings

  const recentGoals = goals.slice(0, 3)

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
          <span>Your total recorded balance</span>
        </div>

        <div className="summary-card">
          <p>Reserved Savings</p>
          <h2>{formatAmount(reservedSavings)}</h2>
          <span>Money allocated to your goals</span>
        </div>

        <div className="summary-card">
          <p>Available Balance</p>
          <h2>{formatAmount(availableBalance)}</h2>
          <span>Money available to spend</span>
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
            <h2>Savings Goals</h2>
            <p>Track the progress of your savings</p>
          </div>

          <span className="transaction-count">
            {goals.length} goals
          </span>
        </div>

        {recentGoals.length === 0 ? (
          <div className="empty-state">
            <p>No savings goals yet.</p>
            <span>
              Create a savings goal to start setting money aside.
            </span>
          </div>
        ) : (
          <div className="dashboard-goals-list">
            {recentGoals.map((goal) => {
              const progress =
                Number(goal.targetAmount) > 0
                  ? Math.min(
                      (Number(goal.savedAmount || 0) /
                        Number(goal.targetAmount)) *
                        100,
                      100
                    )
                  : 0

              return (
                <div className="dashboard-goal-item" key={goal.id}>
                  <div className="dashboard-goal-info">
                    <strong>{goal.name}</strong>
                    <span>
                      {formatAmount(goal.savedAmount || 0)} of{' '}
                      {formatAmount(goal.targetAmount)}
                    </span>
                  </div>

                  <div className="dashboard-goal-progress">
                    <div
                      className="dashboard-goal-progress-fill"
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  <span className="dashboard-goal-percentage">
                    {Math.round(progress)}%
                  </span>
                </div>
              )
            })}
          </div>
        )}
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