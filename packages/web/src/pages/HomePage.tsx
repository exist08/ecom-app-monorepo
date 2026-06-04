import { useEffect, useState } from 'react'
import type { Product, ProductsResponse } from '@ecom/shared'
import { useCartStore } from '../store/cartStore'
import { useBridge } from '../hooks/useBridge'

export function HomePage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const { items } = useCartStore()
  const { send } = useBridge()

  useEffect(() => {
    fetch('https://dummyjson.com/products?limit=30')
      .then(r => r.json())
      .then((data: ProductsResponse) => {
        setProducts(data.products)
        setLoading(false)
      })
  }, [])

  const categories = ['all', ...Array.from(new Set(products.map(p => p.category)))]
  const filtered = products.filter(p => {
    const matchSearch = p.title.toLowerCase().includes(search.toLowerCase())
    const matchCat = category === 'all' || p.category === category
    return matchSearch && matchCat
  })

  const handleProductClick = (productId: number) => {
    send({ type: 'NAVIGATE_PRODUCT', productId })
  }

  if (loading) {
    return (
      <div style={styles.loader}>
        <div style={styles.spinner} />
        <p style={{ color: '#888', marginTop: 16 }}>Loading products...</p>
      </div>
    )
  }

  return (
    <div style={styles.page}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <p style={styles.greeting}>Good morning 👋</p>
          <h1 style={styles.headerTitle}>Discover Products</h1>
        </div>
        <div style={styles.cartBadgeWrap}>
          <span style={styles.cartIcon}>🛒</span>
          {items.length > 0 && (
            <span style={styles.cartCount}>{items.reduce((s, i) => s + i.quantity, 0)}</span>
          )}
        </div>
      </div>

      {/* Search */}
      <div style={styles.searchWrap}>
        <span style={styles.searchIcon}>🔍</span>
        <input
          style={styles.searchInput}
          placeholder="Search products..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Category chips */}
      <div style={styles.chipRow}>
        {categories.slice(0, 8).map(cat => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            style={{
              ...styles.chip,
              ...(category === cat ? styles.chipActive : {}),
            }}>
            {cat}
          </button>
        ))}
      </div>

      {/* Products grid */}
      <div style={styles.grid}>
        {filtered.map(product => (
          <ProductCard
            key={product.id}
            product={product}
            onClick={() => handleProductClick(product.id)}
          />
        ))}
      </div>
    </div>
  )
}

function ProductCard({ product, onClick }: { product: Product; onClick: () => void }) {
  const { items, addItem, removeItem } = useCartStore()
  const cartItem = items.find(i => i.productId === product.id)
  const discounted = product.price * (1 - product.discountPercentage / 100)

  return (
    <div style={styles.card} onClick={onClick}>
      <div style={styles.imageWrap}>
        <img src={product.thumbnail} alt={product.title} style={styles.image} />
        {product.discountPercentage > 0 && (
          <span style={styles.discountBadge}>
            -{Math.round(product.discountPercentage)}%
          </span>
        )}
      </div>
      <div style={styles.cardBody}>
        <p style={styles.cardCategory}>{product.category}</p>
        <p style={styles.cardTitle}>{product.title}</p>
        <p style={styles.cardRating}>⭐ {product.rating}</p>
        <div style={styles.priceRow}>
          <span style={styles.cardPrice}>₹{Math.round(discounted)}</span>
          <span style={styles.cardOriginal}>₹{product.price}</span>
        </div>
        <button
          style={cartItem ? styles.removeBtn : styles.addBtn}
          onClick={e => {
            e.stopPropagation()
            if (cartItem) {
              removeItem(product.id)
            } else {
              addItem({ productId: product.id, title: product.title, price: product.price, thumbnail: product.thumbnail })
            }
          }}>
          {cartItem ? `In Cart (${cartItem.quantity}) ✓` : '+ Add to Cart'}
        </button>
      </div>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  page: { padding: '0 0 80px', background: '#f7f7f9', minHeight: '100vh' },
  loader: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh' },
  spinner: { width: 40, height: 40, border: '3px solid #eee', borderTop: '3px solid #6C63FF', borderRadius: '50%', animation: 'spin 0.8s linear infinite' },
  header: { background: '#6C63FF', padding: '52px 20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' },
  greeting: { color: 'rgba(255,255,255,0.75)', fontSize: 13, margin: 0 },
  headerTitle: { color: '#fff', fontSize: 24, fontWeight: 700, margin: '4px 0 0', letterSpacing: -0.3 },
  cartBadgeWrap: { position: 'relative', cursor: 'pointer' },
  cartIcon: { fontSize: 28 },
  cartCount: { position: 'absolute', top: -6, right: -6, background: '#FF5252', color: '#fff', borderRadius: 10, minWidth: 18, height: 18, fontSize: 10, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 4px' },
  searchWrap: { margin: '-18px 16px 0', background: '#fff', borderRadius: 12, boxShadow: '0 2px 12px rgba(0,0,0,0.08)', display: 'flex', alignItems: 'center', padding: '10px 14px', gap: 8 },
  searchIcon: { fontSize: 16, color: '#aaa' },
  searchInput: { border: 'none', outline: 'none', flex: 1, fontSize: 15, color: '#333', background: 'transparent' },
  chipRow: { display: 'flex', gap: 8, padding: '20px 16px 8px', overflowX: 'auto' },
  chip: { padding: '6px 14px', borderRadius: 20, border: '1px solid #e0e0e0', background: '#fff', fontSize: 12, color: '#666', cursor: 'pointer', whiteSpace: 'nowrap', textTransform: 'capitalize' },
  chipActive: { background: '#6C63FF', color: '#fff', border: '1px solid #6C63FF' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, padding: '8px 12px' },
  card: { background: '#fff', borderRadius: 14, overflow: 'hidden', boxShadow: '0 1px 6px rgba(0,0,0,0.06)', cursor: 'pointer' },
  imageWrap: { position: 'relative', background: '#f8f8f8' },
  image: { width: '100%', height: 150, objectFit: 'contain', display: 'block' },
  discountBadge: { position: 'absolute', top: 8, left: 8, background: '#e8f5e9', color: '#2e7d32', fontSize: 10, fontWeight: 700, padding: '2px 6px', borderRadius: 4 },
  cardBody: { padding: '10px 12px 12px' },
  cardCategory: { fontSize: 10, color: '#aaa', textTransform: 'uppercase', letterSpacing: 0.8, margin: 0 },
  cardTitle: { fontSize: 13, fontWeight: 600, color: '#1a1a1a', margin: '4px 0', lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' },
  cardRating: { fontSize: 11, color: '#888', margin: '2px 0' },
  priceRow: { display: 'flex', alignItems: 'baseline', gap: 6, margin: '4px 0 10px' },
  cardPrice: { fontSize: 16, fontWeight: 700, color: '#1a1a1a' },
  cardOriginal: { fontSize: 11, color: '#bbb', textDecoration: 'line-through' },
  addBtn: { width: '100%', padding: '8px 0', background: '#6C63FF', color: '#fff', border: 'none', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer' },
  removeBtn: { width: '100%', padding: '8px 0', background: '#f0eeff', color: '#6C63FF', border: 'none', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer' },
}
