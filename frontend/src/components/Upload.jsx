import { useState, useRef } from 'react'
import axios from 'axios'

function Upload({ onUpload }) {
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const [progress, setProgress] = useState(0)
  const inputRef = useRef(null)

  const handleUpload = async () => {
    if (!file) return
    setUploading(true)
    setProgress(0)
    
    const formData = new FormData()
    formData.append('file', file)
    
    try {
      const uploadResponse = await axios.post('/api/evidence/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total)
          setProgress(percent)
        }
      })
      
      setProgress(50)
      
      const analyzeResponse = await axios.post('/api/analysis/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      
      setProgress(100)
      
      setTimeout(() => {
        onUpload({ ...uploadResponse.data, analysis: analyzeResponse.data })
      }, 500)
    } catch (error) {
      console.error('Error:', error)
      setUploading(false)
    }
  }

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0])
    }
  }

  return (
    <div className="upload-container">
      <div className="upload-header">
        <h2>Upload PCAP File</h2>
        <p className="upload-subtitle">Drag and drop or browse to analyze your VoIP traffic</p>
      </div>

      <div 
        className={`drop-zone ${dragActive ? 'active' : ''} ${file ? 'has-file' : ''}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
      >
        <input 
          ref={inputRef}
          type="file" 
          onChange={(e) => setFile(e.target.files[0])} 
          accept=".pcap,.pcapng,.cap"
          style={{ display: 'none' }}
        />
        
        {!file && (
          <div className="drop-content">
            <div className="drop-icon">📁</div>
            <p className="drop-text">Drop your PCAP file here</p>
            <p className="drop-hint">or click to browse</p>
          </div>
        )}
        
        {file && (
          <div className="file-preview">
            <div className="file-icon">📄</div>
            <div className="file-info">
              <span className="file-name">{file.name}</span>
              <span className="file-size">{(file.size / 1024).toFixed(2)} KB</span>
            </div>
            <button 
              className="remove-file" 
              onClick={(e) => {
                e.stopPropagation()
                setFile(null)
              }}
            >
              ✕
            </button>
          </div>
        )}
      </div>

      {uploading && (
        <div className="progress-container">
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }}></div>
          </div>
          <div className="progress-text">
            {progress < 50 ? 'Uploading...' : 'Analyzing...'} {progress}%
          </div>
        </div>
      )}

      <button 
        className={`upload-button ${uploading ? 'uploading' : ''}`} 
        onClick={handleUpload} 
        disabled={!file || uploading}
      >
        {uploading ? (
          <>
            <span className="btn-spinner"></span>
            Processing...
          </>
        ) : (
          <>
            <span className="btn-icon">🚀</span>
            Upload and Analyze
          </>
        )}
      </button>

      <div className="supported-formats">
        <span>Supported: .pcap, .pcapng, .cap</span>
      </div>
    </div>
  )
}

export default Upload