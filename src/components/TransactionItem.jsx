
import { formatAmount, formatDate } from '../utils/formatters'

function TransactionItem({ transaction, onEdit, onDelete }) {
  return (
    <div className="transaction-row">
      <div className="transaction-info">
        <div className={`transaction-icon ${transaction.type}`}>
          {transaction.type === 'income' ? '↓' : '↑'}
        </div>

        <div>
          <h3>{transaction.name}</h3>
          <p>{transaction.category}</p>
        </div>
      </div>

      <div className="transaction-details">
        <span className={`amount ${transaction.type}`}>
          {transaction.type === 'income' ? '+' : '-'}
          {formatAmount(transaction.amount)}
        </span>
        <p>{formatDate(transaction.date)}</p>
      </div>

      <div className="transaction-actions">
        <button
          type="button"
          className="edit-button"
          onClick={() => onEdit(transaction)}
          aria-label={`Edit ${transaction.name}`}
        >
          Edit
        </button>

        <button
          type="button"
          className="delete-button"
          onClick={() => onDelete(transaction.id)}
          aria-label={`Delete ${transaction.name}`}
        >
          Delete
        </button>
      </div>
    </div>
  )
}

export default TransactionItem
