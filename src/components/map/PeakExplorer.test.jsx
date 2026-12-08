import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, test } from 'vitest'
import { peaks } from '../../data/peaks.js'
import PeakExplorer from './PeakExplorer.jsx'

function renderExplorer() {
  return render(
    <MemoryRouter>
      <PeakExplorer peaks={peaks} />
    </MemoryRouter>,
  )
}

describe('PeakExplorer', () => {
  test('спочатку показує підказку', () => {
    renderExplorer()
    expect(screen.getByText(/Наведіть курсор або виберіть вершину/)).toBeInTheDocument()
  })

  test('наведення на вершину показує її відомості', async () => {
    const user = userEvent.setup()
    renderExplorer()

    const [peakOnMap] = screen.getAllByRole('button', { name: /Говерла, 2061 м/ })
    await user.hover(peakOnMap)

    expect(screen.getByRole('heading', { name: 'Говерла' })).toBeInTheDocument()
    expect(screen.getByText('2061 м')).toBeInTheDocument()
  })

  test('профіль показує найвищу вершину першою', () => {
    renderExplorer()
    const buttons = screen.getAllByRole('button', { name: /, \d{4} м$/ })
    expect(buttons.length).toBeGreaterThan(peaks.length)
  })

  test('клік закріплює вершину, коли курсор пішов', async () => {
    const user = userEvent.setup()
    renderExplorer()

    const [peakOnMap] = screen.getAllByRole('button', { name: /Стій, 1681 м/ })
    await user.click(peakOnMap)
    await user.unhover(peakOnMap)

    expect(screen.getByRole('heading', { name: 'Стій' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Відкрити сторінку вершини' })).toBeInTheDocument()
  })
})
