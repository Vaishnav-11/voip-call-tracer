import { useState, useEffect, useRef } from 'react'
import * as d3 from 'd3'
import './WorldMap.css'

const IP_GEOLOCATION = {
  '192.168': { lat: 40.7128, lng: -74.0060, city: 'New York', country: 'US', countryCode: 'US', isp: 'Verizon Business', asn: 'AS701' },
  '10.0': { lat: 51.5074, lng: -0.1278, city: 'London', country: 'GB', countryCode: 'GB', isp: 'British Telecom', asn: 'AS2856' },
  '172.16': { lat: 35.6762, lng: 139.6503, city: 'Tokyo', country: 'JP', countryCode: 'JP', isp: 'NTT Communications', asn: 'AS4713' },
  '8.8': { lat: 37.7749, lng: -122.4194, city: 'San Francisco', country: 'US', countryCode: 'US', isp: 'Google LLC', asn: 'AS15169' },
  '1.1': { lat: -33.8688, lng: 151.2093, city: 'Sydney', country: 'AU', countryCode: 'AU', isp: 'Telstra Corporation', asn: 'AS1221' },
  '208.67': { lat: 48.8566, lng: 2.3522, city: 'Paris', country: 'FR', countryCode: 'FR', isp: 'Orange S.A.', asn: 'AS3215' },
  '185.199': { lat: 52.5200, lng: 13.4050, city: 'Berlin', country: 'DE', countryCode: 'DE', isp: 'Hetzner Online', asn: 'AS24940' },
  '203.0.113': { lat: 1.3521, lng: 103.8198, city: 'Singapore', country: 'SG', countryCode: 'SG', isp: 'Singtel', asn: 'AS7472' },
  '64.233': { lat: 34.0522, lng: -118.2437, city: 'Los Angeles', country: 'US', countryCode: 'US', isp: 'Google LLC', asn: 'AS15169' },
  '216.58': { lat: 37.4220, lng: -122.0841, city: 'Mountain View', country: 'US', countryCode: 'US', isp: 'Google LLC', asn: 'AS15169' },
  '157.240': { lat: 37.3861, lng: -122.0839, city: 'Menlo Park', country: 'US', countryCode: 'US', isp: 'Meta Platforms', asn: 'AS32934' },
  '104.244': { lat: 40.7484, lng: -73.9857, city: 'New York', country: 'US', countryCode: 'US', isp: 'Twitter Inc.', asn: 'AS13414' },
  '31.13': { lat: 25.0480, lng: 77.5372, city: 'Dubai', country: 'AE', countryCode: 'AE', isp: 'Du Telecom', asn: 'AS15802' },
  '91.189': { lat: 53.3498, lng: -6.2603, city: 'Dublin', country: 'IE', countryCode: 'IE', isp: 'Eircom', asn: 'AS5468' },
  '104.156': { lat: 45.5231, lng: -122.6765, city: 'Portland', country: 'US', countryCode: 'US', isp: 'Leaseweb USA', asn: 'AS394380' },
}

const generateTraceRoute = (fromIp, toIp) => {
  const fromKey = Object.keys(IP_GEOLOCATION).find(k => fromIp?.startsWith(k))
  const toKey = Object.keys(IP_GEOLOCATION).find(k => toIp?.startsWith(k))
  
  const from = fromKey ? IP_GEOLOCATION[fromKey] : { lat: 40.7128, lng: -74.0060, city: 'Source', country: 'US', countryCode: 'US', isp: 'Unknown', asn: 'AS0' }
  const to = toKey ? IP_GEOLOCATION[toKey] : { lat: 51.5074, lng: -0.1278, city: 'Destination', country: 'GB', countryCode: 'GB', isp: 'Unknown', asn: 'AS0' }
  
  const hops = []
  const steps = 5
  
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const lat = from.lat + (to.lat - from.lat) * t + (Math.random() - 0.5) * 10
    const lng = from.lng + (to.lng - from.lng) * t + (Math.random() - 0.5) * 10
    
    const cities = ['New York', 'London', 'Frankfurt', 'Amsterdam', 'Paris', 'Tokyo', 'Singapore', 'Sydney']
    const isps = ['Verizon', 'BT Group', 'DTAG', 'KPN', 'Orange', 'NTT', 'Singtel', 'Telstra']
    
    hops.push({
      hop: i,
      lat,
      lng,
      city: i === 0 ? from.city : i === steps ? to.city : cities[Math.floor(Math.random() * cities.length)],
      country: i === 0 ? from.countryCode : i === steps ? to.countryCode : 'XX',
      ip: `192.168.${i}.${Math.floor(Math.random() * 255)}`,
      rtt: Math.floor(10 + Math.random() * 90),
      isp: i === 0 ? from.isp : i === steps ? to.isp : isps[Math.floor(Math.random() * isps.length)]
    })
  }
  
  return hops
}

