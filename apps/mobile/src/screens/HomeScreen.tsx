import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

export default function HomeScreen() {
  const navigation = useNavigation();

  return (
    <ScrollView style={styles.container}>
      {/* Hero Section */}
      <View style={styles.hero}>
        <Text style={styles.heroTitle}>
          Restock essentials for your little one
        </Text>
        <Text style={styles.heroSubtitle}>
          Quick delivery, trusted brands
        </Text>
        <TouchableOpacity
          style={styles.ctaButton}
          onPress={() => navigation.navigate('ProductList' as never)}
        >
          <Text style={styles.ctaButtonText}>Shop Now</Text>
        </TouchableOpacity>
      </View>

      {/* Categories */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Shop by Category</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {['Clothing', 'Diapering', 'Feeding', 'Toys', 'Nursery'].map(
            (category) => (
              <TouchableOpacity
                key={category}
                style={styles.categoryCard}
                onPress={() =>
                  navigation.navigate('ProductList', { category } as never)
                }
              >
                <Text style={styles.categoryText}>{category}</Text>
              </TouchableOpacity>
            )
          )}
        </ScrollView>
      </View>

      {/* Featured Products */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Top Deals</Text>
        <View style={styles.productGrid}>
          {[1, 2, 3, 4].map((item) => (
            <TouchableOpacity
              key={item}
              style={styles.productCard}
              onPress={() => navigation.navigate('ProductDetail' as never)}
            >
              <View style={styles.productImagePlaceholder}>
                <Text style={styles.productImageText}>Product {item}</Text>
              </View>
              <Text style={styles.productTitle} numberOfLines={2}>
                Product Name {item}
              </Text>
              <Text style={styles.productPrice}>₹599</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  hero: {
    backgroundColor: '#ef4444',
    padding: 24,
    alignItems: 'center',
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 16,
    color: '#fff',
    textAlign: 'center',
    marginBottom: 24,
  },
  ctaButton: {
    backgroundColor: '#fff',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 8,
  },
  ctaButtonText: {
    color: '#ef4444',
    fontSize: 16,
    fontWeight: '600',
  },
  section: {
    padding: 16,
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  categoryCard: {
    backgroundColor: '#fff',
    padding: 16,
    marginRight: 12,
    borderRadius: 8,
    minWidth: 100,
    alignItems: 'center',
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '500',
  },
  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  productCard: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 16,
    overflow: 'hidden',
  },
  productImagePlaceholder: {
    width: '100%',
    height: 150,
    backgroundColor: '#e5e7eb',
    justifyContent: 'center',
    alignItems: 'center',
  },
  productImageText: {
    color: '#9ca3af',
  },
  productTitle: {
    padding: 8,
    fontSize: 14,
    fontWeight: '500',
  },
  productPrice: {
    paddingHorizontal: 8,
    paddingBottom: 8,
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ef4444',
  },
});

