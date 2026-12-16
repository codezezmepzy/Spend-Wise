
import { formatDate, getToday } from '../utils/formatters'

function TransactionModal({
  editingId,
  type,
  formData,
  error,
  calendarOpen,
  calendarMonth,
  calendarDays,
  expenseCategories,
  incomeCategories,
  onClose,
  onSubmit,
  onInputChange,
  onTypeChange,
  onToggleCalendar,
  onMonthChange,
  onDateSelect,
  onSelectToday,
}) {
  if (!formData) return null

  const categories =
    type === 'income' ? incomeCategories : expenseCategories

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="transaction-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h2>{editingId ? 'Edit Transaction' : 'Add Transaction'}</h2>
            <p>Enter the details of your transaction.</p>
          </div>

          <button
            type="button"
            className="close-button"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <form onSubmit={onSubmit}>
          <div className="type-selector">
            <button
              type="button"
              className={type === 'expense' ? 'selected' : ''}
              onClick={() => onTypeChange('expense')}
            >
              Expense
            </button>

            <button
              type="button"
              className={type === 'income' ? 'selected' : ''}
              onClick={() => onTypeChange('income')}
            >
              Income
            </button>
          </div>

          <div className="form-group">
            <label>Transaction Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={onInputChange}
              placeholder="e.g. Groceries"
            />
          </div>

          <div className="form-group">
            <label>Amount</label>
            <input
              type="number"
              name="amount"
              value={formData.amount}
              onChange={onInputChange}
              placeholder="Enter amount"
              min="0"
              step="0.01"
            />
          </div>

          <div className="form-group">
            <label>Category</label>
            <select
              name="category"
              value={formData.category}
              onChange={onInputChange}
            >
              <option value="">Select category</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group date-form-group">
            <label>Date</label>

            <button
              type="button"
              className="date-picker-trigger"
              onClick={onToggleCalendar}
            >
              {formData.date ? formatDate(formData.date) : 'Select date'}
              <span>▣</span>
            </button>

            {calendarOpen && (
              <div className="calendar-popup">
                <div className="calendar-header">
                  <button
                    type="button"
                    onClick={() => onMonthChange(-1)}
                  >
                    ‹
                  </button>

                  <strong>
                    {calendarMonth.toLocaleDateString('en-IN', {
                      month: 'long',
                      year: 'numeric',
                    })}
                  </strong>

                  <button
                    type="button"
                    onClick={() => onMonthChange(1)}
                  >
                    ›
                  </button>
                </div>

                <div className="calendar-weekdays">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(
                    (day) => (
                      <span key={day}>{day}</span>
                    )
                  )}
                </div>

                <div className="calendar-grid">
                  {calendarDays.map((day, index) => (
                    <button
                      type="button"
                      key={index}
                      disabled={!day}
                      className={
                        day &&
                        formData.date ===
                          `${calendarMonth.getFullYear()}-${String(
                            calendarMonth.getMonth() + 1
                          ).padStart(2, '0')}-${String(day).padStart(2, '0')}`
                          ? 'selected'
                          : ''
                      }
                      onClick={() => day && onDateSelect(day)}
                    >
                      {day || ''}
                    </button>
                  ))}
                </div>

                <div className="calendar-footer">
                  <button
                    type="button"
                    onClick={onSelectToday}
                  >
                    Today
                  </button>

                  <button
                    type="button"
                    onClick={onToggleCalendar}
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>

          {error && <p className="form-error">{error}</p>}

          <div className="modal-actions">
            <button
              type="button"
              className="cancel-button"
              onClick={onClose}
            >
              Cancel
            </button>

            <button type="submit" className="submit-button">
              {editingId ? 'Save Changes' : 'Add Transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default TransactionModal
