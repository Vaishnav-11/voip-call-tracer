import { useState } from 'react'
import './Analysis.css'

function Analysis({ evidence }) {
  const analysis = evidence?.analysis
  const [selectedPacket, setSelectedPacket] = useState(null)

  const protocolStats = analysis?.call_path?.reduce((acc, call) => {
    acc[call.protocol] = (acc[call.protocol] || 0) + 1
    return acc
  }, {}) || {}

  const topTalkers = analysis?.call_path?.reduce((acc, call) => {
    acc[call.ip_src] = (acc[call.ip_src] || 0) + 1
    return acc
  }, {})

  const sortedTalkers = topTalkers ? 
    Object.entries(topTalkers).sort((a, b) => b[1] - a[1]).slice(0, 5) : []

  return (
    <div className="analysis-view">
      <div className="view-header">
        <div className="header-title">
          <span className="header-icon">🔍</span>
          <h2>Packet Analysis</h2>
        </div>
        <div className="header-stats">
          <div className="stat-badge">
            <span className="badge-value">{analysis?.call_path?.length || 0}</span>
            <span className="badge-label">Packets</span>
          </div>
          <div className="stat-badge">
            <span className="badge-value">{Object.keys(protocolStats).length}</span>
            <span className="badge-label">Protocols</span>
          </div>
        </div>
      </div>

      <div className="analysis-grid">
        <div className="analysis-card protocols-card">
          <div className="card-header">
            <span className="card-icon">📡</span>
            <h3>Protocol Distribution</h3>
          </div>
          <div className="protocol-list">
            {Object.entries(protocolStats).map(([protocol, count]) => (
              <div key={protocol} className="protocol-item">
                <div className="protocol-info">
                  <span className="protocol-name">{protocol}</span>
                  <span className="protocol-count">{count} packets</span>
                </div>
                <div className="protocol-bar">
                  <div 
                    className="protocol-fill"
                    style={{ 
                      width: `${(count / (analysis?.call_path?.length || 1)) * 100}%` 
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="analysis-card talkers-card">
          <div className="card-header">
            <span className="card-icon">👥</span>
            <h3>Top Talkers</h3>
          </div>
          <div className="talkers-list">
            {sortedTalkers.map(([ip, count], idx) => (
              <div key={ip} className="talker-item" style={{ animationDelay: `${idx * 0.1}s` }}>
                <span className="rank">#{idx + 1}</span>
                <span className="talker-ip">{ip}</span>
                <span className="talker-count">{count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="analysis-card timeline-card">
          <div className="card-header">
            <span className="card-icon">📈</span>
            <h3>Traffic Timeline</h3>
          </div>
          <div className="timeline-visual">
            {analysis?.call_path?.slice(0, 20).map((call, idx) => (
              <div 
                key={idx} 
                className="timeline-bar"
                style={{ 
                  height: `${30 + Math.random() * 70}%`,
                  animationDelay: `${idx * 0.05}s`
                }}
              >
                <span className="timeline-tooltip">{call.protocol}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="analysis-card details-card">
          <div className="card-header">
            <span className="card-icon">📋</span>
            <h3>Packet Details</h3>
          </div>
          <div className="packets-list">
            {analysis?.call_path?.slice(0, 10).map((call, idx) => (
              <div 
                key={idx} 
                className={`packet-item ${selectedPacket === idx ? 'selected' : ''}`}
                onClick={() => setSelectedPacket(selectedPacket === idx ? null : idx)}
              >
                <div className="packet-header">
                  <span className="packet-num">#{idx + 1}</span>
                  <span className="packet-protocol">{call.protocol}</span>
                </div>
                <div className="packet-body">
                  <div className="packet-ips">
                    <span className="ip-src">{call.ip_src}:{call.port_src}</span>
                    <span className="ip-arrow">→</span>
                    <span className="ip-dst">{call.ip_dst}:{call.port_dst}</span>
                  </div>
                  <span className="packet-time">{call.timestamp}</span>
                </div>
                {selectedPacket === idx && (
                  <div className="packet-expanded">
                    <div className="detail-row">
                      <span className="label">Source MAC</span>
                      <span className="value">00:1a:2b:3c:4d:5e</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Dest MAC</span>
                      <span className="value">ff:ff:ff:ff:ff:ff</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">TTL</span>
                      <span className="value">{64 - idx}</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Window Size</span>
                      <span className="value">65535</span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {analysis?.detections && analysis.detections.length > 0 && (
        <div className="threats-section">
          <div className="section-header">
            <span className="threat-icon">⚠️</span>
            <h3>Detected Threats</h3>
            <span className="threat-count">{analysis.detections.length}</span>
          </div>
          <div className="threats-grid">
            {analysis.detections.map((detection, idx) => (
              <div key={idx} className="threat-card" style={{ animationDelay: `${idx * 0.1}s` }}>
                <div className="threat-severity high">HIGH</div>
                <div className="threat-content">
                  <h4>{detection}</h4>
                  <p>Potential VoIP security vulnerability detected in packet stream.</p>
                </div>
                <div className="threat-actions">
                  <button className="action-btn">Block</button>
                  <button className="action-btn outline">Investigate</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default Analysis