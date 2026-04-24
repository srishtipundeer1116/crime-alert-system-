import React, { useEffect, useState } from 'react'
import { getStats, seedData } from '../services/api'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

const COLORS = ['#4cc9f0', '#e63946', '#ffd166', '#06d6a0', '#7b5ea7', '#ff6b6b', '#adb5bd']

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: '#161b24', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, padding: '8px 12px' }}>
      <p style={{ color: '#8892a4', fontSize: 11, marginBottom: 4 }}>{label}</p>
      <p style={{ color: '#e8eaf0', fontSize: 13, fontFamily: 'Space Mono', fontWeight: 700 }}>{payload[0]?.value?.toLocaleString()}</p>
    </div>
  )
}

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [seeding, setSeeding] = useState(false)

  const load = async () => {
    try {
      setLoading(true)
      const r = await getStats()
      setStats(r.data)
    } catch {
      setStats(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleSeed = async () => {
    setSeeding(true)
    try {
      await seedData()
      await load()
    } finally {
      setSeeding(false)
    }
  }

  const topDistrict = stats?.by_district?.[0]
  const topCrime = stats?.by_type?.[0]

  return (
    <div className="page">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="page-title">Command Center</h1>
          <p className="page-sub">Geo-Spatial Crime Analysis Dashboard — Delhi NCR</p>
        </div>
        <button className="btn btn-secondary" onClick={handleSeed} disabled={seeding}>
          {seeding ? '⟳ Seeding...' : '⊕ Seed Sample Data'}
        </button>
      </div>

      {loading ? (
        <div className="loading"><div className="spinner" /> Loading intelligence data...</div>
      ) : !stats ? (
        <div style={{ textAlign: 'center', padding: 60 }}>
          <p style={{ color: 'var(--text2)', marginBottom: 16 }}>No data found. Seed the database to get started.</p>
          <button className="btn btn-primary" onClick={handleSeed} disabled={seeding}>
            {seeding ? 'Seeding...' : '⊕ Seed Database'}
          </button>
        </div>
      ) : (
        <>
          <div className="grid-4" style={{ marginBottom: 20 }}>
            <div className="stat-card red">
              <div className="stat-icon">⚠</div>
              <div className="stat-value" style={{ color: 'var(--accent)' }}>{stats.total?.toLocaleString()}</div>
              <div className="stat-label">Total Crime Records</div>
            </div>
            <div className="stat-card blue">
              <div className="stat-icon">◎</div>
              <div className="stat-value" style={{ color: 'var(--blue)' }}>{stats.by_district?.length}</div>
              <div className="stat-label">Districts Monitored</div>
            </div>
            <div className="stat-card yellow">
              <div className="stat-icon">▦</div>
              <div className="stat-value" style={{ color: 'var(--yellow)' }}>{topDistrict?.count?.toLocaleString()}</div>
              <div className="stat-label">Top Hotspot: {topDistrict?._id}</div>
            </div>
            <div className="stat-card green">
              <div className="stat-icon">🔍</div>
              <div className="stat-value" style={{ color: 'var(--green)' }}>{stats.by_type?.length}</div>
              <div className="stat-label">Crime Categories</div>
            </div>
          </div>

          <div className="grid-2" style={{ marginBottom: 20 }}>
            <div className="card">
              <div className="card-title">Top 15 Districts by Crime Count</div>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={stats.by_district} layout="vertical" margin={{ left: 10, right: 20 }}>
                  <XAxis type="number" tick={{ fill: '#8892a4', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="_id" tick={{ fill: '#8892a4', fontSize: 9 }} width={120} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="count" fill="#e63946" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="card">
              <div className="card-title">Crime Type Distribution</div>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={stats.by_type} dataKey="count" nameKey="_id" cx="50%" cy="50%" outerRadius={80} label={({ _id, percent }) => `${_id}: ${(percent * 100).toFixed(1)}%`} labelLine={false}>
                    {stats.by_type?.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                {stats.by_type?.map((t, i) => (
                  <div key={t._id} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--text2)' }}>
                    <div style={{ width: 8, height: 8, borderRadius: 2, background: COLORS[i % COLORS.length] }} />
                    {t._id.replace('_', ' ')}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-title">Crime Frequency by Hour of Day</div>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={stats.by_hour}>
                <XAxis dataKey="_id" tick={{ fill: '#8892a4', fontSize: 10 }} axisLine={false} tickLine={false} label={{ value: 'Hour (0-23)', fill: '#8892a4', fontSize: 10, position: 'insideBottom', offset: -2 }} />
                <YAxis tick={{ fill: '#8892a4', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" fill="#4cc9f0" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  )
}
