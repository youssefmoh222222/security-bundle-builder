import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import { catalog } from './data/catalog'
import { SystemProvider } from './state/SystemProvider'

function renderApp() {
  return render(
    <SystemProvider catalog={catalog}>
      <App />
    </SystemProvider>,
  )
}

const review = () => screen.getByRole('complementary')

describe('bundle builder', () => {
  it('opens on step one', () => {
    renderApp()
    expect(screen.getByRole('button', { name: /choose your cameras/i })).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('button', { name: /step 2 of 4/i })).toHaveAttribute('aria-expanded', 'false')
  })

  it('binds the card stepper to the selected colour and keeps other colours in the summary', async () => {
    const user = userEvent.setup()
    renderApp()
    const card = screen.getByRole('article', { name: 'Wyze Cam v4' })

    await user.click(within(card).getByRole('button', { name: 'Add one Wyze Cam v4, White' }))
    await user.click(within(card).getByLabelText('Black'))
    expect(within(card).getByRole('group', { name: 'Quantity for Wyze Cam v4, Black' })).toHaveTextContent('0')

    await user.click(within(card).getByRole('button', { name: 'Add one Wyze Cam v4, Black' }))

    const summary = within(review())
    expect(summary.getByRole('group', { name: 'Quantity for Wyze Cam v4, White' })).toHaveTextContent('2')
    expect(summary.getByRole('group', { name: 'Quantity for Wyze Cam v4, Black' })).toHaveTextContent('1')
  })

  it('keeps the review panel and cards in sync', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.click(within(review()).getByRole('button', { name: 'Remove one Wyze Cam v4, White' }))

    const card = screen.getByRole('article', { name: 'Wyze Cam v4' })
    expect(within(card).getByRole('group', { name: /quantity/i })).toHaveTextContent('0')
    expect(within(review()).queryByText('Wyze Cam v4')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /choose your cameras/i })).toHaveTextContent('1 selected')
  })

  it('restores a saved system on the next visit', async () => {
    const user = userEvent.setup()
    const { unmount } = renderApp()

    await user.click(within(review()).getByRole('button', { name: 'Add one Wyze MicroSD Card (256GB)' }))
    await user.click(screen.getByRole('button', { name: 'Save my system for later' }))
    unmount()

    renderApp()
    expect(within(review()).getByRole('group', { name: 'Quantity for Wyze MicroSD Card (256GB)' })).toHaveTextContent(
      '3',
    )
  })
})
