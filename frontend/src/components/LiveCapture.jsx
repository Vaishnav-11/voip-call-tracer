import { useState, useEffect, useRef } from 'react'
import './LiveCapture.css'

const API_BASE = 'http://localhost:8000'

function LiveCapture({ onCaptureComplete }) {
  const [capturing, setCapturing] = useState(false)
  const [stats, setStats] = useState(null)
  const [elapsed, setElapsed] = useState(0)
  const [interface_, setInterface_] = useState('')
  const [interfaces, setInterfaces] = useState([])
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const [backendConnected, setBackendConnected] = useState(false)
  const pollRef = useRef(null)

  useEffect(() => {
    checkBackend()
    return () => {
      if (pollRef.current) clearInterval(pollRef.current)
    }
  }, [])

  const checkBackend = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/capture/interfaces`, { 
        method: 'GET',
        mode: 'cors'
      })
      if (res.ok) {
        const data = await res.json()
        setInterfaces(data.interfaces || [])
        setBackendConnected(true)
      }
    } catch (e) {
      setError('Cannot connect to backend. Make sure Python backend is running.')
      setBackendConnected(false)
      setInterfaces([{ name: 'eth0', description: 'Default Ethernet' }])
    }
  }

  const startCapture = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await fetch(`${API_BASE}/api/capture/start-capture`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ interface: interface_ || null, duration: 60 }),
        mode: 'cors'
      })
      
      const data = await response.json()
      setLoading(false)
      
      if (!response.ok) {
        setError(data.detail || data.message || 'Failed to start capture')
        return
      }
      
      if (data.status === 'started') {
        setCapturing(true)
        setElapsed(0)
        
        pollRef.current = setInterval(async () => {
          try {
            const statusRes = await fetch(`${API_BASE}/api/capture/capture-status`, { mode: 'cors' })
            const statusData = await statusRes.json()
            setStats(statusData)
            setElapsed(statusData.elapsed_seconds)
          } catch (e) {}
        }, 1000)
      } else {
        setError(data.message || 'Failed to start capture')
      }
    } catch (err) {
      setLoading(false)
      setError('Network error: ' + err.message)
    }
  }

  const stopCapture = async () => {
    try {
      if (pollRef.current) {
        clearInterval(pollRef.current)
        pollRef.current = null
      }
      
      const response = await fetch(`${API_BASE}/api/capture/stop-capture`, {
        method: 'POST',
        mode: 'cors'
      })
      const data = await response.json()
      setCapturing(false)
      setStats(null)
      onCaptureComplete(data)
    } catch (err) {
      setCapturing(false)
      setStats(null)
    }
  }

  return (
    <div className="live-capture-view">
      <div className="capture-status-bar">
        <span className={`status-dot ${backendConnected ? 'connected' : 'disconnected'}`}></span>
        <span>{backendConnected ? 'Backend Connected' : 'Backend Disconnected'}</span>
        {!backendConnected && <button onClick={checkBackend} className="retry-btn">Retry</button>}
      </div>

      <div className="live-capture-container">
        <div className="capture-header">
          <h2>Live Packet Capture</h2>
          <p className="capture-subtitle">
            {capturing 
              ? 'Capturing packets in real-time...' 
              : 'Click Start to begin capturing VoIP packets'}
          </p>
        </div>

        {error && (
          <div className="capture-error">
            <span>⚠️</span> {error}
          </div>
        )}

        <div className="capture-controls">
          <div className="interface-select">
            <label>Network Interface</label>
            <select 
              value={interface_}
              onChange={(e) => setInterface_(e.target.value)}
              disabled={capturing}
            >
              <option value="">Auto-detect (default)</option>
              {interfaces.map(iface => (
                <option key={iface.name} value={iface.name}>
                  {iface.name} - {iface.description || iface.name}
                </option>
              ))}
            </select>
          </div>

          <button 
            className={`capture-button ${capturing ? 'stop' : 'start'} ${loading ? 'loading' : ''}`}
            onClick={() => capturing ? stopCapture() : startCapture()}
            disabled={loading}
            type="button"
          >
            {loading ? (
              <><span className="btn-spinner"></span> Starting...</>
            ) : capturing ? (
              <><span>⏹️</span> Stop Capture</>
            ) : (
              <><span>🎯</span> Start Live Capture</>
            )}
          </button>
        </div>

        {capturing && stats && (
          <div className="capture-stats">
            <div className="stat-item">
              <span className="stat-label">Packets</span>
              <span className="stat-value">{stats.packets_captured}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Source IPs</span>
              <span className="stat-value">{stats.unique_src_ips}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Dest IPs</span>
              <span className="stat-value">{stats.unique_dst_ips}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Time</span>
              <span className="stat-value">{elapsed}s</span>
            </div>
          </div>
        )}

        {capturing && (
          <div className="live-indicator">
            <span className="pulse-dot"></span>
            <span>Capturing Live Traffic...</span>
          </div>
        )}
      </div>

      <div className="help-text">
        <p><strong>To run live capture:</strong></p>
        <ol>
          <li>Open a terminal and run: <code>cd backend && python main.py</code></li>
          <li>Make sure it shows "Uvicorn running on http://0.0.0.0:8000"</li>
          <li>Then click "Start Live Capture" button above</li>
        </ol>
        <p className="note">Note: Live capture requires administrator privileges</p>
      </div>
    </div>
  )
}

export default LiveCapture