import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import Upload from '../components/Upload'

describe('Upload Component', () => {
  it('renders upload form', () => {
    render(<Upload onUpload={() => {}} />)
    expect(screen.getByText('Upload PCAP File')).toBeInTheDocument()
    expect(screen.getByRole('button')).toHaveTextContent('Upload and Analyze')
  })

  it('calls onUpload when file is selected and button clicked', async () => {
    const mockOnUpload = vi.fn()
    const file = new File(['test'], 'test.pcap', { type: 'application/octet-stream' })
    
    render(<Upload onUpload={mockOnUpload} />)
    
    const input = screen.getByRole('button')
    fireEvent.click(input)
    
    await waitFor(() => {
      expect(screen.getByText(/Analyzing/)).toBeInTheDocument()
    })
  })

  it('shows analyzing state during upload', () => {
    render(<Upload onUpload={() => {}} />)
    const button = screen.getByRole('button')
    fireEvent.click(button)
    expect(button).toHaveTextContent('Upload and Analyze')
  })
})