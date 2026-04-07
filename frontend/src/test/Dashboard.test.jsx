import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import Dashboard from '../components/Dashboard'

describe('Dashboard Component', () => {
  const mockEvidence = {
    sha256: 'abc123def456',
    filename: 'test.pcap',
    verified: true,
    analysis: {
      risk_level: 'HIGH',
      risk_score: 85,
      detections: ['VPN detected', 'Rogue app signature'],
      call_path: [
        { ip_src: '192.168.1.1', ip_dst: '10.0.0.1', protocol: 'SIP' }
      ]
    }
  }

  it('renders evidence information', () => {
    render(<Dashboard evidence={mockEvidence} />)
    expect(screen.getByText(/SHA-256/)).toBeInTheDocument()
    expect(screen.getByText(/abc123def456/)).toBeInTheDocument()
  })

  it('renders analysis results', () => {
    render(<Dashboard evidence={mockEvidence} />)
    expect(screen.getByText(/Risk Level/)).toBeInTheDocument()
    expect(screen.getByText('HIGH')).toBeInTheDocument()
    expect(screen.getByText(/Risk Score/)).toBeInTheDocument()
    expect(screen.getByText('85')).toBeInTheDocument()
  })

  it('renders detections', () => {
    render(<Dashboard evidence={mockEvidence} />)
    expect(screen.getByText(/Detections/)).toBeInTheDocument()
    expect(screen.getByText(/VPN detected/)).toBeInTheDocument()
  })

  it('renders call path', () => {
    render(<Dashboard evidence={mockEvidence} />)
    expect(screen.getByText(/Call Path/)).toBeInTheDocument()
  })

  it('handles missing analysis gracefully', () => {
    const minimalEvidence = { sha256: 'test', filename: 'test.pcap', verified: true }
    render(<Dashboard evidence={minimalEvidence} />)
    expect(screen.getByText(/SHA-256/)).toBeInTheDocument()
  })
})