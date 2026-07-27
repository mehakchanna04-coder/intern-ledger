import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import './App.css'

type Category = 'Food' | 'Transport' | 'Study' | 'Other'

const CATEGORIES: Category[] = ['Food', 'Transport', 'Study', 'Other']

interface Expense {
  id: string
  description: string
  amount: number
  category: Category
  createdAt: number
}

const STORAGE_KEY = 'intern-ledger-expenses'

const currencyFormatter = new Intl.NumberFormat('en-PK', {
  style: 'currency',
  currency: 'PKR',
})

function formatCurrency(value: number): string {
  return currencyFormatter.format(value)
}

function formatTimestamp(ms: number): string {
  return new Date(ms).toLocaleString('en-PK', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function loadExpenses(): Expense[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function validateExpense(description: string, amount: string): string | null {
  if (description.trim().length === 0) {
    return 'Description cannot be empty.'
  }
  const parsed = Number(amount)
  if (amount.trim() === '' || Number.isNaN(parsed)) {
    return 'Amount must be a valid number.'
  }
  if (parsed <= 0) {
    return 'Amount must be greater than zero.'
  }
  return null
}

function App() {
  const [expenses, setExpenses] = useState<Expense[]>(loadExpenses)
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState<Category>('Food')
  const [filter, setFilter] = useState<Category | 'All'>('All')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses))
    } catch {
      // localStorage unavailable (e.g. private mode / quota) — ignore, app still works in-memory
    }
  }, [expenses])

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const validationError = validateExpense(description, amount)
    if (validationError) {
      setError(validationError)
      return
    }
    const newExpense: Expense = {
      id: crypto.randomUUID(),
      description: description.trim(),
      amount: Number(amount),
      category,
      createdAt: Date.now(),
    }
    setExpenses((prev) => [newExpense, ...prev])
    setDescription('')
    setAmount('')
    setCategory('Food')
    setError(null)
  }

  function handleDelete(id: string) {
    setExpenses((prev) => prev.filter((expense) => expense.id !== id))
  }

  const visibleExpenses =
    filter === 'All' ? expenses : expenses.filter((expense) => expense.category === filter)
  const total = visibleExpenses.reduce((sum, expense) => sum + expense.amount, 0)

  return (
    <main className="app">
      <h1>Intern Ledger</h1>

      <form className="expense-form" onSubmit={handleSubmit} noValidate>
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description"
          aria-label="Expense description"
        />
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Amount"
          step="0.01"
          min="0"
          aria-label="Expense amount in PKR"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as Category)}
          aria-label="Expense category"
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <button type="submit" aria-label="Add expense">
          Add
        </button>
      </form>
      {error && (
        <p className="error" role="alert" aria-live="polite">
          {error}
        </p>
      )}

      <div className="filter-bar">
        <label htmlFor="category-filter">Filter:</label>
        <select
          id="category-filter"
          value={filter}
          onChange={(e) => setFilter(e.target.value as Category | 'All')}
          aria-label="Filter expenses by category"
        >
          <option value="All">All</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <p className="total">Total: {formatCurrency(total)}</p>

      {visibleExpenses.length === 0 ? (
        <p className="empty-state">No expenses to show.</p>
      ) : (
        <ul className="expense-list">
          {visibleExpenses.map((expense) => (
            <li key={expense.id} className="expense-row">
              <div className="expense-info">
                <span className="expense-description">{expense.description}</span>
                <span className="expense-meta">
                  {expense.category} · {formatTimestamp(expense.createdAt)}
                </span>
              </div>
              <span className="expense-amount">{formatCurrency(expense.amount)}</span>
              <button
                type="button"
                className="delete-button"
                onClick={() => handleDelete(expense.id)}
                aria-label={`Delete expense: ${expense.description}`}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}

export default App
