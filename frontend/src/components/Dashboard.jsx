import { useState, useEffect } from 'react'
import WorldMap from './WorldMap'
import './Dashboard.css'

function Dashboard({ evidence }) {
  const [animated, setAnimated] = useState(false)
  const analysis = evidence?.analysis
  
  useEffect(() => {
    setAnimated(true)
  }, [])

  const getRiskClass = (level) => {
    switch(level) {
      case 'HIGH': return 'risk-high'
      case 'MEDIUM': return 'risk-medium'
      default: return 'risk-low'
    }
  }

  const getRiskColor = (level) => {
    switch(level) {
      case 'HIGH': return '#ef4444'
      case 'MEDIUM': return '#f59e0b'
      default: return '#3b82f6'
    }
  }

  const stats = [
    { label: 'Total Packets', value: analysis?.call_path?.length || 0, icon: '📦', color: '#10b981' },
    { label: 'Risk Score', value: analysis?.risk_score || 0, icon: '⚠️', color: getRiskColor(analysis?.risk_level) },
    { label: 'Detections', value: analysis?.detections?.length || 0, icon: '🔍', color: '#ef4444' },
    { label: 'Unique IPs', value: analysis?.call_path ? new Set(analysis.call_path.map(c => c.ip_src)).size : 0, icon: '🌐', color: '#3b82f6' }
  ]

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div className="header-left">
          <h2>Security Dashboard</h2>
          <p className="header-subtitle">Real-time VoIP threat monitoring overview</p>
        </div>
        <div className="header-right">
          <div className="status-pill">
            <span className="status-dot"></span>
            System Active
          </div>
        </div>
      </div>
      
      <div className="stats-grid">
        {stats.map((stat, idx) => (
          <div 
            key={idx} 
            className={`stat-card ${animated ? 'animate-in' : ''}`}
            style={{ animationDelay: `${idx * 0.1}s`, borderColor: `${stat.color}30` }}
          >
            <div className="stat-icon" style={{ color: stat.color }}>{stat.icon}</div>
            <div className="stat-content">
              <span className="stat-value" style={{ color: stat.color }}>{stat.value}</span>
              <span className="stat-label">{stat.label}</span>
            </div>
            <div className="stat-glow" style={{ background: stat.color }}></div>
          </div>
        ))}
      </div>

      <div className="dashboard-content">
        <div className="content-left">
          <div className={`overview-card ${animated ? 'slide-in' : ''}`}>
            <div className="card-header">
              <span className="card-icon">🛡️</span>
              <h3>Threat Overview</h3>
            </div>
            <div className="risk-gauge">
              <div className="gauge-wrapper">
                <svg viewBox="0 0 200 100" className="gauge-svg">
                  <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="#374151" strokeWidth="12" strokeLinecap="round"/>
                  <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke={getRiskColor(analysis?.risk_level)} strokeWidth="12" strokeLinecap="round"
                    strokeDasharray={`${(analysis?.risk_score || 0) * 2.51} 251`}
                    className="gauge-progress"/>
                </svg>
                <div className="gauge-center">
                  <span className="gauge-value">{analysis?.risk_score || 0}</span>
                  <span className="gauge-label">Risk Score</span>
                </div>
              </div>
            </div>
            <div className="risk-badges">
              <span className={`risk-badge ${getRiskClass(analysis?.risk_level)}`}>
                {analysis?.risk_level || 'UNKNOWN'} RISK
              </span>
            </div>
          </div>

          <div className={`overview-card ${animated ? 'slide-in' : ''}`} style={{ animationDelay: '0.2s' }}>
            <div className="card-header">
              <span className="card-icon">📡</span>
              <h3>Connection Summary</h3>
            </div>
            <div className="connection-stats">
              <div className="conn-stat">
                <span className="conn-label">Source IPs</span>
                <span className="conn-value">{new Set(analysis?.call_path?.map(c => c.ip_src) || []).size}</span>
              </div>
              <div className="conn-stat">
                <span className="conn-label">Dest IPs</span>
                <span className="conn-value">{new Set(analysis?.call_path?.map(c => c.ip_dst) || []).size}</span>
              </div>
              <div className="conn-stat">
                <span className="conn-label">Protocols</span>
                <span className="conn-value">{new Set(analysis?.call_path?.map(c => c.protocol) || []).size}</span>
              </div>
            </div>
            {analysis?.detections && analysis.detections.length > 0 && (
              <div className="detections-preview">
                <div className="detection-header">
                  <span>⚠️</span> Active Detections
                </div>
                <ul className="detection-list">
                  {analysis.detections.slice(0, 2).map((d, idx) => (
                    <li key={idx}>{d}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        <div className="content-right">
          <div className={`map-preview ${animated ? 'slide-in' : ''}`} style={{ animationDelay: '0.3s' }}>
            <div className="card-header">
              <span className="card-icon">🌍</span>
              <h3>Geographic Distribution</h3>
            </div>
            <div className="mini-map">
              <WorldMap callPath={analysis?.call_path || []} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard