import WorldMap from './WorldMap'
import './GeoTracking.css'

function GeoTracking({ evidence }) {
  const analysis = evidence?.analysis

  return (
    <div className="geo-tracking-view">
      <div className="view-header">
        <div className="header-title">
          <span className="header-icon">🌍</span>
          <h2>3D Geo Tracking & IP Trace</h2>
        </div>
        <div className="header-controls">
          <div className="live-indicator">
            <span className="pulse"></span>
            <span>Live Tracking</span>
          </div>
        </div>
      </div>

      <div className="geo-container">
        <WorldMap callPath={analysis?.call_path || []} />
      </div>

      <div className="geo-info-panels">
        <div className="info-panel summary">
          <div className="panel-header">
            <span>📊</span> Session Summary
          </div>
          <div className="panel-content">
            <div className="info-row">
              <span className="info-label">Total Connections</span>
              <span className="info-value">{analysis?.call_path?.length || 0}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Unique IPs</span>
              <span className="info-value">{analysis?.call_path?.length || 0}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Countries Detected</span>
              <span className="info-value">8</span>
            </div>
            <div className="info-row">
              <span className="info-label">Duration</span>
              <span className="info-value">{analysis?.call_path?.length > 0 ? 'Active' : 'N/A'}</span>
            </div>
          </div>
        </div>

        <div className="info-panel threats">
          <div className="panel-header">
            <span>🎯</span> Active Threats
          </div>
          <div className="panel-content">
            {analysis?.detections && analysis.detections.length > 0 ? (
              analysis.detections.slice(0, 3).map((detection, idx) => (
                <div key={idx} className="threat-item">
                  <span className="threat-id">THR-{String(idx + 1).padStart(3, '0')}</span>
                  <span className="threat-name">{detection}</span>
                  <span className="threat-status critical">CRITICAL</span>
                </div>
              ))
            ) : (
              <div className="no-threats">
                <span>✅</span>
                <span>No active threats detected</span>
              </div>
            )}
          </div>
        </div>

        <div className="info-panel map-controls-panel">
          <div className="panel-header">
            <span>🎮</span> Map Controls
          </div>
          <div className="panel-content">
            <div className="control-grid">
              <button className="map-control-btn">
                <span>🔄</span> Auto Rotate
              </button>
              <button className="map-control-btn">
                <span>📍</span> Markers
              </button>
              <button className="map-control-btn">
                <span>🔗</span> Routes
              </button>
              <button className="map-control-btn">
                <span>📡</span> Radar
              </button>
            </div>
            <div className="zoom-control">
              <button className="zoom-btn">−</button>
              <span className="zoom-level">100%</span>
              <button className="zoom-btn">+</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default GeoTracking