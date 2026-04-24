import React, { useState } from 'react'
import { MapContainer, TileLayer, CircleMarker, Popup, useMapEvents, Circle } from 'react-leaflet'
import { checkAlert } from '../services/api'

const RISK_CONFIG = {
  HIGH: { color: '#e63946', bg: 'rgba(230,57,70,0.08)', icon: '🚨', label: 'HIGH RISK' },
  MEDIUM: { color: '#ffd166', bg: 'rgba(255,209,102,0.08)', icon: '⚠️', label: 'MEDIUM RISK' },
  LOW: { color: '#06d6a0', bg: 'rgba(6,214,160,0.08)', icon: '✅', label: 'AREA SAFE' },
}

function LocationPicker({ onPick }) {
  useMapEvents({ click(e) { onPick(e.latlng) } })
  return null
}

export default function AlertChecker() {
  const [form, setForm] = useState({ latitude: '28.65', longitude: '77.20', radius_km: '1.0' })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [pickedLocation, setPickedLocation] = useState(null)

  const handleCheck = async () => {
    setLoading(true)
    try {
      const r = await checkAlert({
        latitude: parseFloat(form.latitude),
        longitude: parseFloat(form.longitude),
        radius_km: parseFloat(form.radius_km),
      })
      setResult(r.data)
    } catch (e) {
      setResult({ error: 'Failed to check alert. Is the backend running?' })
    } finally {
      setLoading(false)
    }
  }

  const handleMapPick = (latlng) => {
    setForm(f => ({ ...f, latitude: latlng.lat.toFixed(6), longitude: latlng.lng.toFixed(6) }))
    setPickedLocation(latlng)
  }

  const cfg = result ? RISK_CONFIG[result.risk_level] || RISK_CONFIG.LOW : null

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '360px 1fr', height: '100vh' }}>
      <div style={{ padding: 24, borderRight: '1px solid var(--border)', overflowY: 'auto', background: 'var(--bg2)' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 20, marginBottom: 6 }}>⚠ Alert Checker</h2>
        <p style={{ color: 'var(--text2)', fontSize: 12, marginBottom: 24 }}>Enter coordinates or click the map to check area safety</p>

        <div className="form-group">
          <label>Latitude</label>
          <input type="number" value={form.latitude} onChange={e => setForm(f => ({ ...f, latitude: e.target.value }))} step="0.000001" />
        </div>
        <div className="form-group">
          <label>Longitude</label>
          <input type="number" value={form.longitude} onChange={e => setForm(f => ({ ...f, longitude: e.target.value }))} step="0.000001" />
        </div>
        <div className="form-group">
          <label>Search Radius (km)</label>
          <input type="number" value={form.radius_km} onChange={e => setForm(f => ({ ...f, radius_km: e.target.value }))} min="0.1" max="10" step="0.1" />
        </div>

        <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginBottom: 20 }} onClick={handleCheck} disabled={loading}>
          {loading ? <><div className="spinner" style={{ width: 14, height: 14, marginRight: 6 }} /> Analyzing...</> : '⚡ Check Safety'}
        </button>

        {result && !result.error && (
          <div style={{ background: cfg.bg, border: `1px solid ${cfg.color}30`, borderRadius: 12, padding: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <span style={{ fontSize: 28 }}>{cfg.icon}</span>
              <div>
                <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 16, color: cfg.color }}>{cfg.label}</div>
                <div style={{ fontSize: 11, color: 'var(--text2)' }}>{result.message}</div>
              </div>
            </div>
            {result.risk_score !== undefined && (
              <div style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 11, color: 'var(--text2)', marginBottom: 4 }}>Risk Score</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 24, color: cfg.color }}>{result.risk_score}</div>
              </div>
            )}
            {result.nearby_crimes?.length > 0 && (
              <div>
                <div style={{ fontSize: 11, color: 'var(--text2)', marginBottom: 8 }}>Nearby Incidents</div>
                {result.nearby_crimes.map((c, i) => (
                  <div key={i} style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 6, padding: '8px 10px', marginBottom: 6 }}>
                    <div style={{ fontSize: 12, fontWeight: 600 }}>{c.crime_type?.replace('_', ' ')}</div>
                    <div style={{ fontSize: 11, color: 'var(--text2)' }}>{c.district} · {c.distance_km} km away</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        {result?.error && (
          <div style={{ background: 'rgba(230,57,70,0.1)', border: '1px solid var(--accent)', borderRadius: 8, padding: 14, color: 'var(--accent)', fontSize: 12 }}>
            {result.error}
          </div>
        )}

        <p style={{ marginTop: 16, fontSize: 11, color: 'var(--text3)' }}>💡 Tip: Click anywhere on the map to pick a location</p>
      </div>

      <MapContainer center={[28.65, 77.20]} zoom={12} style={{ height: '100%' }}>
        <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" attribution='© CARTO' />
        <LocationPicker onPick={handleMapPick} />
        {pickedLocation && (
          <>
            <CircleMarker center={pickedLocation} radius={8} fillColor="#4cc9f0" color="#4cc9f0" fillOpacity={0.9}>
              <Popup>Your selected location<br />{parseFloat(form.latitude).toFixed(5)}, {parseFloat(form.longitude).toFixed(5)}</Popup>
            </CircleMarker>
            <Circle
              center={pickedLocation}
              radius={parseFloat(form.radius_km) * 1000}
              color={cfg?.color || '#4cc9f0'}
              fillColor={cfg?.color || '#4cc9f0'}
              fillOpacity={0.06}
              dashArray="5 5"
            />
          </>
        )}
        {result?.nearby_crimes?.map((c, i) => (
          <CircleMarker key={i} center={[c.latitude, c.longitude]} radius={5} fillColor="#e63946" color="transparent" fillOpacity={0.8}>
            <Popup>{c.crime_type?.replace('_', ' ')} · {c.district}</Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  )
}
