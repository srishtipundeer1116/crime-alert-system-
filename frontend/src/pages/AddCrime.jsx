import React, { useState } from 'react'
import { addCrime } from '../services/api'

const CRIME_TYPES = ['theft', 'robbery', 'sexual_harassment', 'assault_murders', 'rape', 'gangrape', 'murder']
const DISTRICTS = [
  'SUNLIGHT COLONY', 'PUNJABI BAGH', 'UTTAM NAGAR', 'NEW ASHOK NAGAR',
  'BABARKHANA ROAD', 'MANDIR MARG', 'NANGLOI', 'NANDOLI', 'MOTI NAGAR',
  'MAHENDRA PARK', 'CONNAUGHT PLACE', 'CIVIL LINES', 'HUMAYUN NAGAR',
  'RAJOURI NAGAR', 'NIRALA NAGAR', 'OTHER'
]

export default function AddCrime() {
  const [form, setForm] = useState({
    district: '', crime_type: '', latitude: '', longitude: '',
    date: new Date().toISOString().split('T')[0],
    time: new Date().toTimeString().slice(0, 5),
    severity: 1, description: ''
  })
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(false)

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async () => {
    if (!form.district || !form.crime_type || !form.latitude || !form.longitude) {
      setStatus({ type: 'error', msg: 'Please fill in all required fields.' })
      return
    }
    setLoading(true)
    setStatus(null)
    try {
      await addCrime({ ...form, latitude: parseFloat(form.latitude), longitude: parseFloat(form.longitude), severity: parseInt(form.severity) })
      setStatus({ type: 'success', msg: 'Crime record added successfully.' })
      setForm(f => ({ ...f, description: '', latitude: '', longitude: '' }))
    } catch {
      setStatus({ type: 'error', msg: 'Failed to add record. Is the backend running?' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Report Crime</h1>
        <p className="page-sub">Add a new crime incident to the database</p>
      </div>

      <div style={{ maxWidth: 600 }}>
        <div className="card">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="form-group">
              <label>District *</label>
              <select value={form.district} onChange={e => set('district', e.target.value)}>
                <option value="">Select district</option>
                {DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Crime Type *</label>
              <select value={form.crime_type} onChange={e => set('crime_type', e.target.value)}>
                <option value="">Select type</option>
                {CRIME_TYPES.map(t => <option key={t} value={t}>{t.replace('_', ' ')}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Latitude *</label>
              <input type="number" placeholder="28.6600" value={form.latitude} onChange={e => set('latitude', e.target.value)} step="0.000001" />
            </div>
            <div className="form-group">
              <label>Longitude *</label>
              <input type="number" placeholder="77.2000" value={form.longitude} onChange={e => set('longitude', e.target.value)} step="0.000001" />
            </div>
            <div className="form-group">
              <label>Date</label>
              <input type="date" value={form.date} onChange={e => set('date', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Time</label>
              <input type="time" value={form.time} onChange={e => set('time', e.target.value)} />
            </div>
          </div>

          <div className="form-group">
            <label>Severity (1 = Low, 5 = Very High)</label>
            <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
              {[1,2,3,4,5].map(n => (
                <button key={n} onClick={() => set('severity', n)}
                  style={{
                    width: 44, height: 44, borderRadius: 8, border: `2px solid ${form.severity === n ? 'var(--accent)' : 'var(--border)'}`,
                    background: form.severity === n ? 'rgba(230,57,70,0.15)' : 'var(--bg3)',
                    color: form.severity === n ? 'var(--accent)' : 'var(--text2)',
                    cursor: 'pointer', fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 15,
                    transition: 'all 0.15s'
                  }}>
                  {n}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea rows={3} value={form.description} onChange={e => set('description', e.target.value)} placeholder="Brief description of the incident..." />
          </div>

          {status && (
            <div style={{
              padding: '12px 16px', borderRadius: 8, marginBottom: 16, fontSize: 13,
              background: status.type === 'success' ? 'rgba(6,214,160,0.1)' : 'rgba(230,57,70,0.1)',
              color: status.type === 'success' ? 'var(--green)' : 'var(--accent)',
              border: `1px solid ${status.type === 'success' ? 'var(--green)' : 'var(--accent)'}30`
            }}>
              {status.type === 'success' ? '✓ ' : '✕ '}{status.msg}
            </div>
          )}

          <button className="btn btn-primary" onClick={handleSubmit} disabled={loading} style={{ width: '100%', justifyContent: 'center' }}>
            {loading ? <><div className="spinner" style={{ width: 14, height: 14, marginRight: 6 }} />Submitting...</> : '+ Submit Crime Report'}
          </button>
        </div>

        <div className="card" style={{ marginTop: 16 }}>
          <div className="card-title">Risk Score Formula</div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--blue)', background: 'var(--bg)', padding: '12px 16px', borderRadius: 8 }}>
            Risk Score = Crime Frequency × Severity Weight
          </div>
          <div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {[['theft', 1], ['robbery', 2], ['sexual_harassment', 3], ['assault_murders', 4], ['rape', 5], ['murder', 5]].map(([t, w]) => (
              <div key={t} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 10px', background: 'var(--bg3)', borderRadius: 6, fontSize: 12 }}>
                <span style={{ color: 'var(--text2)' }}>{t.replace('_', ' ')}</span>
                <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent)' }}>×{w}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
