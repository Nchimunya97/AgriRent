import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Spinner, PageLoader, CardSkeleton } from './Spinner'

describe('Spinner', () => {
  it('renders without crashing', () => {
    const { container } = render(<Spinner />)
    expect(container.firstChild).toBeInTheDocument()
  })

  it('applies medium size classes by default', () => {
    const { container } = render(<Spinner />)
    expect(container.firstChild).toHaveClass('w-6', 'h-6')
  })

  it('applies small size classes when size="sm"', () => {
    const { container } = render(<Spinner size="sm" />)
    expect(container.firstChild).toHaveClass('w-4', 'h-4')
  })

  it('applies large size classes when size="lg"', () => {
    const { container } = render(<Spinner size="lg" />)
    expect(container.firstChild).toHaveClass('w-10', 'h-10')
  })

  it('uses green border color by default', () => {
    const { container } = render(<Spinner />)
    expect(container.firstChild).toHaveClass('border-t-agri-green')
  })

  it('uses white border color when light prop is true', () => {
    const { container } = render(<Spinner light />)
    expect(container.firstChild).toHaveClass('border-t-white')
  })

  it('always has animate-spin class', () => {
    const { container } = render(<Spinner />)
    expect(container.firstChild).toHaveClass('animate-spin')
  })
})

describe('PageLoader', () => {
  it('renders a loading indicator', () => {
    render(<PageLoader />)
    expect(screen.getByText('Loading…')).toBeInTheDocument()
  })

  it('renders a spinning element', () => {
    const { container } = render(<PageLoader />)
    expect(container.querySelector('.animate-spin')).toBeInTheDocument()
  })

  it('fills the full viewport height', () => {
    const { container } = render(<PageLoader />)
    expect(container.firstChild).toHaveClass('min-h-screen')
  })
})

describe('CardSkeleton', () => {
  it('renders a skeleton placeholder card', () => {
    const { container } = render(<CardSkeleton />)
    expect(container.firstChild).toBeInTheDocument()
  })

  it('has animate-pulse animation class', () => {
    const { container } = render(<CardSkeleton />)
    expect(container.firstChild).toHaveClass('animate-pulse')
  })

  it('renders the image placeholder at the top', () => {
    const { container } = render(<CardSkeleton />)
    const imagePlaceholder = container.querySelector('.h-\\[170px\\]')
    expect(imagePlaceholder).toBeInTheDocument()
  })
})
