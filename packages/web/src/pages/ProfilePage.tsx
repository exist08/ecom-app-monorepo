import { useEffect, useState } from 'react'
import type { Address } from '@ecom/shared'
import { useBridge } from '../hooks/useBridge'

export function ProfilePage() {
  const [addresses, setAddresses] = useState<Address[]>([])
  const { send, isInRN } = useBridge()

  useEffect(() => {
    if (isInRN) {
      // Ask RN for the saved addresses
      send({ type: 'REQUEST_ADDRESSES' })

      // Listen for the response
      const handler = (e: Event) => {
        const msg = (e as CustomEvent).detail
        if (msg.type === 'ADDRESSES_RESPONSE') {
          setAddresses(msg.addresses)
        }
      }
      window.addEventListener('rnBridge', handler)
      return () => window.removeEventListener('rnBridge', handler)
    }
  }, [isInRN, send])

  const handleAddAddress = () => {
    send({ type: 'NAVIGATE', screen: 'AddAddress' })
  }

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <h1 style={styles.title}>My Profile</h1>
      </div>

      {/* User info placeholder */}
      <div style={styles.userCard}>
        <div style={styles.avatar}>👤</div>
        <div>
          <p style={styles.userName}>Guest User</p>
          <p style={styles.userEmail}>Sign in to sync your data</p>
        </div>
      </div>

      {/* Addresses */}
      <div style={styles.section}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>Saved Addresses</h2>
          <button style={styles.addBtn} onClick={handleAddAddress}>
            + Add New
          </button>
        </div>

        {addresses.length === 0 ? (
          <div style={styles.emptyAddresses}>
            <p style={styles.emptyIcon}>📍</p>
            <p style={styles.emptyText}>No saved addresses yet</p>
            <button style={styles.addBtnLarge} onClick={handleAddAddress}>
              Add an Address
            </button>
          </div>
        ) : (
          addresses.map(addr => (
            <AddressCard key={addr.id} address={addr} />
          ))
        )}
      </div>

      {/* Menu items */}
      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>Account</h2>
        {[
          { icon: '📦', label: 'My Orders' },
          { icon: '❤️', label: 'Wishlist' },
          { icon: '🔔', label: 'Notifications' },
          { icon: '❓', label: 'Help & Support' },
        ].map(item => (
          <div key={item.label} style={styles.menuItem}>
            <span style={styles.menuIcon}>{item.icon}</span>
            <span style={styles.menuLabel}>{item.label}</span>
            <span style={styles.menuArrow}>›</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function AddressCard({ address }: { address: Address }) {
  return (
    <div style={styles.addressCard}>
      <div style={styles.addressHeader}>
        <span style={styles.addressName}>{address.name}</span>
        {address.isDefault && (
          <span style={styles.defaultBadge}>Default</span>
        )}
      </div>
      <p style={styles.addressText}>
        {address.line1}{address.line2 ? `, ${address.line2}` : ''}
      </p>
      <p style={styles.addressText}>
        {address.city}, {address.state} – {address.pincode}
      </p>
      <p style={styles.addressPhone}>📞 {address.phone}</p>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  page: { background: '#f7f7f9', minHeight: '100vh', paddingBottom: 80 },
  header: { background: '#6C63FF', padding: '52px 20px 20px' },
  title: { color: '#fff', fontSize: 24, fontWeight: 700, margin: 0 },
  userCard: { background: '#fff', margin: '0 0 12px', padding: '20px', display: 'flex', alignItems: 'center', gap: 16 },
  avatar: { width: 56, height: 56, borderRadius: '50%', background: '#f0eeff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28 },
  userName: { fontSize: 17, fontWeight: 600, margin: '0 0 2px' },
  userEmail: { fontSize: 13, color: '#888', margin: 0 },
  section: { background: '#fff', margin: '0 0 12px', padding: '16px 20px' },
  sectionHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  sectionTitle: { fontSize: 16, fontWeight: 700, margin: 0 },
  addBtn: { fontSize: 13, color: '#6C63FF', background: 'none', border: '1px solid #6C63FF', borderRadius: 8, padding: '6px 12px', cursor: 'pointer' },
  addBtnLarge: { marginTop: 12, padding: '10px 24px', background: '#6C63FF', color: '#fff', border: 'none', borderRadius: 10, fontSize: 14, cursor: 'pointer' },
  emptyAddresses: { textAlign: 'center', padding: '20px 0' },
  emptyIcon: { fontSize: 40, margin: '0 0 8px' },
  emptyText: { color: '#888', fontSize: 14, margin: 0 },
  addressCard: { borderRadius: 10, border: '1px solid #eee', padding: '14px 16px', marginBottom: 10 },
  addressHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  addressName: { fontWeight: 600, fontSize: 15 },
  defaultBadge: { fontSize: 11, background: '#e8f5e9', color: '#2e7d32', padding: '2px 8px', borderRadius: 4, fontWeight: 600 },
  addressText: { fontSize: 13, color: '#555', margin: '2px 0', lineHeight: 1.5 },
  addressPhone: { fontSize: 13, color: '#888', margin: '6px 0 0' },
  menuItem: { display: 'flex', alignItems: 'center', gap: 14, padding: '14px 0', borderBottom: '1px solid #f5f5f5', cursor: 'pointer' },
  menuIcon: { fontSize: 20, width: 28 },
  menuLabel: { flex: 1, fontSize: 15, color: '#333' },
  menuArrow: { fontSize: 20, color: '#ccc' },
}
