import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'



async function addExpense(desc: string, amount: string, category?: string) {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText('Expense description'), desc)
  if (amount) await user.type(screen.getByLabelText('Expense amount in PKR'), amount)
  if (category) await user.selectOptions(screen.getByLabelText('Expense category'), category)
  await user.click(screen.getByRole('button', { name: 'Add expense' }))
}

beforeEach(() => {
  localStorage.clear()
})

describe('Intern Ledger', () => {
  it('adds an expense via the Add button', async () => {
    render(<App />)
    await addExpense('Chai', '150')
    expect(screen.getByText('Chai')).toBeInTheDocument()
  })

  it('adds an expense via Enter key', async () => {
    render(<App />)
    const user = userEvent.setup()
    await user.type(screen.getByLabelText('Expense description'), 'Bus ticket')
    await user.type(screen.getByLabelText('Expense amount in PKR'), '80{enter}')
    expect(screen.getByText('Bus ticket')).toBeInTheDocument()
  })

  it('rejects empty description', async () => {
    render(<App />)
    const user = userEvent.setup()
    await user.type(screen.getByLabelText('Expense amount in PKR'), '50')
    await user.click(screen.getByRole('button', { name: 'Add expense' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Description cannot be empty.')
  })

  it('rejects a zero amount', async () => {
    render(<App />)
    await addExpense('Zero item', '0')
    expect(screen.getByRole('alert')).toHaveTextContent('Amount must be greater than zero.')
  })

  it('rejects a negative amount', async () => {
    render(<App />)
    await addExpense('Negative item', '-5')
    expect(screen.getByRole('alert')).toHaveTextContent('Amount must be greater than zero.')
  })

  it('rejects a missing amount', async () => {
    render(<App />)
    await addExpense('No amount', '')
    expect(screen.getByRole('alert')).toHaveTextContent('Amount must be a valid number.')
  })

  it('deletes an expense', async () => {
    render(<App />)
    await addExpense('Samosa', '60')
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Delete expense: Samosa' }))
    expect(screen.queryByText('Samosa')).not.toBeInTheDocument()
  })

  it('filters by category and recalculates the total', async () => {
    render(<App />)
    await addExpense('Chai', '100', 'Food')
    await addExpense('Rickshaw', '200', 'Transport')
    const user = userEvent.setup()
    await user.selectOptions(screen.getByLabelText('Filter expenses by category'), 'Transport')
    expect(screen.queryByText('Chai')).not.toBeInTheDocument()
    expect(screen.getByText('Rickshaw')).toBeInTheDocument()
    expect(screen.getByText(/Total:/)).toHaveTextContent('200')
  })

  it('persists expenses across a remount', async () => {
    const { unmount } = render(<App />)
    await addExpense('Notebook', '350', 'Study')
    unmount()
    render(<App />)
    expect(screen.getByText('Notebook')).toBeInTheDocument()
  })
})