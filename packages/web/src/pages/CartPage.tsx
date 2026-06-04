import { useCartStore } from '../store/cartStore'
import { useBridge } from '../hooks/useBridge'

export function CartPage() {
  const { items, totalItems, totalPrice, updateQuantity, removeItem, clearCart } = useCartStore()
  const { send } = useBridge()

  const handleCheckout = () => {
    send({ type: 'NAVIGATE', screen: 'Checkout' })
  }

  if (totalItems === 0) {
    return (
      <div style={styles.emptyWrap}>
        <p style={styles.emptyIcon}>🛒</p>
        <h2 style={styles.emptyTitle}>Your cart is empty</h2>
        <p style={styles.emptySubtitle}>Add products from the home page</p>
      </div>
    )
  }

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <h1 style={styles.title}>My Cart</h1>
        <span style={styles.count}>{totalItems} items</span>
      </div>

      <div style={styles.list}>
        {items.map(item => (
          <div key={item.productId} style={styles.item}>
            <img src={item.thumbnail} alt={item.title} style={styles.img} />
            <div style={styles.itemInfo}>
              <p style={styles.itemTitle}>{item.title}</p>
              <p style={styles.itemPrice}>₹{Math.round(item.price * item.quantity)}</p>
              <p style={styles.itemUnit}>₹{item.price} each</p>
            </div>
            <div style={styles.qtyCol}>
              <div style={styles.qtyRow}>
                <button
                  style={styles.qtyBtn}
                  onClick={() => updateQuantity(item.productId, item.quantity - 1)}>
                  −
                </button>
                <span style={styles.qty}>{item.quantity}</span>
                <button
                  style={styles.qtyBtn}
                  onClick={() => updateQuantity(item.productId, item.quantity + 1)}>
                  +
                </button>
              </div>
              <button
                style={styles.removeBtn}
                onClick={() => removeItem(item.productId)}>
                🗑 Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Order summary */}
      <div style={styles.summary}>
        <h3 style={styles.summaryTitle}>Order Summary</h3>
        <div style={styles.summaryRow}>
          <span>Subtotal ({totalItems} items)</span>
          <span>₹{Math.round(totalPrice)}</span>
        </div>
        <div style={styles.summaryRow}>
          <span>Delivery</span>
          <span style={{ color: '#2e7d32' }}>FREE</span>
        </div>
        <div style={{ ...styles.summaryRow, fontWeight: 700, fontSize: 16, borderTop: '1px solid #eee', paddingTop: 12, marginTop: 4 }}>
          <span>Total</span>
          <span>₹{Math.round(totalPrice)}</span>
        </div>

        <button style={styles.checkoutBtn} onClick={handleCheckout}>
          Proceed to Checkout →
        </button>
        <button style={styles.clearBtn} onClick={clearCart}>
          Clear Cart
        </button>
      </div>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  page: { padding: '0 0 100px', background: '#f7f7f9', minHeight: '100vh' },
  emptyWrap: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '80vh', gap: 8 },
  emptyIcon: { fontSize: 64, margin: 0 },
  emptyTitle: { fontSize: 20, fontWeight: 700, color: '#1a1a1a', margin: 0 },
  emptySubtitle: { color: '#888', margin: 0 },
  header: { background: '#fff', padding: '52px 20px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderBottom: '1px solid #f0f0f0' },
  title: { fontSize: 24, fontWeight: 700, margin: 0 },
  count: { fontSize: 14, color: '#888' },
  list: { display: 'flex', flexDirection: 'column', gap: 1 },
  item: { background: '#fff', display: 'flex', gap: 12, padding: 16, alignItems: 'flex-start' },
  img: { width: 80, height: 80, objectFit: 'contain', borderRadius: 10, background: '#f8f8f8', flexShrink: 0 },
  itemInfo: { flex: 1, minWidth: 0 },
  itemTitle: { fontSize: 14, fontWeight: 600, color: '#1a1a1a', margin: '0 0 4px', lineHeight: 1.3 },
  itemPrice: { fontSize: 16, fontWeight: 700, margin: '0 0 2px' },
  itemUnit: { fontSize: 12, color: '#aaa', margin: 0 },
  qtyCol: { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8, flexShrink: 0 },
  qtyRow: { display: 'flex', alignItems: 'center', gap: 0, border: '1px solid #e0e0e0', borderRadius: 8, overflow: 'hidden' },
  qtyBtn: { width: 32, height: 32, border: 'none', background: '#f5f5f5', fontSize: 18, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  qty: { width: 32, textAlign: 'center', fontSize: 14, fontWeight: 600 },
  removeBtn: { fontSize: 12, color: '#FF5252', background: 'none', border: 'none', cursor: 'pointer', padding: 0 },
  summary: { background: '#fff', margin: 12, borderRadius: 14, padding: '20px 16px' },
  summaryTitle: { fontSize: 16, fontWeight: 700, margin: '0 0 16px' },
  summaryRow: { display: 'flex', justifyContent: 'space-between', fontSize: 14, color: '#555', marginBottom: 8 },
  checkoutBtn: { width: '100%', padding: 16, background: '#6C63FF', color: '#fff', border: 'none', borderRadius: 12, fontSize: 16, fontWeight: 700, cursor: 'pointer', marginTop: 16 },
  clearBtn: { width: '100%', padding: 12, background: 'none', color: '#FF5252', border: '1px solid #FF5252', borderRadius: 12, fontSize: 14, cursor: 'pointer', marginTop: 10 },
}
