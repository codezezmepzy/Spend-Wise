
import { useEffect, useMemo, useState } from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts'

import { formatAmount } from '../utils/formatters'

const COLORS = [
  '#315C45',
  '#82A88D',
  '#D9A441',
  '#7796B8',
  '#B58BC9',
  '#D98C7B',
  '#75AEB0',
  '#A1A69E',
]

function getMonthKey(date) {
  if (!date) return ''

  return String(date).slice(0, 7)
}

function getMonthLabel(month) {
  if (!month) return ''

  return new Date(`${month}-01T00:00:00`).toLocaleDateString(
    'en-IN',
    {
      month: 'short',
      year: '2-digit',
    }
  )
}

function formatDateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function getMonthEndDate(month) {
  const [year, monthNumber] = month.split('-').map(Number)
  const lastDay = new Date(year, monthNumber, 0).getDate()

  return `${month}-${String(lastDay).padStart(2, '0')}`
}

function calculateTotal(items, type) {
  return items
    .filter((transaction) => transaction.type === type)
    .reduce(
      (total, transaction) =>
        total + Number(transaction.amount || 0),
      0
    )
}

function calculatePercentageChange(current, previous) {
  if (previous === 0) {
    return current === 0 ? 0 : null
  }

  return ((current - previous) / Math.abs(previous)) * 100
}

function getInitialMonth(transactions) {
  const months = transactions
    .map((transaction) => getMonthKey(transaction.date))
    .filter(Boolean)
    .sort()

  if (months.length > 0) {
    return months[months.length - 1]
  }

  const today = new Date()

  return `${today.getFullYear()}-${String(
    today.getMonth() + 1
  ).padStart(2, '0')}`
}

