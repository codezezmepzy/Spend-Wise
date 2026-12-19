
import { useState } from 'react'
import { formatAmount } from '../utils/formatters'

function getToday() {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function SavingsGoals({
  goals,
  onAddGoal,
  onUpdateGoal,
  onDeleteGoal,
  onAddContribution,
}) {
  const initialForm = {
    name: '',
    targetAmount: '',
    deadline: '',
  }

  const [showForm, setShowForm] = useState(false)
  const [editingGoal, setEditingGoal] = useState(null)
  const [formData, setFormData] = useState(initialForm)
  const [contributionGoal, setContributionGoal] = useState(null)
  const [contributionAmount, setContributionAmount] = useState('')
  const [error, setError] = useState('')

  const totalTarget = goals.reduce(
    (total, goal) => total + Number(goal.targetAmount || 0),
    0
  )

  const totalSaved = goals.reduce(
    (total, goal) => total + Number(goal.savedAmount || 0),
    0
  )

  const completedGoals = goals.filter(
    (goal) => Number(goal.savedAmount) >= Number(goal.targetAmount)
  ).length

  function handleFormChange(event) {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  function handleSubmit(event) {
    event.preventDefault()

    const target = Number(formData.targetAmount)

    if (!formData.name.trim()) {
      setError('Please enter a goal name.')
      return
    }

    if (!target || target <= 0) {
      setError('Please enter a valid target amount.')
      return
    }

    if (!formData.deadline) {
      setError('Please select a deadline.')
      return
    }

    if (formData.deadline < getToday()) {
      setError('The deadline cannot be in the past.')
      return
    }

    if (editingGoal) {
      onUpdateGoal(editingGoal.id, {
        name: formData.name.trim(),
        targetAmount: target,
        deadline: formData.deadline,
      })
    } else {
      onAddGoal({
        id: Date.now(),
        name: formData.name.trim(),
        targetAmount: target,
        savedAmount: 0,
        deadline: formData.deadline,
        createdAt: getToday(),
      })
    }

    closeForm()
  }

  function openAddForm() {
    setEditingGoal(null)
    setFormData(initialForm)
    setError('')
    setShowForm(true)
  }

  function openEditForm(goal) {
    setEditingGoal(goal)
    setFormData({
      name: goal.name,
      targetAmount: String(goal.targetAmount),
      deadline: goal.deadline,
    })
    setError('')
    setShowForm(true)
  }

  function closeForm() {
    setShowForm(false)
    setEditingGoal(null)
    setFormData(initialForm)
    setError('')
  }

  function handleContribution(event) {
    event.preventDefault()

    const amount = Number(contributionAmount)

    if (!amount || amount <= 0) {
      setError('Please enter a valid contribution amount.')
      return
    }

    onAddContribution(contributionGoal.id, amount)
    setContributionGoal(null)
    setContributionAmount('')
    setError('')
  }

  function getProgress(goal) {
    if (!Number(goal.targetAmount)) return 0

    return Math.min(
      (Number(goal.savedAmount || 0) / Number(goal.targetAmount)) * 100,
      100
    )
  }

  function getStatus(goal) {
    if (Number(goal.savedAmount) >= Number(goal.targetAmount)) {
      return 'Completed'
    }

    if (goal.deadline < getToday()) {
      return 'Overdue'
    }

    return 'In Progress'
  }

  return (
    <main className="main-content">
      <header className="page-header">
        <div>
          <h1>Savings Goals</h1>
          <p>Set targets, track your savings and reach your goals.</p>
        </div>

        <button className="add-button" onClick={openAddForm}>
          + Create Goal
        </button>
      </header>

      <section className="summary-grid">
        <div className="summary-card">
          <p>Total Goals</p>
          <h2>{goals.length}</h2>
        </div>

        <div className="summary-card">
          <p>Total Saved</p>
          <h2>{formatAmount(totalSaved)}</h2>
        </div>

        <div className="summary-card">
          <p>Total Target</p>
          <h2>{formatAmount(totalTarget)}</h2>
        </div>

        <div className="summary-card">
          <p>Goals Completed</p>
          <h2>{completedGoals}</h2>
        </div>
      </section>

      {showForm && (
        <section className="goal-form-card">
          <h2>{editingGoal ? 'Edit Goal' : 'Create a Savings Goal'}</h2>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="goal-name">Goal Name</label>
              <input
                id="goal-name"
                name="name"
                type="text"
                placeholder="e.g. New Laptop"
                value={formData.name}
                onChange={handleFormChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="goal-target">Target Amount (₹)</label>
              <input
                id="goal-target"
                name="targetAmount"
                type="number"
                min="1"
                placeholder="Enter target amount"
                value={formData.targetAmount}
                onChange={handleFormChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="goal-deadline">Target Date</label>
              <input
                id="goal-deadline"
                name="deadline"
                type="date"
                min={getToday()}
                value={formData.deadline}
                onChange={handleFormChange}
              />
            </div>

            {error && <p className="form-error">{error}</p>}

            <div className="goal-form-actions">
              <button type="submit" className="add-button">
                {editingGoal ? 'Save Changes' : 'Create Goal'}
              </button>

              <button
                type="button"
                className="goal-cancel-button"
                onClick={closeForm}
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="goals-section">
        <h2>Your Goals</h2>

        {goals.length === 0 ? (
          <div className="empty-state">
            <h3>No savings goals yet</h3>
            <p>Create your first goal and start building your savings.</p>
          </div>
        ) : (
          <div className="goals-grid">
            {goals.map((goal) => {
              const progress = getProgress(goal)
              const status = getStatus(goal)

              return (
                <article className="goal-card" key={goal.id}>
                  <div className="goal-card-header">
                    <div>
                      <h3>{goal.name}</h3>
                      <p>Target date: {goal.deadline}</p>
                    </div>

                    <span className={`goal-status ${status.toLowerCase().replace(' ', '-')}`}>
                      {status}
                    </span>
                  </div>

                  <div className="goal-amounts">
                    <div>
                      <span>Saved</span>
                      <strong>{formatAmount(Number(goal.savedAmount || 0))}</strong>
                    </div>

                    <div>
                      <span>Target</span>
                      <strong>{formatAmount(Number(goal.targetAmount))}</strong>
                    </div>
                  </div>

                  <div className="goal-progress-track">
                    <div
                      className="goal-progress-fill"
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  <div className="goal-progress-label">
                    <span>{progress.toFixed(1)}% completed</span>
                    <span>
                      {formatAmount(
                        Math.max(
                          Number(goal.targetAmount) -
                            Number(goal.savedAmount || 0),
                          0
                        )
                      )}{' '}
                      remaining
                    </span>
                  </div>

                  <div className="goal-card-actions">
                    {status !== 'Completed' && (
                      <button
                        className="goal-contribute-button"
                        onClick={() => {
                          setContributionGoal(goal)
                          setContributionAmount('')
                          setError('')
                        }}
                      >
                        + Add Savings
                      </button>
                    )}

                    <button
                      className="goal-edit-button"
                      onClick={() => openEditForm(goal)}
                    >
                      Edit
                    </button>

                    <button
                      className="goal-delete-button"
                      onClick={() => {
                        if (window.confirm(`Delete "${goal.name}"?`)) {
                          onDeleteGoal(goal.id)
                        }
                      }}
                    >
                      Delete
                    </button>
                  </div>

                  {contributionGoal?.id === goal.id && (
                    <form
                      className="contribution-form"
                      onSubmit={handleContribution}
                    >
                      <label htmlFor={`contribution-${goal.id}`}>
                        Contribution amount (₹)
                      </label>

                      <input
                        id={`contribution-${goal.id}`}
                        type="number"
                        min="1"
                        placeholder="Enter amount"
                        value={contributionAmount}
                        onChange={(event) =>
                          setContributionAmount(event.target.value)
                        }
                      />

                      {error && <p className="form-error">{error}</p>}

                      <div className="goal-form-actions">
                        <button type="submit" className="add-button">
                          Add
                        </button>

                        <button
                          type="button"
                          className="goal-cancel-button"
                          onClick={() => {
                            setContributionGoal(null)
                            setError('')
                          }}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}
                </article>
              )
            })}
          </div>
        )}
      </section>
    </main>
  )
}

export default SavingsGoals