function WorldMap({ callPath = [] }) {
  const svgRef = useRef(null)
  const containerRef = useRef(null)
  const [geoLocations, setGeoLocations] = useState([])
  const [selectedLocation, setSelectedLocation] = useState(null)
  const [traceRoutes, setTraceRoutes] = useState([])
  const [particles, setParticles] = useState([])
  const [viewMode, setViewMode] = useState('globe')

  useEffect(() => {
    const locations = callPath.map((call, idx) => {
      let geo = null
      
      for (const prefix of Object.keys(IP_GEOLOCATION)) {
        if (call.ip_src?.startsWith(prefix) || call.ip_src?.includes(prefix.split('.').slice(0, -1).join('.'))) {
          geo = IP_GEOLOCATION[prefix]
          break
        }
      }
      
      if (!geo) {
        const randomKey = Object.keys(IP_GEOLOCATION)[Math.floor(Math.random() * Object.keys(IP_GEOLOCATION).length)]
        geo = IP_GEOLOCATION[randomKey]
      }
      
      return {
        ...call,
        index: idx,
        geo: geo || { 
          lat: 20 + Math.random() * 40, 
          lng: -120 + Math.random() * 240, 
          city: 'Unknown', 
          country: 'XX',
          countryCode: 'XX',
          isp: 'Unknown',
          asn: 'AS0'
        }
      }
    })
    setGeoLocations(locations)
    
    const traces = []
    for (let i = 0; i < locations.length - 1; i++) {
      traces.push({
        id: i,
        from: locations[i],
        to: locations[i + 1],
        hops: generateTraceRoute(locations[i].ip_src, locations[i + 1].ip_dst)
      })
    }
    setTraceRoutes(traces)
  }, [callPath])

  useEffect(() => {
    const interval = setInterval(() => {
      setParticles(prev => {
        const newParticles = [...prev]
        if (newParticles.length < 50) {
          newParticles.push({
            id: Date.now(),
            x: Math.random() * 800,
            y: Math.random() * 400,
            vx: (Math.random() - 0.5) * 2,
            vy: (Math.random() - 0.5) * 2,
            life: 1,
            size: Math.random() * 3 + 1
          })
        }
        return newParticles.filter(p => {
          p.x += p.vx
          p.y += p.vy
          p.life -= 0.02
          return p.life > 0
        })
      })
    }, 50)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (!svgRef.current || geoLocations.length === 0) return

    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const width = 800
    const height = 450
    const projection = d3.geoOrthographic()
      .scale(180)
      .translate([width / 2, height / 2])
      .clipAngle(90)

    const path = d3.geoPath().projection(projection)

    const defs = svg.append('defs')
    
    const glowFilter = defs.append('filter')
      .attr('id', 'glow')
      .attr('x', '-50%')
      .attr('y', '-50%')
      .attr('width', '200%')
      .attr('height', '200%')
    
    glowFilter.append('feGaussianBlur')
      .attr('stdDeviation', '3')
      .attr('result', 'coloredBlur')
    
    const feMerge = glowFilter.append('feMerge')
    feMerge.append('feMergeNode').attr('in', 'coloredBlur')
    feMerge.append('feMergeNode').attr('in', 'SourceGraphic')

    const bgGradient = defs.append('radialGradient')
      .attr('id', 'bgGradient')
      .attr('cx', '50%')
      .attr('cy', '50%')
      .attr('r', '50%')
    
    bgGradient.append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#0f172a')
    
    bgGradient.append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#020617')

    const mainGroup = svg.append('g').attr('class', 'main-group')

    mainGroup.append('rect')
      .attr('width', width)
      .attr('height', height)
      .attr('fill', 'url(#bgGradient)')

    const starsGroup = mainGroup.append('g').attr('class', 'stars')
    
    for (let i = 0; i < 200; i++) {
      starsGroup.append('circle')
        .attr('cx', Math.random() * width)
        .attr('cy', Math.random() * height)
        .attr('r', Math.random() * 1.5)
        .attr('fill', Math.random() > 0.5 ? '#10b981' : '#3b82f6')
        .attr('opacity', Math.random() * 0.5 + 0.2)
        .attr('class', 'star')
        .style('animation-delay', `${Math.random() * 3}s`)
    }

    mainGroup.append('path')
      .datum({ type: 'Sphere' })
      .attr('class', 'globe-outline')
      .attr('d', path)
      .attr('fill', 'url(#bgGradient)')
      .attr('stroke', 'rgba(16, 185, 129, 0.3)')
      .attr('stroke-width', 2)

    const graticule = d3.geoGraticule10()
    mainGroup.append('path')
      .datum(graticule)
      .attr('class', 'graticule')
      .attr('d', path)
      .attr('fill', 'none')
      .attr('stroke', 'rgba(16, 185, 129, 0.1)')
      .attr('stroke-width', 0.5)

    const latLines = [0, 30, 60, -30, -60]
    latLines.forEach(lat => {
      mainGroup.append('path')
        .datum({ type: 'LineString', coordinates: [[-180, lat], [180, lat]] })
        .attr('class', 'lat-line')
        .attr('d', path)
        .attr('fill', 'none')
        .attr('stroke', 'rgba(16, 185, 129, 0.15)')
        .attr('stroke-width', 0.5)
        .attr('stroke-dasharray', '4,4')
    })

    geoLocations.forEach((loc, idx) => {
      const [x, y] = projection([loc.geo.lng, loc.geo.lat])
      if (x === undefined || y === undefined) return

      const markerGroup = mainGroup.append('g')
        .attr('class', 'location-marker')
        .attr('transform', `translate(${x}, ${y})`)
        .style('cursor', 'pointer')
        .on('click', () => setSelectedLocation(loc))

      markerGroup.append('circle')
        .attr('class', 'marker-glow')
        .attr('r', 15)
        .attr('fill', 'rgba(16, 185, 129, 0.2)')
        .attr('filter', 'url(#glow)')

      markerGroup.append('circle')
        .attr('class', 'marker-pulse-outer')
        .attr('r', 10)
        .attr('fill', 'none')
        .attr('stroke', 'rgba(16, 185, 129, 0.5)')
        .attr('stroke-width', 1)
        .style('animation', 'pulseOuter 2s ease-out infinite')

      markerGroup.append('circle')
        .attr('class', 'marker-core')
        .attr('r', 5)
        .attr('fill', '#10b981')
        .attr('filter', 'url(#glow)')

      markerGroup.append('circle')
        .attr('class', 'marker-ring')
        .attr('r', 18)
        .attr('fill', 'none')
        .attr('stroke', '#10b981')
        .attr('stroke-width', 1)
        .attr('stroke-dasharray', '2,6')
        .style('animation', 'ringRotate 8s linear infinite')

      const labelGroup = markerGroup.append('g')
        .attr('class', 'marker-label')
        .attr('transform', 'translate(20, -10)')
        .style('opacity', 0)

      labelGroup.append('rect')
        .attr('x', 0)
        .attr('y', -12)
        .attr('width', 80)
        .attr('height', 20)
        .attr('fill', 'rgba(15, 23, 42, 0.9)')
        .attr('rx', 4)
        .attr('stroke', 'rgba(16, 185, 129, 0.5)')

      labelGroup.append('text')
        .attr('x', 40)
        .attr('y', 2)
        .attr('text-anchor', 'middle')
        .attr('fill', '#f9fafb')
        .attr('font-size', '10px')
        .text(loc.geo.city)

      markerGroup.on('mouseenter', function() {
        d3.select(this).select('.marker-label').transition().duration(300).style('opacity', 1)
      })

      markerGroup.on('mouseleave', function() {
        d3.select(this).select('.marker-label').transition().duration(300).style('opacity', 0)
      })
    })

    traceRoutes.forEach((trace, idx) => {
      const sourcePos = projection([trace.from.geo.lng, trace.from.geo.lat])
      const targetPos = projection([trace.to.geo.lng, trace.to.geo.lat])

      if (!sourcePos || !targetPos) return

      const midLat = (trace.from.geo.lat + trace.to.geo.lat) / 2 + 15
      const midLng = (trace.from.geo.lng + trace.to.geo.lng) / 2

      const arcPath = d3.path()
      arcPath.moveTo(sourcePos[0], sourcePos[1])
      arcPath.quadraticCurveTo(
        (sourcePos[0] + targetPos[0]) / 2,
        Math.min(sourcePos[1], targetPos[1]) - 60,
        targetPos[0], targetPos[1]
      )

      mainGroup.append('path')
        .attr('d', arcPath.toString())
        .attr('class', 'trace-line')
        .attr('fill', 'none')
        .attr('stroke', 'url(#traceGradient)')
        .attr('stroke-width', 2)
        .attr('stroke-dasharray', '8,4')
        .attr('stroke-linecap', 'round')
        .style('animation', 'dashFlow 1s linear infinite')

      const gradient = defs.append('linearGradient')
        .attr('id', `traceGradient-${idx}`)
        .attr('gradientUnits', 'userSpaceOnUse')
        .attr('x1', sourcePos[0])
        .attr('y1', sourcePos[1])
        .attr('x2', targetPos[0])
        .attr('y2', targetPos[1])

      gradient.append('stop')
        .attr('offset', '0%')
        .attr('stop-color', '#10b981')

      gradient.append('stop')
        .attr('offset', '50%')
        .attr('stop-color', '#f59e0b')

      gradient.append('stop')
        .attr('offset', '100%')
        .attr('stop-color', '#ef4444')

      d3.select(mainGroup.selectAll('.trace-line').nodes()[idx])
        .attr('stroke', `url(#traceGradient-${idx})`)

      const packet = mainGroup.append('circle')
        .attr('class', 'data-packet')
        .attr('r', 4)
        .attr('fill', '#10b981')
        .attr('filter', 'url(#glow)')

      const animatePacket = () => {
        packet
          .attr('transform', `translate(${sourcePos[0]}, ${sourcePos[1]})`)
          .style('opacity', 1)
          .transition()
          .duration(2000)
          .ease(d3.easeLinear)
          .attrTween('transform', function() {
            return function(t) {
              const x = sourcePos[0] + (targetPos[0] - sourcePos[0]) * t
              const y = sourcePos[1] + (targetPos[1] - sourcePos[1]) * t - Math.sin(t * Math.PI) * 40
              return `translate(${x}, ${y})`
            }
          })
          .on('end', animatePacket)
      }
      setTimeout(animatePacket, idx * 500)
    })

    const drag = d3.drag()
      .on('drag', (event) => {
        const rotate = projection.rotate()
        const k = 0.5
        projection.rotate([rotate[0] + event.dx * k, rotate[1] - event.dy * k])
        
        mainGroup.selectAll('path').attr('d', path)
        mainGroup.selectAll('.location-marker').attr('transform', function() {
          const d = d3.select(this).datum()
          if (!d?.geo) return
          const pos = projection([d.geo.lng, d.geo.lat])
          return pos ? `translate(${pos[0]}, ${pos[1]})` : null
        })
      })

    svg.call(drag)

    let autoRotate = true
    const rotateInterval = setInterval(() => {
      if (!autoRotate) return
      const rotate = projection.rotate()
      projection.rotate([rotate[0] + 0.15, rotate[1]])
      mainGroup.selectAll('path').attr('d', path)
      mainGroup.selectAll('.location-marker').attr('transform', function() {
        const d = d3.select(this).datum()
        if (!d?.geo) return
        const pos = projection([d.geo.lng, d.geo.lat])
        return pos ? `translate(${pos[0]}, ${pos[1]})` : null
      })
    }, 50)

    svg.on('mouseenter', () => autoRotate = false)
    svg.on('mouseleave', () => autoRotate = true)

    const style = document.createElement('style')
    style.textContent = `
      @keyframes pulseOuter {
        0% { transform: scale(1); opacity: 0.5; }
        100% { transform: scale(2); opacity: 0; }
      }
      @keyframes ringRotate {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }
      @keyframes dashFlow {
        to { stroke-dashoffset: -12; }
      }
      @keyframes twinkle {
        0%, 100% { opacity: 0.3; }
        50% { opacity: 1; }
      }
      .star { animation: twinkle 2s ease-in-out infinite; }
    `
    document.head.appendChild(style)

    return () => {
      clearInterval(rotateInterval)
      document.head.removeChild(style)
    }
  }, [geoLocations, traceRoutes])

  const getCountryFlag = (code) => {
    const flags = { 'US': '🇺🇸', 'GB': '🇬🇧', 'JP': '🇯🇵', 'AU': '🇦🇺', 'FR': '🇫🇷', 'DE': '🇩🇪', 'SG': '🇸🇬', 'IE': '🇮🇪', 'AE': '🇦🇪' }
    return flags[code] || '🌍'
  }

  return (
    <div className="world-map-container" ref={containerRef}>
      <div className="cyber-grid-overlay"></div>
      
      <div className="map-header">
        <div className="map-title-section">
          <div className="title-icon">
            <span className="pulse-ring"></span>
            🌍
          </div>
          <div className="title-text">
            <h3>Global Threat Intelligence</h3>
            <span className="subtitle">IP Geolocation & Trace Routing</span>
          </div>
        </div>
        
        <div className="map-controls">
          <button 
            className={`control-btn ${viewMode === 'globe' ? 'active' : ''}`}
            onClick={() => setViewMode('globe')}
          >
            <span>🌐</span> Globe
          </button>
          <button 
            className={`control-btn ${viewMode === 'trace' ? 'active' : ''}`}
            onClick={() => setViewMode('trace')}
          >
            <span>📡</span> Trace
          </button>
          <button className="control-btn">
            <span>🎯</span> Live
          </button>
        </div>
      </div>

      <div className="map-visualization">
        <svg ref={svgRef} viewBox="0 0 800 450" className="globe-svg"></svg>
        
        <div className="particles-container">
          {particles.map(p => (
            <div 
              key={p.id}
              className="particle"
              style={{
                left: `${(p.x / 800) * 100}%`,
                top: `${(p.y / 450) * 100}%`,
                opacity: p.life,
                width: p.size,
                height: p.size
              }}
            />
          ))}
        </div>

        <div className="corner-decorations">
          <div className="corner corner-tl"></div>
          <div className="corner corner-tr"></div>
          <div className="corner corner-bl"></div>
          <div className="corner corner-br"></div>
        </div>

        <div className="radar-sweep"></div>
      </div>

      <div className="location-details">
        {selectedLocation ? (
          <div className="detail-panel slide-in">
            <div className="detail-header">
              <span className="flag">{getCountryFlag(selectedLocation.geo.countryCode)}</span>
              <div className="detail-title">
                <h4>{selectedLocation.geo.city}</h4>
                <span className="country">{selectedLocation.geo.country}</span>
              </div>
              <button className="close-btn" onClick={() => setSelectedLocation(null)}>✕</button>
            </div>
            <div className="detail-grid">
              <div className="detail-item">
                <span className="label">IP Address</span>
                <span className="value">{selectedLocation.ip_src}</span>
              </div>
              <div className="detail-item">
                <span className="label">Port</span>
                <span className="value">{selectedLocation.port_src}</span>
              </div>
              <div className="detail-item">
                <span className="label">ISP</span>
                <span className="value">{selectedLocation.geo.isp}</span>
              </div>
              <div className="detail-item">
                <span className="label">ASN</span>
                <span className="value">{selectedLocation.geo.asn}</span>
              </div>
              <div className="detail-item">
                <span className="label">Coordinates</span>
                <span className="value">{selectedLocation.geo.lat.toFixed(4)}°, {selectedLocation.geo.lng.toFixed(4)}°</span>
              </div>
              <div className="detail-item">
                <span className="label">Protocol</span>
                <span className="value protocol">{selectedLocation.protocol}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="geo-stats-grid">
            {geoLocations.slice(0, 4).map((loc, idx) => (
              <div 
                key={idx} 
                className="geo-stat-card"
                style={{ animationDelay: `${idx * 0.1}s` }}
                onClick={() => setSelectedLocation(loc)}
              >
                <div className="stat-header">
                  <span className="flag">{getCountryFlag(loc.geo.countryCode)}</span>
                  <div className="location-info">
                    <span className="city">{loc.geo.city}</span>
                    <span className="isp">{loc.geo.isp}</span>
                  </div>
                </div>
                <div className="stat-body">
                  <div className="ip-display">
                    <span className="label">IP:</span>
                    <span className="ip">{loc.ip_src}</span>
                  </div>
                  <div className="coords">
                    {loc.geo.lat.toFixed(2)}°N, {loc.geo.lng.toFixed(2)}°
                  </div>
                </div>
                <div className="stat-footer">
                  <span className="asn">{loc.geo.asn}</span>
                  <div className="signal-bars">
                    <span className="bar active"></span>
                    <span className="bar active"></span>
                    <span className="bar active"></span>
                    <span className="bar"></span>
                    <span className="bar"></span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="trace-panel">
        <div className="trace-header">
          <span>📡</span>
          <h4>Route Trace Analysis</h4>
          <span className="badge">{traceRoutes.length} Routes</span>
        </div>
        <div className="trace-list">
          {traceRoutes.slice(0, 3).map((trace, idx) => (
            <div key={idx} className="trace-item" style={{ animationDelay: `${idx * 0.15}s` }}>
              <div className="trace-path">
                <span className="endpoint from">{trace.from.geo.city}</span>
                <div className="path-line">
                  <div className="path-segments">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="segment" style={{ animationDelay: `${i * 0.2 + idx * 0.3}s` }}></div>
                    ))}
                  </div>
                  <span className="hop-count">{trace.hops.length} hops</span>
                </div>
                <span className="endpoint to">{trace.to.geo.city}</span>
              </div>
              <div className="trace-details">
                <span className="total-rtt">{trace.hops.reduce((a, h) => a + h.rtt, 0)}ms</span>
                <span className="protocol">{trace.from.protocol}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="activity-feed">
        <div className="feed-header">
          <span className="live-dot"></span>
          <span>Live Threat Feed</span>
        </div>
        <div className="feed-content">
          {[...Array(5)].map((_, idx) => (
            <div key={idx} className="feed-row" style={{ animationDelay: `${idx * 0.1}s` }}>
              <span className="time">{new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
              <span className="event">
                <span className="type">PKT</span>
                {geoLocations[idx % geoLocations.length]?.geo.city || 'Unknown'}
              </span>
              <span className="status success">✓</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default WorldMap