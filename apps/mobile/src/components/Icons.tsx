import React from 'react';
import { View, StyleSheet } from 'react-native';

export const HomeIcon = ({ color }: { color: string }) => (
  <View style={[styles.icon, { backgroundColor: color }]} />
);

export const CartIcon = ({ color }: { color: string }) => (
  <View style={[styles.icon, { backgroundColor: color }]} />
);

export const AccountIcon = ({ color }: { color: string }) => (
  <View style={[styles.icon, { backgroundColor: color }]} />
);

const styles = StyleSheet.create({
  icon: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
});

