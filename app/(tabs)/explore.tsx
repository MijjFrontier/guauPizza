import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useApp, Product } from '../context';

export default function MenuScreen() {
  const { products, productsLoading, cart } = useApp();
  const router = useRouter();
  const { category: initialCategory } = useLocalSearchParams<{ category?: string }>();

  const [selectedCategory, setSelectedCategory] = useState<string>('todas');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'recommended' | 'priceAsc' | 'priceDesc'>('recommended');

  useEffect(() => {
    if (initialCategory) {
      setSelectedCategory(initialCategory);
    }
  }, [initialCategory]);

  const categories = [
    { id: 'todas', name: 'Todas' },
    { id: 'pizzas', name: 'Pizzas' },
    { id: 'combos', name: 'Combos' },
    { id: 'entradas', name: 'Entradas' },
    { id: 'bebidas', name: 'Bebidas' },
    { id: 'postres', name: 'Postres' },
    { id: 'promociones', name: 'Promos' },
  ];

  let filtered = products.filter((p) => p.active !== false);

  if (selectedCategory !== 'todas') {
    filtered = filtered.filter((p) => p.category === selectedCategory);
  }

  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(
      (p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
    );
  }

  if (sortBy === 'priceAsc') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sortBy === 'priceDesc') {
    filtered.sort((a, b) => b.price - a.price);
  }

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Top Bar */}
      <View style={styles.topHeader}>
        <Text style={styles.headerTitle}>Menú Guau! Pizza</Text>
        <TouchableOpacity
          style={styles.cartIconCircle}
          onPress={() => router.push('/(tabs)/cart')}
        >
          <MaterialIcons name="shopping-cart" size={22} color="#aa3000" />
          {totalCartItems > 0 && (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{totalCartItems}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Search Input */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <MaterialIcons name="search" size={22} color="#916f65" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar pizza, bocados, refrescos..."
            placeholderTextColor="#916f65"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <MaterialIcons name="close" size={20} color="#916f65" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Category Horizontal Filters */}
      <View style={styles.categoriesWrapper}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriesScroll}>
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <TouchableOpacity
                key={cat.id}
                style={[styles.categoryChip, isSelected && styles.categoryChipSelected]}
                onPress={() => setSelectedCategory(cat.id)}
              >
                <Text style={[styles.categoryChipText, isSelected && styles.categoryChipTextSelected]}>
                  {cat.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Sort & Results Summary */}
      <View style={styles.subHeader}>
        <Text style={styles.resultsText}>
          {filtered.length} {filtered.length === 1 ? 'producto' : 'productos'}
        </Text>
        <TouchableOpacity
          style={styles.sortBtn}
          onPress={() => {
            if (sortBy === 'recommended') setSortBy('priceAsc');
            else if (sortBy === 'priceAsc') setSortBy('priceDesc');
            else setSortBy('recommended');
          }}
        >
          <MaterialIcons name="sort" size={18} color="#aa3000" />
          <Text style={styles.sortBtnText}>
            {sortBy === 'recommended'
              ? 'Destacados'
              : sortBy === 'priceAsc'
              ? 'Precio: menor'
              : 'Precio: mayor'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Product List */}
      {productsLoading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#aa3000" />
          <Text style={styles.loaderText}>Cargando menú delicioso...</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.productList} showsVerticalScrollIndicator={false}>
          {filtered.length === 0 ? (
            <View style={styles.emptyContainer}>
              <MaterialIcons name="local-pizza" size={48} color="#916f65" />
              <Text style={styles.emptyTitle}>No encontramos productos</Text>
              <Text style={styles.emptySubtitle}>Intenta buscar con otro término o categoría.</Text>
            </View>
          ) : (
            filtered.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.card}
                activeOpacity={0.9}
                onPress={() => router.push({ pathname: '/detail', params: { id: item.id } })}
              >
                <View style={styles.imageWrapper}>
                  <Image source={{ uri: item.image }} style={styles.cardImage} contentFit="cover" />
                  <View style={styles.catBadge}>
                    <Text style={styles.catBadgeText}>{item.category.toUpperCase()}</Text>
                  </View>
                </View>

                <View style={styles.cardInfo}>
                  <View>
                    <Text style={styles.cardTitle}>{item.name}</Text>
                    <Text style={styles.cardDescription} numberOfLines={2}>
                      {item.description}
                    </Text>
                  </View>

                  <View style={styles.priceRow}>
                    <View>
                      <Text style={styles.priceLabel}>Desde</Text>
                      <Text style={styles.priceValue}>S/ {item.price.toFixed(2)}</Text>
                    </View>

                    <TouchableOpacity
                      style={styles.selectBtn}
                      onPress={() => router.push({ pathname: '/detail', params: { id: item.id } })}
                    >
                      <Text style={styles.selectBtnText}>Personalizar</Text>
                      <MaterialIcons name="chevron-right" size={18} color="#ffffff" />
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'android' ? 12 : 6,
    paddingBottom: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#edeeef',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#aa3000',
  },
  cartIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ffdbd0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cartBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: '#b6171e',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  cartBadgeText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '800',
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 8,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    paddingHorizontal: 14,
    height: 48,
    borderWidth: 1,
    borderColor: '#e1e3e4',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#191c1d',
  },
  categoriesWrapper: {
    paddingVertical: 8,
  },
  categoriesScroll: {
    paddingHorizontal: 20,
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e1e3e4',
  },
  categoryChipSelected: {
    backgroundColor: '#aa3000',
    borderColor: '#aa3000',
  },
  categoryChipText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#5c4037',
  },
  categoryChipTextSelected: {
    color: '#ffffff',
    fontWeight: '700',
  },
  subHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  resultsText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#5c4037',
  },
  sortBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  sortBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#aa3000',
  },
  productList: {
    paddingHorizontal: 20,
    paddingBottom: 100,
    gap: 16,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loaderText: {
    marginTop: 12,
    color: '#5c4037',
    fontSize: 14,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#191c1d',
    marginTop: 12,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#5c4037',
    marginTop: 4,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#edeeef',
    shadowColor: '#201000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  imageWrapper: {
    height: 170,
    width: '100%',
    position: 'relative',
    backgroundColor: '#f3f4f5',
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  catBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: '#aa3000',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  catBadgeText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  cardInfo: {
    padding: 16,
    justifyContent: 'space-between',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#191c1d',
    marginBottom: 4,
  },
  cardDescription: {
    fontSize: 13,
    color: '#5c4037',
    lineHeight: 18,
    marginBottom: 14,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#f3f4f5',
    paddingTop: 12,
  },
  priceLabel: {
    fontSize: 11,
    color: '#5c4037',
    fontWeight: '600',
  },
  priceValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#aa3000',
  },
  selectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#aa3000',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    gap: 4,
  },
  selectBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
});
