import { useState } from 'react'
import Navigation from './components/Navigation'
import Upload from './components/Upload'
import Dashboard from './components/Dashboard'
import Analysis from './components/Analysis'
import Reports from './components/Reports'
import GeoTracking from './components/GeoTracking'
import LiveCapture from './components/LiveCapture'
import './App.css'

function App() {
  const [evidence, setEvidence] = useState(null)
  const [activeView, setActiveView] = useState('dashboard')
  const [showLiveCapture, setShowLiveCapture] = useState(false)

  const handleNewAnalysis = () => {
    setEvidence(null)
    setActiveView('dashboard')
    setShowLiveCapture(false)
  }

  const handleCaptureComplete = (data) => {
    setEvidence({ analysis: data, case_id: data.case_id })
    setActiveView('dashboard')
    setShowLiveCapture(false)
  }

  const renderView = () => {
    if (showLiveCapture) {
      return <LiveCapture onCaptureComplete={handleCaptureComplete} />
    }

    if (!evidence) {
      return (
        <div className="capture-wrapper">
          <Upload onUpload={setEvidence} />
        </div>
      )
    }

    switch (activeView) {
      case 'dashboard':
        return <Dashboard evidence={evidence} />
      case 'analysis':
        return <Analysis evidence={evidence} />
      case 'reports':
        return <Reports evidence={evidence} />
      case 'geolocation':
        return <GeoTracking evidence={evidence} />
      default:
        return <Dashboard evidence={evidence} />
    }
  }

  return (
    <div className="App">
      <Navigation 
        activeView={activeView} 
        onViewChange={setActiveView}
        evidence={evidence}
        onNewAnalysis={handleNewAnalysis}
        onLiveCapture={() => setShowLiveCapture(!showLiveCapture)}
        showLiveCapture={showLiveCapture}
      />
      <main className="main-content">
        {renderView()}
      </main>
    </div>
  )
}

export default App