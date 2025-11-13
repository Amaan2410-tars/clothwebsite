import React from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';

export default function ProductListScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { category } = route.params as { category?: string };

  const products = [
    { id: '1', title: 'Product 1', price: 599 },
    { id: '2', title: 'Product 2', price: 799 },
    { id: '3', title: 'Product 3', price: 999 },
  ];

  return (
    <View style={styles.container}>
      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.productItem}
            onPress={() => navigation.navigate('ProductDetail', { id: item.id } as never)}
          >
            <View style={styles.productImagePlaceholder} />
            <Text style={styles.productTitle}>{item.title}</Text>
            <Text style={styles.productPrice}>₹{item.price}</Text>
          </TouchableOpacity>
        )}
        numColumns={2}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  list: {
    padding: 8,
  },
  productItem: {
    flex: 1,
    margin: 8,
    backgroundColor: '#fff',
    borderRadius: 8,
    overflow: 'hidden',
  },
  productImagePlaceholder: {
    width: '100%',
    height: 150,
    backgroundColor: '#e5e7eb',
  },
  productTitle: {
    padding: 8,
    fontSize: 14,
  },
  productPrice: {
    paddingHorizontal: 8,
    paddingBottom: 8,
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ef4444',
  },
});

