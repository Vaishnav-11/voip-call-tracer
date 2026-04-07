import { useState } from 'react'
import './Navigation.css'

function Navigation({ activeView, onViewChange, evidence, onNewAnalysis, onLiveCapture, showLiveCapture }) {
  const menuItems = [
    { id: 'dashboard', icon: '📊', label: 'Dashboard' },
    { id: 'analysis', icon: '🔍', label: 'Analysis' },
    { id: 'reports', icon: '📋', label: 'Reports' },
    { id: 'geolocation', icon: '🌍', label: 'Geo Tracking' }
  ]

  return (
    <nav className="navigation">
      <div className="nav-brand">
        <div className="brand-icon">
          <span className="shield">🛡️</span>
          <div className="shield-pulse"></div>
        </div>
        <div className="brand-text">
          <span className="brand-name">VoIP Sentinel</span>
          <span className="brand-tagline">Threat Intelligence</span>
        </div>
      </div>

      <button 
        className={`live-capture-nav-btn ${showLiveCapture ? 'active' : ''}`}
        onClick={onLiveCapture}
      >
        <span className="nav-icon">🎯</span>
        <span className="nav-label">Live Capture</span>
      </button>

      <div className="nav-menu">
        {menuItems.map(item => (
          <button
            key={item.id}
            className={`nav-item ${activeView === item.id && !showLiveCapture ? 'active' : ''}`}
            onClick={() => onViewChange(item.id)}
            disabled={showLiveCapture}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
            {activeView === item.id && !showLiveCapture && <span className="active-indicator"></span>}
          </button>
        ))}
      </div>

      <div className="nav-actions">
        {evidence && (
          <div className="current-file">
            <span className="file-icon">📄</span>
            <span className="file-name">{evidence.filename}</span>
          </div>
        )}
        <button className="new-analysis-btn" onClick={onNewAnalysis}>
          <span className="btn-icon">➕</span>
          <span>New Analysis</span>
        </button>
      </div>

      <div className="nav-status">
        <div className="status-item">
          <span className="status-dot online"></span>
          <span className="status-label">System Online</span>
        </div>
        <div className="status-item">
          <span className="status-dot active"></span>
          <span className="status-label">Monitoring</span>
        </div>
      </div>
    </nav>
  )
}

export default Navigation