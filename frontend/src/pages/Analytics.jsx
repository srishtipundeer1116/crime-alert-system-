import React, { useEffect, useState } from 'react'
import { getStats, getHotspots } from '../services/api'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid, Legend, RadarChart, PolarGrid, PolarAngleAxis, Radar } from 'recharts'

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: '#161b24', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, padding: '8px 12px' }}>
      <p style={{ color: '#8892a4', fontSize: 11, marginBottom: 4 }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color, fontSize: 13, fontFamily: 'Space Mono', fontWeight: 700 }}>{p.name}: {p.value?.toLocaleString()}</p>
      ))}
    </div>
  )
}

export default function Analytics() {
  const [stats, setStats] = useState(null)
  const [hotspots, setHotspots] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getStats(), getHotspots()]).then(([s, h]) => {
      setStats(s.data)
      setHotspots(h.data.hotspots || [])
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="loading"><div className="spinner" /> Loading analytics...</div>
  if (!stats) return <div style={{ padding: 40, color: 'var(--text2)' }}>No data. Seed from Dashboard first.</div>

  const hourlyData = stats.by_hour?.map(h => ({ hour: `${h._id}:00`, count: h.count })) || []
  const riskData = hotspots.slice(0, 10).map(h => ({ district: h.district.split(' ')[0], risk: h.risk_score, crimes: h.total_crimes }))
  const radarData = stats.by_type?.map(t => ({ type: t._id.replace('_', ' '), count: t.count })) || []

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Analytics</h1>
        <p className="page-sub">Deep-dive into crime patterns, risk scores, and temporal analysis</p>
      </div>

      <div className="grid-3" style={{ marginBottom: 20 }}>
        {stats.by_type?.map((t, i) => {
          const pct = ((t.count / stats.total) * 100).toFixed(1)
          const colors = ['#4cc9f0', '#e63946', '#ffd166', '#06d6a0', '#7b5ea7', '#ff6b6b', '#adb5bd']
          return (
            <div key={t._id} className="card" style={{ borderTop: `2px solid ${colors[i % colors.length]}` }}>
              <div className="card-title">{t._id.replace('_', ' ').toUpperCase()}</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 28, fontWeight: 700, color: colors[i % colors.length] }}>{t.count.toLocaleString()}</div>
              <div style={{ color: 'var(--text2)', fontSize: 12 }}>{pct}% of total crimes</div>
              <div style={{ marginTop: 10, background: 'var(--bg3)', borderRadius: 4, height: 4 }}>
                <div style={{ width: `${pct}%`, background: colors[i % colors.length], height: '100%', borderRadius: 4, transition: 'width 1s ease' }} />
              </div>
            </div>
          )
        })}
      </div>

      <div className="grid-2" style={{ marginBottom: 20 }}>
        <div className="card">
          <div className="card-title">Hourly Crime Frequency</div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={hourlyData}>
              <CartesianGrid stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="hour" tick={{ fill: '#8892a4', fontSize: 9 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#8892a4', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="count" stroke="#4cc9f0" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <div className="card-title">Risk Score vs Crime Count — Top 10 Districts</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={riskData}>
              <XAxis dataKey="district" tick={{ fill: '#8892a4', fontSize: 9 }} axisLine={false} tickLine={false} />
              <YAxis yAxisId="left" tick={{ fill: '#8892a4', fontSize: 9 }} axisLine={false} tickLine={false} />
              <YAxis yAxisId="right" orientation="right" tick={{ fill: '#8892a4', fontSize: 9 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 11, color: '#8892a4' }} />
              <Bar yAxisId="left" dataKey="crimes" fill="#4cc9f0" name="Crime Count" radius={[3, 3, 0, 0]} />
              <Bar yAxisId="right" dataKey="risk" fill="#e63946" name="Risk Score" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-title">Crime Type Radar</div>
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="70%">
              <PolarGrid stroke="rgba(255,255,255,0.08)" />
              <PolarAngleAxis dataKey="type" tick={{ fill: '#8892a4', fontSize: 10 }} />
              <Radar name="Crimes" dataKey="count" stroke="#e63946" fill="#e63946" fillOpacity={0.25} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <div className="card-title">Hotspot Risk Table</div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  {['District', 'Crimes', 'Risk Score', 'Level'].map(h => (
                    <th key={h} style={{ padding: '8px 10px', textAlign: 'left', color: 'var(--text2)', fontWeight: 600, fontSize: 11 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {hotspots.slice(0, 12).map((h, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.1s' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--bg3)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td style={{ padding: '8px 10px', fontWeight: 500 }}>{h.district}</td>
                    <td style={{ padding: '8px 10px', fontFamily: 'var(--font-mono)' }}>{h.total_crimes}</td>
                    <td style={{ padding: '8px 10px', fontFamily: 'var(--font-mono)' }}>{h.risk_score}</td>
                    <td style={{ padding: '8px 10px' }}><span className={`badge badge-${h.risk_level}`}>{h.risk_level}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
