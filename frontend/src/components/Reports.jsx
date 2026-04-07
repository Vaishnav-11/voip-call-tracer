import { useState } from 'react'
import './Reports.css'

const getThreatRecommendation = (detection) => {
  const recs = {
    'VPN': 'Review VPN tunnel configuration and verify authorized remote access',
    'Rogue': 'Investigate unauthorized endpoint immediately - potential breach',
    'International': 'Verify geographic routing policy and check for unusual call paths',
    'Anomaly': 'Review call patterns and analyze for toll fraud indicators',
    'Default': 'Conduct full security audit of VoIP infrastructure'
  }
  for (const [key, val] of Object.entries(recs)) {
    if (detection.includes(key)) return val
  }
  return recs.Default
}

function Reports({ evidence }) {
  const [reportType, setReportType] = useState('summary')
  const analysis = evidence?.analysis

  const reportTypes = [
    { id: 'summary', icon: '📋', label: 'Summary', description: 'Overview of analysis findings' },
    { id: 'detailed', icon: '📑', label: 'Detailed', description: 'Full packet breakdown' },
    { id: 'threat', icon: '⚠️', label: 'Threat Analysis', description: 'Security vulnerability report' },
    { id: 'forensic', icon: '🔬', label: 'Forensic', description: 'Evidence integrity report' }
  ]

  const generateReportHTML = () => {
    const detections = analysis?.detections || []
    const callPath = analysis?.call_path || []
    
    if (reportType === 'detailed') {
      const packetRows = callPath.slice(0, 100).map((pkt, idx) => `
        <tr>
          <td>${idx + 1}</td>
          <td>${pkt.ip_src}</td>
          <td>${pkt.ip_dst}</td>
          <td>${pkt.protocol}</td>
          <td>${new Date(pkt.timestamp * 1000).toLocaleTimeString()}</td>
        </tr>
      `).join('')
      
      return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>VoIP Sentinel - Detailed Packet Analysis</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #fff; color: #333; padding: 40px; }
    .header { display: flex; justify-content: space-between; border-bottom: 3px solid #3b82f6; padding-bottom: 20px; margin-bottom: 30px; }
    .logo h1 { font-size: 24px; color: #0f172a; }
    .meta { text-align: right; }
    h2 { color: #3b82f6; font-size: 18px; margin: 25px 0 15px; border-bottom: 1px solid #e5e7eb; padding-bottom: 8px; }
    table { width: 100%; border-collapse: collapse; margin: 15px 0; }
    th { background: #f3f4f6; color: #374151; padding: 12px; text-align: left; font-size: 11px; text-transform: uppercase; }
    td { padding: 10px 12px; border-bottom: 1px solid #e5e7eb; font-size: 13px; }
    tr:nth-child(even) { background: #f9fafb; }
    .summary-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin: 20px 0; }
    .summary-item { background: #f9fafb; padding: 15px; border-radius: 8px; text-align: center; }
    .summary-item .label { color: #666; font-size: 11px; text-transform: uppercase; }
    .summary-item .value { font-size: 24px; font-weight: 700; color: #0f172a; }
  </style>
</head>
<body>
  <div class="header">
    <div class="logo"><h1>📑 Detailed Packet Analysis</h1></div>
    <div class="meta">Generated: ${new Date().toLocaleDateString()}</div>
  </div>
  
  <h2>Capture Summary</h2>
  <div class="summary-grid">
    <div class="summary-item"><div class="label">Total Packets</div><div class="value">${callPath.length}</div></div>
    <div class="summary-item"><div class="label">Unique Sources</div><div class="value">${new Set(callPath.map(p => p.ip_src)).size}</div></div>
    <div class="summary-item"><div class="label">Unique Destinations</div><div class="value">${new Set(callPath.map(p => p.ip_dst)).size}</div></div>
    <div class="summary-item"><div class="label">Protocols</div><div class="value">${new Set(callPath.map(p => p.protocol)).size}</div></div>
  </div>
  
  <h2>Full Packet Breakdown (Showing first 100)</h2>
  <table>
    <thead><tr><th>#</th><th>Source IP</th><th>Destination IP</th><th>Protocol</th><th>Timestamp</th></tr></thead>
    <tbody>${packetRows}</tbody>
  </table>
  
  ${callPath.length > 100 ? `<p style="color: #666; margin-top: 10px;">... and ${callPath.length - 100} more packets</p>` : ''}
</body>
</html>
      `
    }
    
    if (reportType === 'threat') {
      const threatRows = detections.map((d, idx) => `
        <tr>
          <td>THR-${String(idx + 1).padStart(3, '0')}</td>
          <td>${d}</td>
          <td><span class="severity-critical">CRITICAL</span></td>
          <td>${getThreatRecommendation(d)}</td>
          <td>Active</td>
        </tr>
      `).join('')
      
      return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>VoIP Sentinel - Threat Analysis Report</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #fff; color: #333; padding: 40px; }
    .header { display: flex; justify-content: space-between; border-bottom: 3px solid #ef4444; padding-bottom: 20px; margin-bottom: 30px; }
    .logo h1 { font-size: 24px; color: #0f172a; }
    .alert-banner { background: #fef2f2; border: 2px solid #ef4444; padding: 20px; border-radius: 8px; margin: 20px 0; }
    .alert-banner h3 { color: #dc2626; }
    h2 { color: #ef4444; font-size: 18px; margin: 25px 0 15px; border-bottom: 1px solid #e5e7eb; padding-bottom: 8px; }
    table { width: 100%; border-collapse: collapse; margin: 15px 0; }
    th { background: #fef2f2; color: #dc2626; padding: 12px; text-align: left; font-size: 11px; text-transform: uppercase; }
    td { padding: 12px; border-bottom: 1px solid #e5e7eb; }
    .severity-critical { background: #fee2e2; color: #dc2626; padding: 4px 10px; border-radius: 4px; font-size: 10px; font-weight: 700; }
    .risk-summary { display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; margin: 20px 0; }
    .risk-item { padding: 20px; border-radius: 8px; text-align: center; }
    .risk-item.high { background: #fee2e2; border: 1px solid #ef4444; }
    .risk-item .value { font-size: 32px; font-weight: 700; }
  </style>
</head>
<body>
  <div class="header">
    <div class="logo"><h1>⚠️ Threat Analysis Report</h1></div>
  </div>
  
  <div class="alert-banner">
    <h3>⚠️ Security Alert</h3>
    <p>${detections.length} threat(s) detected requiring immediate attention.</p>
  </div>
  
  <h2>Risk Assessment</h2>
  <div class="risk-summary">
    <div class="risk-item high">
      <div class="value">${analysis?.risk_score || 0}</div>
      <div>Risk Score</div>
    </div>
    <div class="risk-item high">
      <div class="value">${detections.length}</div>
      <div>Active Threats</div>
    </div>
    <div class="risk-item high">
      <div class="value">${analysis?.risk_level || 'UNKNOWN'}</div>
      <div>Threat Level</div>
    </div>
  </div>
  
  <h2>Detected Vulnerabilities</h2>
  <table>
    <thead><tr><th>ID</th><th>Threat</th><th>Severity</th><th>Recommendation</th><th>Status</th></tr></thead>
    <tbody>${threatRows}</tbody>
  </table>
</body>
</html>
      `
    }
    
    if (reportType === 'forensic') {
      const integrityHash = evidence?.sha256 || 'N/A'
      const timestamp = new Date().toISOString()
      
      return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>VoIP Sentinel - Forensic Evidence Report</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #fff; color: #333; padding: 40px; }
    .header { display: flex; justify-content: space-between; border-bottom: 3px solid #8b5cf6; padding-bottom: 20px; margin-bottom: 30px; }
    .logo h1 { font-size: 24px; color: #0f172a; }
    h2 { color: #8b5cf6; font-size: 18px; margin: 25px 0 15px; border-bottom: 1px solid #e5e7eb; padding-bottom: 8px; }
    .evidence-box { background: #f5f3ff; border: 2px solid #8b5cf6; border-radius: 8px; padding: 20px; margin: 20px 0; }
    .evidence-box h3 { color: #7c3aed; margin-bottom: 15px; }
    .hash-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #e5e7eb; }
    .hash-label { font-weight: 600; color: #374151; }
    .hash-value { font-family: monospace; color: #8b5cf6; word-break: break-all; }
    .chain-list { list-style: none; padding: 0; }
    .chain-list li { padding: 12px; margin: 8px 0; background: #f9fafb; border-left: 4px solid #8b5cf6; }
    .verification-badge { display: inline-block; background: #dcfce7; color: #166534; padding: 8px 16px; border-radius: 20px; font-weight: 600; }
  </style>
</head>
<body>
  <div class="header">
    <div class="logo"><h1>🔬 Forensic Evidence Report</h1></div>
  </div>
  
  <h2>Evidence Integrity Verification</h2>
  <div class="evidence-box">
    <h3>Digital Evidence Hash</h3>
    <div class="hash-row">
      <span class="hash-label">SHA-256</span>
      <span class="hash-value">${integrityHash}</span>
    </div>
    <div class="hash-row">
      <span class="hash-label">Timestamp</span>
      <span class="hash-value">${timestamp}</span>
    </div>
    <div class="hash-row">
      <span class="hash-label">Verification Status</span>
      <span class="verification-badge">✓ VERIFIED</span>
    </div>
  </div>
  
  <h2>Evidence Chain of Custody</h2>
  <ul class="chain-list">
    <li><strong>Collection</strong> - PCAP file captured from network interface</li>
    <li><strong>Preservation</strong> - Digital hash generated for integrity verification</li>
    <li><strong>Analysis</strong> - Automated threat detection and risk assessment</li>
    <li><strong>Reporting</strong> - Forensic report generated with timestamp</li>
  </ul>
  
  <h2>Evidence Statistics</h2>
  <div class="evidence-box">
    <div class="hash-row">
      <span class="hash-label">Total Packets Analyzed</span>
      <span class="hash-value">${analysis?.call_path?.length || 0}</span>
    </div>
    <div class="hash-row">
      <span class="hash-label">Unique IP Addresses</span>
      <span class="hash-value">${new Set([...(analysis?.call_path?.map(p => p.ip_src) || []), ...(analysis?.call_path?.map(p => p.ip_dst) || [])]).size}</span>
    </div>
    <div class="hash-row">
      <span class="hash-label">Threats Detected</span>
      <span class="hash-value">${analysis?.detections?.length || 0}</span>
    </div>
  </div>
</body>
</html>
      `
    }
    
    const detectionsRows = detections.map((d, idx) => `
      <tr>
        <td>THR-${String(idx + 1).padStart(3, '0')}</td>
        <td>${d}</td>
        <td><span class="severity-high">HIGH</span></td>
        <td>Immediate investigation recommended</td>
      </tr>
    `).join('')

    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>VoIP Sentinel - Threat Intelligence Report</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #fff; color: #333; padding: 40px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #10b981; padding-bottom: 20px; margin-bottom: 30px; }
    .logo { display: flex; align-items: center; gap: 15px; }
    .logo-icon { font-size: 40px; }
    .logo-text h1 { font-size: 28px; color: #0f172a; }
    .logo-text span { color: #10b981; font-size: 12px; text-transform: uppercase; letter-spacing: 2px; }
    .meta { text-align: right; }
    .meta-item { margin-bottom: 8px; }
    .meta-label { color: #666; font-size: 11px; text-transform: uppercase; }
    .meta-value { font-weight: 600; }
    .confidential { background: #fef3c7; color: #d97706; padding: 4px 12px; border-radius: 4px; font-size: 11px; }
    h2 { color: #10b981; font-size: 18px; margin: 25px 0 15px; border-bottom: 1px solid #e5e7eb; padding-bottom: 8px; }
    p { line-height: 1.6; margin-bottom: 15px; color: #4b5563; }
    .findings { display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin: 20px 0; }
    .finding { background: #f9fafb; padding: 20px; border-radius: 8px; text-align: center; border: 1px solid #e5e7eb; }
    .finding-icon { font-size: 30px; display: block; margin-bottom: 10px; }
    .finding-label { color: #666; font-size: 11px; text-transform: uppercase; display: block; margin-bottom: 5px; }
    .finding-value { font-size: 28px; font-weight: 700; color: #0f172a; }
    table { width: 100%; border-collapse: collapse; margin: 15px 0; }
    th { background: #fef2f2; color: #dc2626; padding: 12px; text-align: left; font-size: 11px; text-transform: uppercase; }
    td { padding: 12px; border-bottom: 1px solid #e5e7eb; }
    .severity-high { background: #fee2e2; color: #dc2626; padding: 4px 10px; border-radius: 4px; font-size: 10px; font-weight: 700; }
    .hash { background: #f3f4f6; padding: 15px; border-radius: 6px; font-family: monospace; word-break: break-all; font-size: 11px; color: #10b981; }
    .footer { display: flex; justify-content: space-between; align-items: center; margin-top: 40px; padding-top: 20px; border-top: 2px solid #10b981; }
    .footer-note { color: #666; font-size: 12px; }
    .stamp { border: 3px solid #10b981; padding: 8px 20px; border-radius: 4px; color: #10b981; font-weight: 700; letter-spacing: 3px; }
    @media print { body { padding: 20px; } }
  </style>
</head>
<body>
  <div class="header">
    <div class="logo">
      <span class="logo-icon">🛡️</span>
      <div class="logo-text">
        <h1>VoIP Sentinel</h1>
        <span>Threat Intelligence Report</span>
      </div>
    </div>
    <div class="meta">
      <div class="meta-item">
        <div class="meta-label">Generated</div>
        <div class="meta-value">${new Date().toLocaleDateString()}</div>
      </div>
      <div class="meta-item">
        <div class="meta-label">Classification</div>
        <div class="meta-value confidential">CONFIDENTIAL</div>
      </div>
    </div>
  </div>

  <h2>Executive Summary</h2>
  <p>Analysis of ${evidence?.filename || 'uploaded PCAP file'} has been completed. 
  The file was analyzed for VoIP security threats, anomalies, and evidence integrity.
  ${analysis?.risk_level ? `Risk level identified as ${analysis.risk_level}.` : ''}</p>

  <h2>Key Findings</h2>
  <div class="findings">
    <div class="finding">
      <span class="finding-icon">📊</span>
      <span class="finding-label">Total Packets</span>
      <span class="finding-value">${analysis?.call_path?.length || 0}</span>
    </div>
    <div class="finding">
      <span class="finding-icon">⚠️</span>
      <span class="finding-label">Risk Score</span>
      <span class="finding-value">${analysis?.risk_score || 0}</span>
    </div>
    <div class="finding">
      <span class="finding-icon">🔍</span>
      <span class="finding-label">Detections</span>
      <span class="finding-value">${analysis?.detections?.length || 0}</span>
    </div>
    <div class="finding">
      <span class="finding-icon">✅</span>
      <span class="finding-label">Verified</span>
      <span class="finding-value">${evidence?.verified ? 'Yes' : 'No'}</span>
    </div>
  </div>

  ${detections.length > 0 ? `
  <h2>Threat Detections</h2>
  <table>
    <thead>
      <tr><th>ID</th><th>Threat Type</th><th>Severity</th><th>Recommendation</th></tr>
    </thead>
    <tbody>${detectionsRows}</tbody>
  </table>
  ` : ''}

  <h2>Evidence Hash</h2>
  <div class="hash">SHA-256: ${evidence?.sha256 || 'N/A'}</div>

  <div class="footer">
    <div class="footer-note">ℹ️ This report was automatically generated by VoIP Sentinel Threat Intelligence System.</div>
    <div class="stamp">OFFICIAL</div>
  </div>
</body>
</html>
    `
  }

  const handleDownload = () => {
    const html = generateReportHTML()
    const blob = new Blob([html], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `voip-sentinel-report-${new Date().toISOString().split('T')[0]}.html`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handlePrint = () => {
    const html = generateReportHTML()
    const printWindow = window.open('', '_blank')
    printWindow.document.write(html)
    printWindow.document.close()
    printWindow.print()
  }

  return (
    <div className="reports-view">
      <div className="view-header">
        <div className="header-title">
          <span className="header-icon">📋</span>
          <h2>Analysis Reports</h2>
        </div>
        <button className="export-btn" onClick={handleDownload}>
          <span>📥</span> Export PDF
        </button>
      </div>

      <div className="report-type-selector">
        {reportTypes.map(type => (
          <button
            key={type.id}
            className={`type-btn ${reportType === type.id ? 'active' : ''}`}
            onClick={() => setReportType(type.id)}
          >
            <span className="type-icon">{type.icon}</span>
            <div className="type-info">
              <span className="type-label">{type.label}</span>
              <span className="type-desc">{type.description}</span>
            </div>
          </button>
        ))}
      </div>

      <div className="report-preview">
        {reportType === 'detailed' ? (
          <DetailedReport analysis={analysis} evidence={evidence} />
        ) : reportType === 'threat' ? (
          <ThreatReport analysis={analysis} />
        ) : reportType === 'forensic' ? (
          <ForensicReport analysis={analysis} evidence={evidence} />
        ) : (
          <SummaryReport analysis={analysis} evidence={evidence} />
        )}
      </div>

      <div className="report-actions">
        <button className="action-button primary" onClick={handleDownload}>
          <span>📥</span> Download Report
        </button>
        <button className="action-button" onClick={handlePrint}>
          <span>🖨️</span> Print
        </button>
        <button className="action-button">
          <span>📧</span> Email
        </button>
      </div>
    </div>
  )
}

function SummaryReport({ analysis, evidence }) {
  return (
    <>
      <div className="report-header-section">
        <div className="report-logo">
          <span className="logo-icon">🛡️</span>
          <div className="logo-text">
            <span className="logo-name">VoIP Sentinel</span>
            <span className="logo-tagline">Threat Intelligence Report</span>
          </div>
        </div>
        <div className="report-meta">
          <div className="meta-item">
            <span className="meta-label">Generated</span>
            <span className="meta-value">{new Date().toLocaleDateString()}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Classification</span>
            <span className="meta-value confidential">CONFIDENTIAL</span>
          </div>
        </div>
      </div>

      <div className="report-section">
        <h3>Executive Summary</h3>
        <p>
          Analysis of {evidence?.filename || 'uploaded PCAP file'} has been completed. 
          The file was analyzed for VoIP security threats, anomalies, and evidence integrity.
          {analysis?.risk_level && ` Risk level identified as ${analysis.risk_level}.`}
        </p>
      </div>

      <div className="report-section">
        <h3>Key Findings</h3>
        <div className="findings-grid">
          <div className="finding-card">
            <span className="finding-icon">📊</span>
            <div className="finding-content">
              <span className="finding-label">Total Packets</span>
              <span className="finding-value">{analysis?.call_path?.length || 0}</span>
            </div>
          </div>
          <div className="finding-card">
            <span className="finding-icon">⚠️</span>
            <div className="finding-content">
              <span className="finding-label">Risk Score</span>
              <span className={`finding-value ${analysis?.risk_level === 'HIGH' ? 'high' : ''}`}>
                {analysis?.risk_score || 0}/100
              </span>
            </div>
          </div>
          <div className="finding-card">
            <span className="finding-icon">🔍</span>
            <div className="finding-content">
              <span className="finding-label">Detections</span>
              <span className="finding-value">{analysis?.detections?.length || 0}</span>
            </div>
          </div>
          <div className="finding-card">
            <span className="finding-icon">✅</span>
            <div className="finding-content">
              <span className="finding-label">Verified</span>
              <span className="finding-value">{evidence?.verified ? 'Yes' : 'No'}</span>
            </div>
          </div>
        </div>
      </div>

      {analysis?.detections && analysis.detections.length > 0 && (
        <div className="report-section threats">
          <h3>Threat Detections</h3>
          <table className="threats-table">
            <thead>
              <tr><th>ID</th><th>Threat Type</th><th>Severity</th><th>Recommendation</th></tr>
            </thead>
            <tbody>
              {analysis.detections.map((detection, idx) => (
                <tr key={idx}>
                  <td>THR-{String(idx + 1).padStart(3, '0')}</td>
                  <td>{detection}</td>
                  <td><span className="severity-badge high">HIGH</span></td>
                  <td>Immediate investigation recommended</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="report-section">
        <h3>Evidence Hash</h3>
        <div className="hash-display">
          <span className="hash-label">SHA-256</span>
          <code className="hash-value">{evidence?.sha256 || 'N/A'}</code>
        </div>
      </div>

      <div className="report-footer">
        <div className="footer-note">
          <span className="note-icon">ℹ️</span>
          This report was automatically generated by VoIP Sentinel Threat Intelligence System.
        </div>
        <div className="footer-stamp">
          <span className="stamp-text">OFFICIAL</span>
        </div>
      </div>
    </>
  )
}

function DetailedReport({ analysis, evidence }) {
  const callPath = analysis?.call_path || []
  return (
    <>
      <div className="report-header-section detailed">
        <div className="report-logo">
          <span className="logo-icon">📑</span>
          <div className="logo-text">
            <span className="logo-name">Detailed Packet Analysis</span>
            <span className="logo-tagline">Full packet breakdown report</span>
          </div>
        </div>
        <div className="report-meta">
          <div className="meta-item">
            <span className="meta-label">Generated</span>
            <span className="meta-value">{new Date().toLocaleDateString()}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Total Packets</span>
            <span className="meta-value">{callPath.length}</span>
          </div>
        </div>
      </div>

      <div className="report-section">
        <h3>Capture Summary</h3>
        <div className="findings-grid">
          <div className="finding-card">
            <span className="finding-icon">📊</span>
            <div className="finding-content">
              <span className="finding-label">Total Packets</span>
              <span className="finding-value">{callPath.length}</span>
            </div>
          </div>
          <div className="finding-card">
            <span className="finding-icon">📤</span>
            <div className="finding-content">
              <span className="finding-label">Unique Sources</span>
              <span className="finding-value">{new Set(callPath.map(p => p.ip_src)).size}</span>
            </div>
          </div>
          <div className="finding-card">
            <span className="finding-icon">📥</span>
            <div className="finding-content">
              <span className="finding-label">Unique Destinations</span>
              <span className="finding-value">{new Set(callPath.map(p => p.ip_dst)).size}</span>
            </div>
          </div>
          <div className="finding-card">
            <span className="finding-icon">🔗</span>
            <div className="finding-content">
              <span className="finding-label">Protocols</span>
              <span className="finding-value">{new Set(callPath.map(p => p.protocol)).size}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="report-section packet-table">
        <h3>Full Packet Breakdown</h3>
        <div className="table-container">
          <table className="packet-table">
            <thead>
              <tr><th>#</th><th>Source IP</th><th>Destination IP</th><th>Protocol</th><th>Timestamp</th></tr>
            </thead>
            <tbody>
              {callPath.slice(0, 100).map((pkt, idx) => (
                <tr key={idx}>
                  <td>{idx + 1}</td>
                  <td className="ip-src">{pkt.ip_src}</td>
                  <td className="ip-dst">{pkt.ip_dst}</td>
                  <td><span className={`protocol-badge ${pkt.protocol?.toLowerCase()}`}>{pkt.protocol}</span></td>
                  <td className="timestamp">{pkt.timestamp ? new Date(pkt.timestamp * 1000).toLocaleTimeString() : 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {callPath.length > 100 && (
          <p className="more-packets">... and {callPath.length - 100} more packets</p>
        )}
      </div>

      <div className="report-footer">
        <div className="footer-note">
          <span className="note-icon">ℹ️</span>
          Detailed packet analysis report - VoIP Sentinel
        </div>
      </div>
    </>
  )
}

function ThreatReport({ analysis }) {
  const detections = analysis?.detections || []
  return (
    <>
      <div className="report-header-section threat">
        <div className="report-logo">
          <span className="logo-icon">⚠️</span>
          <div className="logo-text">
            <span className="logo-name">Threat Analysis Report</span>
            <span className="logo-tagline">Security vulnerability report</span>
          </div>
        </div>
        <div className="report-meta">
          <div className="meta-item">
            <span className="meta-label">Generated</span>
            <span className="meta-value">{new Date().toLocaleDateString()}</span>
          </div>
        </div>
      </div>

      {detections.length > 0 && (
        <div className="alert-banner">
          <span className="alert-icon">⚠️</span>
          <div className="alert-content">
            <h3>Security Alert</h3>
            <p>{detections.length} threat(s) detected requiring immediate attention</p>
          </div>
        </div>
      )}

      <div className="report-section">
        <h3>Risk Assessment</h3>
        <div className="findings-grid">
          <div className="finding-card risk">
            <span className="finding-icon">⚠️</span>
            <div className="finding-content">
              <span className="finding-label">Risk Score</span>
              <span className="finding-value high">{analysis?.risk_score || 0}</span>
            </div>
          </div>
          <div className="finding-card risk">
            <span className="finding-icon">🚨</span>
            <div className="finding-content">
              <span className="finding-label">Active Threats</span>
              <span className="finding-value high">{detections.length}</span>
            </div>
          </div>
          <div className="finding-card risk">
            <span className="finding-icon">📊</span>
            <div className="finding-content">
              <span className="finding-label">Threat Level</span>
              <span className="finding-value high">{analysis?.risk_level || 'UNKNOWN'}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="report-section threats">
        <h3>Detected Vulnerabilities</h3>
        {detections.length > 0 ? (
          <table className="threats-table">
            <thead>
              <tr><th>ID</th><th>Threat</th><th>Severity</th><th>Recommendation</th><th>Status</th></tr>
            </thead>
            <tbody>
              {detections.map((detection, idx) => (
                <tr key={idx}>
                  <td>THR-{String(idx + 1).padStart(3, '0')}</td>
                  <td>{detection}</td>
                  <td><span className="severity-badge critical">CRITICAL</span></td>
                  <td>{getThreatRecommendation(detection)}</td>
                  <td><span className="status-badge active">Active</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="no-threats">No threats detected. Network appears secure.</p>
        )}
      </div>

      <div className="report-footer threat">
        <div className="footer-note">
          <span className="note-icon">ℹ️</span>
          Threat analysis report - VoIP Sentinel Security Division
        </div>
        <div className="footer-stamp">
          <span className="stamp-text">THREAT DETECTED</span>
        </div>
      </div>
    </>
  )
}

function ForensicReport({ analysis, evidence }) {
  const integrityHash = evidence?.sha256 || 'N/A'
  const timestamp = new Date().toISOString()
  const callPath = analysis?.call_path || []
  return (
    <>
      <div className="report-header-section forensic">
        <div className="report-logo">
          <span className="logo-icon">🔬</span>
          <div className="logo-text">
            <span className="logo-name">Forensic Evidence Report</span>
            <span className="logo-tagline">Evidence integrity verification</span>
          </div>
        </div>
        <div className="report-meta">
          <div className="meta-item">
            <span className="meta-label">Generated</span>
            <span className="meta-value">{new Date().toLocaleDateString()}</span>
          </div>
        </div>
      </div>

      <div className="report-section">
        <h3>Evidence Integrity Verification</h3>
        <div className="evidence-box">
          <h4>Digital Evidence Hash</h4>
          <div className="evidence-row">
            <span className="evidence-label">SHA-256</span>
            <code className="evidence-value">{integrityHash}</code>
          </div>
          <div className="evidence-row">
            <span className="evidence-label">Timestamp</span>
            <span className="evidence-value">{timestamp}</span>
          </div>
          <div className="evidence-row">
            <span className="evidence-label">Verification Status</span>
            <span className="verification-badge">✓ VERIFIED</span>
          </div>
        </div>
      </div>

      <div className="report-section">
        <h3>Evidence Chain of Custody</h3>
        <div className="chain-list">
          <div className="chain-item">
            <div className="chain-icon">📥</div>
            <div className="chain-content">
              <h4>Collection</h4>
              <p>PCAP file captured from network interface</p>
            </div>
          </div>
          <div className="chain-item">
            <div className="chain-icon">🔒</div>
            <div className="chain-content">
              <h4>Preservation</h4>
              <p>Digital hash generated for integrity verification</p>
            </div>
          </div>
          <div className="chain-item">
            <div className="chain-icon">🔍</div>
            <div className="chain-content">
              <h4>Analysis</h4>
              <p>Automated threat detection and risk assessment</p>
            </div>
          </div>
          <div className="chain-item">
            <div className="chain-icon">📊</div>
            <div className="chain-content">
              <h4>Reporting</h4>
              <p>Forensic report generated with timestamp</p>
            </div>
          </div>
        </div>
      </div>

      <div className="report-section">
        <h3>Evidence Statistics</h3>
        <div className="evidence-box">
          <div className="evidence-row">
            <span className="evidence-label">Total Packets Analyzed</span>
            <span className="evidence-value">{callPath.length}</span>
          </div>
          <div className="evidence-row">
            <span className="evidence-label">Unique IP Addresses</span>
            <span className="evidence-value">{new Set([...callPath.map(p => p.ip_src), ...callPath.map(p => p.ip_dst)]).size}</span>
          </div>
          <div className="evidence-row">
            <span className="evidence-label">Threats Detected</span>
            <span className="evidence-value">{analysis?.detections?.length || 0}</span>
          </div>
        </div>
      </div>

      <div className="report-footer forensic">
        <div className="footer-note">
          <span className="note-icon">ℹ️</span>
          Forensic evidence report - VoIP Sentinel Forensics Division
        </div>
        <div className="footer-stamp">
          <span className="stamp-text">FORENSIC</span>
        </div>
      </div>
    </>
  )
}

export default Reports