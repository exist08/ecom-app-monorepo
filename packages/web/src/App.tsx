import React from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { useCartBridgeSync, isInRN } from './hooks/useBridge'
import { useCartStore } from './store/cartStore'
import { HomePage } from './pages/HomePage'
import { CartPage } from './pages/CartPage'
import { ProfilePage } from './pages/ProfilePage'
import './index.css'

// Global bridge sync — runs once at app root
function BridgeSync(): null {
  useCartBridgeSync()
  return null
}

function BottomNav(): React.ReactElement | null {
  if (isInRN()) return null

  const { totalItems } = useCartStore()
  const location = useLocation()

  const tabs = [
    { path: '/',        icon: '🏠', label: 'Home' },
    { path: '/cart',    icon: '🛒', label: 'Cart' },
    { path: '/profile', icon: '👤', label: 'Profile' },
  ]

  return (
    <nav style={styles.nav}>
      {tabs.map(tab => {
        const isActive = location.pathname === tab.path
        return (
          <a
            key={tab.path}
            href={tab.path}
            onClick={(e) => {
              e.preventDefault()
              window.history.pushState({}, '', tab.path)
              window.dispatchEvent(new PopStateEvent('popstate'))
            }}
            style={{ ...styles.navItem, ...(isActive ? styles.navActive : {}) }}
          >
            <span style={{ position: 'relative' }}>
              {tab.icon}
              {tab.label === 'Cart' && totalItems > 0 && (
                <span style={styles.badge}>{totalItems}</span>
              )}
            </span>
            <span style={styles.navLabel}>{tab.label}</span>
          </a>
        )
      })}
    </nav>
  )
}

export default function App(): React.ReactElement {
  return (
    <BrowserRouter>
      <BridgeSync />
      <div style={{ paddingBottom: isInRN() ? 0 : 64 }}>
        <AppRoutes />
      </div>
      <BottomNav />
    </BrowserRouter>
  )
}

// Separated so Routes doesn't sit directly inside App's return
// which can confuse older @types/react versions
function AppRoutes(): React.ReactElement {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/cart" element={<CartPage />} />
      <Route path="/profile" element={<ProfilePage />} />
    </Routes>
  )
}

const styles: Record<string, React.CSSProperties> = {
  nav: {
    position: 'fixed', bottom: 0, left: 0, right: 0,
    background: '#fff', borderTop: '1px solid #eee',
    display: 'flex', height: 64, zIndex: 100,
  },
  navItem: {
    flex: 1, display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center',
    gap: 2, textDecoration: 'none', color: '#aaa', fontSize: 22,
  },
  navActive: { color: '#6C63FF' },
  navLabel:  { fontSize: 11, fontWeight: 500 },
  badge: {
    position: 'absolute', top: -6, right: -8,
    background: '#FF5252', color: '#fff', borderRadius: 10,
    minWidth: 16, height: 16, fontSize: 9, fontWeight: 700,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: '0 3px',
  },
}