function Reports({ transactions = [] }) {
  const [selectedMonth, setSelectedMonth] = useState(
    () => getInitialMonth(transactions)
  )

  const [customStartDate, setCustomStartDate] = useState(
    () => `${getInitialMonth(transactions)}-01`
  )

  const [customEndDate, setCustomEndDate] = useState(
    () => getMonthEndDate(getInitialMonth(transactions))
  )

  // Synchronize custom dates with the selected month
  useEffect(() => {
    setCustomStartDate(`${selectedMonth}-01`)
    setCustomEndDate(getMonthEndDate(selectedMonth))
  }, [selectedMonth])

  // Custom period calculations
  const customPeriodData = useMemo(() => {
    if (
      !customStartDate ||
      !customEndDate ||
      customStartDate > customEndDate
    ) {
      return null
    }

    const startDate = new Date(`${customStartDate}T00:00:00`)
    const endDate = new Date(`${customEndDate}T00:00:00`)

    const duration =
      Math.round((endDate - startDate) / 86400000) + 1

    const previousEnd = new Date(startDate)
    previousEnd.setDate(previousEnd.getDate() - 1)

    const previousStart = new Date(previousEnd)
    previousStart.setDate(previousStart.getDate() - duration + 1)

    const previousStartKey = formatDateKey(previousStart)
    const previousEndKey = formatDateKey(previousEnd)

    const currentTransactions = transactions.filter(
      (transaction) =>
        transaction.date >= customStartDate &&
        transaction.date <= customEndDate
    )

    const previousTransactions = transactions.filter(
      (transaction) =>
        transaction.date >= previousStartKey &&
        transaction.date <= previousEndKey
    )

    const currentIncome = calculateTotal(
      currentTransactions,
      'income'
    )

    const currentExpenses = calculateTotal(
      currentTransactions,
      'expense'
    )

    const previousIncome = calculateTotal(
      previousTransactions,
      'income'
    )

    const previousExpenses = calculateTotal(
      previousTransactions,
      'expense'
    )

    const currentSavings = currentIncome - currentExpenses
    const previousSavings = previousIncome - previousExpenses

    return {
      currentTransactions,
      currentIncome,
      currentExpenses,
      currentSavings,
      previousIncome,
      previousExpenses,
      previousSavings,

      incomeChange: calculatePercentageChange(
        currentIncome,
        previousIncome
      ),

      expenseChange: calculatePercentageChange(
        currentExpenses,
        previousExpenses
      ),

      savingsChange: calculatePercentageChange(
        currentSavings,
        previousSavings
      ),

      previousStartKey,
      previousEndKey,
    }
  }, [transactions, customStartDate, customEndDate])

  // Monthly transactions
  const monthlyTransactions = useMemo(() => {
    return transactions.filter(
      (transaction) =>
        getMonthKey(transaction.date) === selectedMonth
    )
  }, [transactions, selectedMonth])

  const income = monthlyTransactions
    .filter((transaction) => transaction.type === 'income')
    .reduce(
      (total, transaction) => total + Number(transaction.amount || 0),
      0
    )

  const expenses = monthlyTransactions
    .filter((transaction) => transaction.type === 'expense')
    .reduce(
      (total, transaction) => total + Number(transaction.amount || 0),
      0
    )

  const savings = income - expenses

  const savingsRate =
    income > 0 ? (savings / income) * 100 : 0

  // Category spending
  const categoryData = useMemo(() => {
    const categoryTotals = {}

    monthlyTransactions
      .filter((transaction) => transaction.type === 'expense')
      .forEach((transaction) => {
        const category = transaction.category || 'Other'

        categoryTotals[category] =
          (categoryTotals[category] || 0) +
          Number(transaction.amount || 0)
      })

    return Object.entries(categoryTotals)
      .map(([name, value]) => ({
        name,
        value,
      }))
      .sort((a, b) => b.value - a.value)
  }, [monthlyTransactions])

  const highestCategory = categoryData[0]

  // Previous month calculations
  const previousMonthKey = useMemo(() => {
    const [year, month] = selectedMonth.split('-').map(Number)
    const previousDate = new Date(year, month - 2, 1)

    return `${previousDate.getFullYear()}-${String(
      previousDate.getMonth() + 1
    ).padStart(2, '0')}`
  }, [selectedMonth])

  const previousMonthTransactions = useMemo(() => {
    return transactions.filter(
      (transaction) =>
        getMonthKey(transaction.date) === previousMonthKey
    )
  }, [transactions, previousMonthKey])

  const previousExpenses = previousMonthTransactions
    .filter((transaction) => transaction.type === 'expense')
    .reduce(
      (total, transaction) => total + Number(transaction.amount || 0),
      0
    )

  const previousIncome = previousMonthTransactions
    .filter((transaction) => transaction.type === 'income')
    .reduce(
      (total, transaction) => total + Number(transaction.amount || 0),
      0
    )

  const expenseChange =
    previousExpenses > 0
      ? ((expenses - previousExpenses) / previousExpenses) * 100
      : null

  const previousSavingsRate =
    previousIncome > 0
      ? ((previousIncome - previousExpenses) / previousIncome) * 100
      : null

  const categoryShare =
    expenses > 0 && highestCategory
      ? (highestCategory.value / expenses) * 100
      : 0

  // Automated financial insights
  const financialInsights = useMemo(() => {
    const insights = []

    if (previousExpenses > 0) {
      if (expenseChange > 0) {
        insights.push({
          type: 'warning',
          title: 'Spending increased',
          message: `Your expenses increased by ${expenseChange.toFixed(
            1
          )}% compared with last month.`,
        })
      } else if (expenseChange < 0) {
        insights.push({
          type: 'positive',
          title: 'Spending decreased',
          message: `Your expenses decreased by ${Math.abs(
            expenseChange
          ).toFixed(1)}% compared with last month.`,
        })
      } else {
        insights.push({
          type: 'neutral',
          title: 'Spending remained steady',
          message: 'Your expenses are unchanged from last month.',
        })
      }
    } else if (expenses > 0) {
      insights.push({
        type: 'neutral',
        title: 'Spending baseline established',
        message:
          'There is no previous-month expense data available for comparison yet.',
      })
    }

    if (highestCategory && categoryShare >= 50) {
      insights.push({
        type: 'warning',
        title: 'High category concentration',
        message: `${highestCategory.name} accounts for ${categoryShare.toFixed(
          1
        )}% of your total spending this month.`,
      })
    }

    if (income > 0) {
      if (savingsRate >= 20) {
        insights.push({
          type: 'positive',
          title: 'Good savings performance',
          message: `You saved ${savingsRate.toFixed(
            1
          )}% of your income this month.`,
        })
      } else if (savingsRate >= 0) {
        insights.push({
          type: 'neutral',
          title: 'Savings could improve',
          message:
            'Consider reviewing your expenses to increase your savings rate.',
        })
      } else {
        insights.push({
          type: 'warning',
          title: 'Expenses exceed income',
          message:
            'Your spending is higher than your recorded income this month.',
        })
      }
    }

    if (insights.length === 0) {
      insights.push({
        type: 'neutral',
        title: 'Waiting for transaction data',
        message:
          'Add some income and expense transactions to generate financial insights.',
      })
    }

    return insights
  }, [
    previousExpenses,
    expenseChange,
    expenses,
    highestCategory,
    categoryShare,
    income,
    savingsRate,
  ])

  // Export monthly report as CSV
  function exportReport() {
    const headers = [
      'Date',
      'Transaction',
      'Category',
      'Type',
      'Amount',
    ]

    const rows = monthlyTransactions.map((transaction) => [
      transaction.date || '',
      transaction.title ||
        transaction.description ||
        transaction.name ||
        'Untitled transaction',
      transaction.category || 'Other',
      transaction.type || '',
      Number(transaction.amount || 0),
    ])

    const escapeCsvValue = (value) => {
      const text = String(value ?? '')
      return `"${text.replace(/"/g, '""')}"`
    }

    const csvContent = [
      headers.map(escapeCsvValue).join(','),
      ...rows.map((row) => row.map(escapeCsvValue).join(',')),
    ].join('\n')

    const blob = new Blob(
      ['\uFEFF', csvContent],
      { type: 'text/csv;charset=utf-8;' }
    )

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = `SpendWise-Report-${selectedMonth}.csv`

    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    URL.revokeObjectURL(url)
  }

  // Average daily spending
  const averageDailySpending = expenses / (
    new Date(
      Number(selectedMonth.slice(0, 4)),
      Number(selectedMonth.slice(5, 7)),
      0
    ).getDate() || 1
  )

  // Six-month chart data
  const monthlyChartData = useMemo(() => {
    const [year, month] = selectedMonth.split('-').map(Number)

    return Array.from({ length: 6 }, (_, index) => {
      const date = new Date(year, month - 1 - (5 - index), 1)

      const monthKey = `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, '0')}`

      const monthTransactions = transactions.filter(
        (transaction) => getMonthKey(transaction.date) === monthKey
      )

      const monthlyIncome = monthTransactions
        .filter((transaction) => transaction.type === 'income')
        .reduce(
          (total, transaction) =>
            total + Number(transaction.amount || 0),
          0
        )

      const monthlyExpenses = monthTransactions
        .filter((transaction) => transaction.type === 'expense')
        .reduce(
          (total, transaction) =>
            total + Number(transaction.amount || 0),
          0
        )

      return {
        month: getMonthLabel(monthKey),
        Income: monthlyIncome,
        Expenses: monthlyExpenses,
      }
    })
  }, [transactions, selectedMonth])

  const availableMonths = useMemo(() => {
    const months = transactions
      .map((transaction) => getMonthKey(transaction.date))
      .filter(Boolean)

    return [...new Set(months)].sort().reverse()
  }, [transactions])

  return (
    <main className="main-content reports-page">
      <div className="page-header">
        <div>
          <h1>Reports & Analytics</h1>
          <p>
            Understand your financial habits and track your progress.
          </p>
        </div>

        <div className="reports-month-selector">
          <label htmlFor="reports-month">Select month</label>

          <select
            id="reports-month"
            value={selectedMonth}
            onChange={(event) => setSelectedMonth(event.target.value)}
          >
            {!availableMonths.includes(selectedMonth) && (
              <option value={selectedMonth}>
                {getMonthLabel(selectedMonth)}
              </option>
            )}

            {availableMonths.map((month) => (
              <option value={month} key={month}>
                {new Date(`${month}-01T00:00:00`).toLocaleDateString(
                  'en-IN',
                  {
                    month: 'long',
                    year: 'numeric',
                  }
                )}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="reports-export-button"
            onClick={exportReport}
          >
            Export CSV
          </button>
        </div>
      </div>

      {/* Financial overview */}

      <section className="report-summary-grid">
        <article className="report-summary-card">
          <span>Total income</span>
          <h2>{formatAmount(income)}</h2>
          <p>Money received this month</p>
        </article>

        <article className="report-summary-card">
          <span>Total expenses</span>
          <h2>{formatAmount(expenses)}</h2>
          <p>Money spent this month</p>
        </article>

        <article className="report-summary-card">
          <span>Net savings</span>
          <h2 className={savings < 0 ? 'report-negative' : ''}>
            {formatAmount(savings)}
          </h2>
          <p>Income minus expenses</p>
        </article>

        <article className="report-summary-card">
          <span>Savings rate</span>
          <h2 className={savingsRate < 0 ? 'report-negative' : ''}>
            {savingsRate.toFixed(1)}%
          </h2>
          <p>Percentage of income saved</p>
        </article>
      </section>

      {/* Custom Period Analysis */}

      <section className="custom-period-section">
        <div className="report-section-heading">
          <div>
            <h2>Custom Period Analysis</h2>
            <p>Explore your finances between any two dates.</p>
          </div>
        </div>

        <div className="custom-period-controls">
          <div className="custom-date-field">
            <label htmlFor="custom-start-date">Start date</label>

            <input
              type="date"
              id="custom-start-date"
              value={customStartDate}
              max={customEndDate}
              onChange={(event) =>
                setCustomStartDate(event.target.value)
              }
            />
          </div>

          <div className="custom-date-field">
            <label htmlFor="custom-end-date">End date</label>

            <input
              type="date"
              id="custom-end-date"
              value={customEndDate}
              min={customStartDate}
              onChange={(event) =>
                setCustomEndDate(event.target.value)
              }
            />
          </div>
        </div>

        {customPeriodData && (
          <>
            <div className="custom-period-summary">
              <article className="custom-period-card">
                <span>Total income</span>
                <h3>
                  {formatAmount(customPeriodData.currentIncome)}
                </h3>
              </article>

              <article className="custom-period-card">
                <span>Total expenses</span>
                <h3>
                  {formatAmount(customPeriodData.currentExpenses)}
                </h3>
              </article>

              <article className="custom-period-card">
                <span>Net savings</span>
                <h3
                  className={
                    customPeriodData.currentSavings < 0
                      ? 'report-negative'
                      : ''
                  }
                >
                  {formatAmount(customPeriodData.currentSavings)}
                </h3>
              </article>

              <article className="custom-period-card">
                <span>Transactions</span>
                <h3>
                  {customPeriodData.currentTransactions.length}
                </h3>
              </article>
            </div>

            <div className="custom-period-comparison">
              <h3>Previous period comparison</h3>

              <p>
                Comparing with {customPeriodData.previousStartKey}
                {' '}to{' '}
                {customPeriodData.previousEndKey}
              </p>

              <div className="custom-comparison-grid">
                <div>
                  <span>Previous period income</span>

                  <strong>
                    {formatAmount(customPeriodData.previousIncome)}
                  </strong>

                  <p
                    className={
                      customPeriodData.incomeChange === null
                        ? 'comparison-neutral'
                        : customPeriodData.incomeChange >= 0
                          ? 'comparison-positive'
                          : 'comparison-negative'
                    }
                  >
                    {customPeriodData.incomeChange === null
                      ? 'No previous data'
                      : `${customPeriodData.incomeChange >= 0 ? '↑' : '↓'} ${Math.abs(customPeriodData.incomeChange).toFixed(1)}%`}
                  </p>
                </div>

                <div>
                  <span>Previous period expenses</span>

                  <strong>
                    {formatAmount(customPeriodData.previousExpenses)}
                  </strong>

                  <p
                    className={
                      customPeriodData.expenseChange === null
                        ? 'comparison-neutral'
                        : customPeriodData.expenseChange <= 0
                          ? 'comparison-positive'
                          : 'comparison-negative'
                    }
                  >
                    {customPeriodData.expenseChange === null
                      ? 'No previous data'
                      : `${customPeriodData.expenseChange >= 0 ? '↑' : '↓'} ${Math.abs(customPeriodData.expenseChange).toFixed(1)}%`}
                  </p>
                </div>

                <div>
                  <span>Previous period savings</span>

                  <strong>
                    {formatAmount(customPeriodData.previousSavings)}
                  </strong>

                  <p
                    className={
                      customPeriodData.savingsChange === null
                        ? 'comparison-neutral'
                        : customPeriodData.savingsChange >= 0
                          ? 'comparison-positive'
                          : 'comparison-negative'
                    }
                  >
                    {customPeriodData.savingsChange === null
                      ? 'No previous data'
                      : `${customPeriodData.savingsChange >= 0 ? '↑' : '↓'} ${Math.abs(customPeriodData.savingsChange).toFixed(1)}%`}
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
      </section>

      {/* Monthly comparison chart */}

      <section className="report-chart-card">
        <div className="report-section-heading">
          <div>
            <h2>Income vs Expenses</h2>
            <p>Your financial activity over the last six months.</p>
          </div>
        </div>

        <div className="report-chart-container">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={monthlyChartData}
              margin={{ top: 10, right: 10, left: 5, bottom: 5 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#E8EBE6"
              />

              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#858D87', fontSize: 12 }}
              />

              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#858D87', fontSize: 11 }}
                tickFormatter={(value) =>
                  value >= 1000
                    ? `₹${(value / 1000).toFixed(0)}k`
                    : `₹${value}`
                }
              />

              <Tooltip
                formatter={(value) => formatAmount(value)}
                contentStyle={{
                  borderRadius: '10px',
                  border: '1px solid #E8EBE6',
                  fontSize: '12px',
                }}
              />

              <Legend />

              <Bar
                dataKey="Income"
                fill="#315C45"
                radius={[5, 5, 0, 0]}
                maxBarSize={35}
              />

              <Bar
                dataKey="Expenses"
                fill="#D9A441"
                radius={[5, 5, 0, 0]}
                maxBarSize={35}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Category spending and insights */}

      <section className="report-bottom-grid">
        <article className="report-chart-card category-report-card">
          <div className="report-section-heading">
            <div>
              <h2>Spending by category</h2>
              <p>Where your money went this month.</p>
            </div>
          </div>

          {categoryData.length > 0 ? (
            <>
              <div className="report-pie-container">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={105}
                      paddingAngle={3}
                    >
                      {categoryData.map((entry, index) => (
                        <Cell
                          key={entry.name}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>

                    <Tooltip
                      formatter={(value) => formatAmount(value)}
                      contentStyle={{
                        borderRadius: '10px',
                        border: '1px solid #E8EBE6',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="report-category-legend">
                {categoryData.map((category, index) => (
                  <div
                    className="report-category-item"
                    key={category.name}
                  >
                    <span className="report-category-name">
                      <i
                        style={{
                          backgroundColor: COLORS[index % COLORS.length],
                        }}
                      />
                      {category.name}
                    </span>

                    <strong>{formatAmount(category.value)}</strong>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="report-empty-state">
              <p>No expense data for this month yet.</p>
            </div>
          )}
        </article>

        <article className="report-chart-card insights-card">
          <div className="report-section-heading">
            <div>
              <h2>Spending insights</h2>
              <p>A quick look at your spending habits.</p>
            </div>
          </div>

          <div className="report-insight-item">
            <span>Highest spending category</span>
            <strong>
              {highestCategory ? highestCategory.name : 'No data yet'}
            </strong>

            {highestCategory && (
              <p>{formatAmount(highestCategory.value)} spent</p>
            )}
          </div>

          <div className="report-insight-item">
            <span>Average daily spending</span>
            <strong>{formatAmount(averageDailySpending)}</strong>
            <p>Based on the selected month's total expenses.</p>
          </div>

          <div className="report-insight-item">
            <span>Transactions this month</span>
            <strong>{monthlyTransactions.length}</strong>
            <p>Total recorded transactions.</p>
          </div>
        </article>
      </section>

      {/* Automated Financial Insights */}

      <section className="financial-insights-section">
        <div className="report-section-heading">
          <div>
            <h2>Financial Insights</h2>
            <p>
              Observations based on your actual financial activity.
            </p>
          </div>
        </div>

        <div className="financial-insights-grid">
          {financialInsights.map((insight, index) => (
            <article
              className={`financial-insight-card ${insight.type}`}
              key={`${insight.title}-${index}`}
            >
              <div className="financial-insight-icon">
                {insight.type === 'positive'
                  ? '↗'
                  : insight.type === 'warning'
                    ? '!'
                    : 'i'}
              </div>

              <div>
                <h3>{insight.title}</h3>
                <p>{insight.message}</p>
              </div>
            </article>
          ))}
        </div>

        {previousSavingsRate !== null && (
          <p className="savings-comparison-note">
            Previous month's savings rate:{' '}
            <strong>{previousSavingsRate.toFixed(1)}%</strong>
          </p>
        )}
      </section>
    </main>
  )
}

export default Reports
