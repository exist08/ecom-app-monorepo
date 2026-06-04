import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import type {RootStackParamList, Product} from '@ecom/shared';
import {useCartStore} from '../store/cartStore';

type Props = NativeStackScreenProps<RootStackParamList, 'ProductDetail'>;

export function ProductDetailScreen({route, navigation}: Props) {
  const {productId} = route.params;
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [imageIndex, setImageIndex] = useState(0);

  const {items, addItem} = useCartStore();
  const cartItem = items.find(i => i.productId === productId);
  const inCart = !!cartItem;

  useEffect(() => {
    fetch(`https://dummyjson.com/products/${productId}`)
      .then(r => r.json())
      .then((data: Product) => {
        setProduct(data);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
        Alert.alert('Error', 'Failed to load product');
      });
  }, [productId]);

  const handleAddToCart = () => {
    if (!product) {return;}
    addItem({
      productId: product.id,
      title: product.title,
      price: product.price,
      thumbnail: product.thumbnail,
    });
  };

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#6C63FF" />
      </View>
    );
  }

  if (!product) {
    return (
      <View style={styles.loader}>
        <Text>Product not found</Text>
      </View>
    );
  }

  const discountedPrice =
    product.price * (1 - product.discountPercentage / 100);

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Image gallery */}
        <View style={styles.imageContainer}>
          <Image
            source={{uri: product.images[imageIndex] || product.thumbnail}}
            style={styles.mainImage}
            resizeMode="contain"
          />
          {product.images.length > 1 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.thumbnailRow}>
              {product.images.map((img, i) => (
                <TouchableOpacity key={i} onPress={() => setImageIndex(i)}>
                  <Image
                    source={{uri: img}}
                    style={[
                      styles.thumbnail,
                      i === imageIndex && styles.thumbnailActive,
                    ]}
                  />
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </View>

        {/* Product info */}
        <View style={styles.info}>
          <Text style={styles.brand}>{product.brand}</Text>
          <Text style={styles.title}>{product.title}</Text>

          <View style={styles.priceRow}>
            <Text style={styles.price}>₹{Math.round(discountedPrice)}</Text>
            <Text style={styles.originalPrice}>₹{product.price}</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {Math.round(product.discountPercentage)}% OFF
              </Text>
            </View>
          </View>

          <View style={styles.ratingRow}>
            <Text style={styles.rating}>⭐ {product.rating}</Text>
            <Text style={styles.stock}>
              {product.stock > 0
                ? `${product.stock} in stock`
                : 'Out of stock'}
            </Text>
          </View>

          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.description}>{product.description}</Text>
        </View>
      </ScrollView>

      {/* Add to cart button — fixed at bottom */}
      <View style={styles.footer}>
        {inCart ? (
          <View style={styles.inCartRow}>
            <Text style={styles.inCartText}>
              ✓ In cart ({cartItem?.quantity})
            </Text>
            <TouchableOpacity
              style={styles.goCartBtn}
              onPress={() => navigation.navigate('Main')}>
              <Text style={styles.goCartText}>View Cart</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            style={[
              styles.addBtn,
              product.stock === 0 && styles.addBtnDisabled,
            ]}
            onPress={handleAddToCart}
            disabled={product.stock === 0}>
            <Text style={styles.addBtnText}>
              {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fff'},
  loader: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  imageContainer: {backgroundColor: '#f8f8f8'},
  mainImage: {width: '100%', height: 300},
  thumbnailRow: {paddingHorizontal: 16, paddingVertical: 8},
  thumbnail: {
    width: 60,
    height: 60,
    marginRight: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#eee',
  },
  thumbnailActive: {borderColor: '#6C63FF', borderWidth: 2},
  info: {padding: 20},
  brand: {fontSize: 13, color: '#888', textTransform: 'uppercase', letterSpacing: 1},
  title: {fontSize: 22, fontWeight: '700', color: '#1a1a1a', marginTop: 4, lineHeight: 30},
  priceRow: {flexDirection: 'row', alignItems: 'center', marginTop: 12, gap: 8},
  price: {fontSize: 26, fontWeight: '700', color: '#1a1a1a'},
  originalPrice: {fontSize: 16, color: '#aaa', textDecorationLine: 'line-through'},
  badge: {backgroundColor: '#e8f5e9', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4},
  badgeText: {color: '#2e7d32', fontSize: 12, fontWeight: '600'},
  ratingRow: {flexDirection: 'row', justifyContent: 'space-between', marginTop: 10},
  rating: {fontSize: 14, color: '#555'},
  stock: {fontSize: 14, color: '#555'},
  sectionTitle: {fontSize: 16, fontWeight: '600', marginTop: 20, marginBottom: 8},
  description: {fontSize: 14, color: '#555', lineHeight: 22},
  footer: {
    padding: 16,
    paddingBottom: 32,
    borderTopWidth: 0.5,
    borderTopColor: '#eee',
    backgroundColor: '#fff',
  },
  addBtn: {
    backgroundColor: '#6C63FF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  addBtnDisabled: {backgroundColor: '#ccc'},
  addBtnText: {color: '#fff', fontSize: 16, fontWeight: '700'},
  inCartRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f0eeff',
    borderRadius: 12,
    padding: 14,
  },
  inCartText: {fontSize: 15, color: '#6C63FF', fontWeight: '600'},
  goCartBtn: {
    backgroundColor: '#6C63FF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  goCartText: {color: '#fff', fontWeight: '600'},
});
