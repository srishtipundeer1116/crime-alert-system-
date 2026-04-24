import React, { useState } from 'react'
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import MapView from './pages/MapView'
import AlertChecker from './pages/AlertChecker'
import Analytics from './pages/Analytics'
import AddCrime from './pages/AddCrime'
import './App.css'

const NAV = [
  { to: '/', label: 'Dashboard', icon: '◈' },
  { to: '/map', label: 'Crime Map', icon: '⊕' },
  { to: '/alert', label: 'Alert Check', icon: '⚠' },
  { to: '/analytics', label: 'Analytics', icon: '▦' },
  { to: '/report', label: 'Report Crime', icon: '+' },
]

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true)

  return (
    <BrowserRouter>
      <div className="app-shell">
        <aside className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
          <div className="sidebar-header">
            <div className="logo">
              <span className="logo-icon">🛡</span>
              {sidebarOpen && <span className="logo-text">CrimeAlert</span>}
            </div>
            <button className="toggle-btn" onClick={() => setSidebarOpen(!sidebarOpen)}>
              {sidebarOpen ? '◀' : '▶'}
            </button>
          </div>
          <nav className="sidebar-nav">
            {NAV.map(n => (
              <NavLink key={n.to} to={n.to} end={n.to === '/'} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                <span className="nav-icon">{n.icon}</span>
                {sidebarOpen && <span className="nav-label">{n.label}</span>}
              </NavLink>
            ))}
          </nav>
          {sidebarOpen && (
            <div className="sidebar-footer">
              <div className="status-dot live" />
              <span>System Live</span>
            </div>
          )}
        </aside>
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/map" element={<MapView />} />
            <Route path="/alert" element={<AlertChecker />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/report" element={<AddCrime />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}
