import React, { useEffect, useState, useRef } from 'react'
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet'
import { getCrimes, getHotspots } from '../services/api'

const CRIME_COLORS = {
  theft: '#4cc9f0',
  robbery: '#ffd166',
  sexual_harassment: '#ff6b6b',
  assault_murders: '#e63946',
  rape: '#7b5ea7',
  gangrape: '#c77dff',
  murder: '#ff0a54',
}

function HeatLayer({ points }) {
  const map = useMap()
  const heatRef = useRef(null)

  useEffect(() => {
    if (!points.length) return
    import('leaflet').then(L => {
      // Simple circle-based density rendering since leaflet.heat may not load in dev
    })
  }, [points, map])

  return null
}

export default function MapView() {
  const [crimes, setCrimes] = useState([])
  const [hotspots, setHotspots] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [view, setView] = useState('crimes') // 'crimes' | 'hotspots'

  useEffect(() => {
    Promise.all([getCrimes({ limit: 500 }), getHotspots()]).then(([c, h]) => {
      setCrimes(c.data.crimes || [])
      setHotspots(h.data.hotspots || [])
    }).finally(() => setLoading(false))
  }, [])

  const filtered = filter === 'all' ? crimes : crimes.filter(c => c.crime_type === filter)
  const crimeTypes = ['all', ...new Set(crimes.map(c => c.crime_type))]

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--border)', display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', background: 'var(--bg2)' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18, marginRight: 8 }}>Crime Map</h2>
        <div style={{ display: 'flex', gap: 6 }}>
          <button className={`btn ${view === 'crimes' ? 'btn-primary' : 'btn-secondary'}`} style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => setView('crimes')}>Crime Points</button>
          <button className={`btn ${view === 'hotspots' ? 'btn-primary' : 'btn-secondary'}`} style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => setView('hotspots')}>Hotspots</button>
        </div>
        {view === 'crimes' && (
          <select value={filter} onChange={e => setFilter(e.target.value)} style={{ width: 160, padding: '6px 10px' }}>
            {crimeTypes.map(t => <option key={t} value={t}>{t === 'all' ? 'All Types' : t.replace('_', ' ')}</option>)}
          </select>
        )}
        <span style={{ color: 'var(--text2)', fontSize: 12, marginLeft: 'auto' }}>
          {view === 'crimes' ? `${filtered.length} incidents` : `${hotspots.length} hotspots`}
        </span>
      </div>

      {loading ? (
        <div className="loading"><div className="spinner" /> Loading map data...</div>
      ) : (
        <div style={{ flex: 1 }}>
          <MapContainer center={[28.65, 77.20]} zoom={11} style={{ height: '100%', width: '100%' }}>
            <TileLayer
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              attribution='© OpenStreetMap © CARTO'
            />
            {view === 'crimes' && filtered.map((crime, i) => (
              <CircleMarker
                key={i}
                center={[crime.latitude, crime.longitude]}
                radius={5}
                fillColor={CRIME_COLORS[crime.crime_type] || '#adb5bd'}
                color="transparent"
                fillOpacity={0.7}
              >
                <Popup>
                  <div style={{ fontFamily: 'var(--font-body)', minWidth: 180 }}>
                    <strong style={{ fontSize: 13 }}>{crime.district}</strong>
                    <hr style={{ margin: '6px 0', borderColor: '#eee' }} />
                    <p><b>Type:</b> {crime.crime_type?.replace('_', ' ')}</p>
                    <p><b>Date:</b> {crime.date}</p>
                    <p><b>Time:</b> {crime.time}</p>
                    <p><b>Severity:</b> {crime.severity}/5</p>
                  </div>
                </Popup>
              </CircleMarker>
            ))}
            {view === 'hotspots' && hotspots.map((h, i) => (
              <CircleMarker
                key={i}
                center={[h.avg_lat, h.avg_lon]}
                radius={Math.min(8 + h.total_crimes / 60, 35)}
                fillColor={h.risk_level === 'HIGH' ? '#e63946' : h.risk_level === 'MEDIUM' ? '#ffd166' : '#06d6a0'}
                color="transparent"
                fillOpacity={0.55}
              >
                <Popup>
                  <div style={{ fontFamily: 'var(--font-body)', minWidth: 180 }}>
                    <strong style={{ fontSize: 13 }}>{h.district}</strong>
                    <hr style={{ margin: '6px 0', borderColor: '#eee' }} />
                    <p><b>Total Crimes:</b> {h.total_crimes}</p>
                    <p><b>Risk Score:</b> {h.risk_score}</p>
                    <p><b>Risk Level:</b> <span style={{ color: h.risk_level === 'HIGH' ? '#e63946' : h.risk_level === 'MEDIUM' ? '#e67e22' : '#27ae60' }}>{h.risk_level}</span></p>
                  </div>
                </Popup>
              </CircleMarker>
            ))}
          </MapContainer>
        </div>
      )}

      <div style={{ padding: '10px 20px', background: 'var(--bg2)', borderTop: '1px solid var(--border)', display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        {view === 'crimes' ? Object.entries(CRIME_COLORS).map(([type, color]) => (
          <div key={type} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--text2)' }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: color }} />
            {type.replace('_', ' ')}
          </div>
        )) : (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--text2)' }}><div style={{ width: 10, height: 10, borderRadius: '50%', background: '#e63946' }} /> HIGH risk</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--text2)' }}><div style={{ width: 10, height: 10, borderRadius: '50%', background: '#ffd166' }} /> MEDIUM risk</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--text2)' }}><div style={{ width: 10, height: 10, borderRadius: '50%', background: '#06d6a0' }} /> LOW risk</div>
            <span style={{ color: 'var(--text2)', fontSize: 11, marginLeft: 8 }}>Circle size = crime density</span>
          </>
        )}
      </div>
    </div>
  )
}
