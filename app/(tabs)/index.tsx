import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  Platform,
} from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useApp } from '../context';

export default function HomeScreen() {
  const { products, cart } = useApp();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  const cartItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const categories = [
    { id: 'pizzas', name: 'Pizzas', icon: 'local-pizza' },
    { id: 'combos', name: 'Combos', icon: 'fastfood' },
    { id: 'entradas', name: 'Entradas', icon: 'tapas' },
    { id: 'bebidas', name: 'Bebidas', icon: 'local-drink' },
    { id: 'postres', name: 'Postres', icon: 'icecream' },
    { id: 'promociones', name: 'Promos', icon: 'local-offer' },
  ];

  const featuredPizzas = products.filter((p) => p.category === 'pizzas' || p.popular);

  const filteredPizzas = searchQuery.trim()
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.description.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : featuredPizzas;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header Superior */}
        <View style={styles.header}>
          <View style={styles.logoRow}>
            <View style={styles.logoBadge}>
              <MaterialIcons name="local-pizza" size={24} color="#ffffff" />
            </View>
            <View>
              <Text style={styles.brandTitle}>Guau! Pizza</Text>
              <Text style={styles.brandTagline}>¡El sabor que te enamora!</Text>
            </View>
          </View>

          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.iconCircle}
              onPress={() => router.push('/(tabs)/cart')}
            >
              <MaterialIcons name="shopping-cart" size={22} color="#aa3000" />
              {cartItemsCount > 0 && (
                <View style={styles.cartBadge}>
                  <Text style={styles.cartBadgeText}>{cartItemsCount}</Text>
                </View>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.iconCircle}
              onPress={() => router.push('/(tabs)/profile')}
            >
              <MaterialIcons name="person" size={22} color="#aa3000" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Saludo & Buscador */}
        <View style={styles.greetingSection}>
          <Text style={styles.greetingTitle}>¡Hola, Amante de la Pizza! 🍕</Text>
          <Text style={styles.greetingSubtitle}>¿Qué se te antoja disfrutar hoy?</Text>

          <View style={styles.searchBar}>
            <MaterialIcons name="search" size={22} color="#916f65" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Buscar pizzas, entradas, bebidas..."
              placeholderTextColor="#916f65"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            <TouchableOpacity
              style={styles.filterBtn}
              onPress={() => router.push('/(tabs)/explore')}
            >
              <MaterialIcons name="tune" size={20} color="#aa3000" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Promo Banner Principal */}
        <View style={styles.promoCard}>
          <Image
            source={{
              uri: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&auto=format&fit=crop&q=80',
            }}
            style={styles.promoImage}
            contentFit="cover"
          />
          <View style={styles.promoGradientOverlay} />
          <View style={styles.promoContent}>
            <View style={styles.promoTag}>
              <Text style={styles.promoTagText}>PROMOCIÓN ESPECIAL</Text>
            </View>
            <Text style={styles.promoTitle}>¡2x1 en Pizzas Familiares!</Text>
            <Text style={styles.promoSubtitle}>
              Disfruta el doble de sabor artesanal por el precio de una. ¡Solo por hoy!
            </Text>
            <TouchableOpacity
              style={styles.promoActionBtn}
              onPress={() => router.push('/(tabs)/explore')}
            >
              <Text style={styles.promoActionText}>Pedir Ahora</Text>
              <MaterialIcons name="arrow-forward" size={16} color="#ffffff" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Categorías */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Categorías</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriesScroll}>
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                style={styles.categoryItem}
                onPress={() => router.push({ pathname: '/(tabs)/explore', params: { category: cat.id } })}
              >
                <View style={[styles.categoryIconCircle, cat.id === 'pizzas' && styles.categoryIconCircleActive]}>
                  <MaterialIcons
                    name={cat.icon as any}
                    size={28}
                    color={cat.id === 'pizzas' ? '#ffffff' : '#aa3000'}
                  />
                </View>
                <Text style={[styles.categoryLabel, cat.id === 'pizzas' && styles.categoryLabelActive]}>
                  {cat.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Pizzas Destacadas */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Pizzas Destacadas</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/explore')}>
              <Text style={styles.seeAllText}>Ver todas</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.cardsGrid}>
            {filteredPizzas.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.pizzaCard}
                activeOpacity={0.9}
                onPress={() => router.push({ pathname: '/detail', params: { id: item.id } })}
              >
                <View style={styles.pizzaImageContainer}>
                  <Image source={{ uri: item.image }} style={styles.pizzaImage} contentFit="cover" />
                  {item.popular && (
                    <View style={styles.popularBadge}>
                      <Text style={styles.popularBadgeText}>POPULAR</Text>
                    </View>
                  )}
                </View>

                <View style={styles.pizzaCardBody}>
                  <Text style={styles.pizzaTitle}>{item.name}</Text>
                  <Text style={styles.pizzaDescription} numberOfLines={2}>
                    {item.description}
                  </Text>

                  <View style={styles.pizzaPriceRow}>
                    <Text style={styles.pizzaPrice}>
                      S/ {item.price.toFixed(2)}
                    </Text>

                    <TouchableOpacity
                      style={styles.addBtn}
                      onPress={() => router.push({ pathname: '/detail', params: { id: item.id } })}
                    >
                      <MaterialIcons name="add" size={20} color="#ffffff" />
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Bento Grid Informativo */}
        <View style={styles.bentoGrid}>
          <View style={[styles.bentoCard, { backgroundColor: '#ffdeac' }]}>
            <MaterialIcons name="local-shipping" size={28} color="#7b5500" />
            <Text style={[styles.bentoTitle, { color: '#281900' }]}>Envío Rápido</Text>
            <Text style={[styles.bentoSubtitle, { color: '#604100' }]}>En 30 min a tu puerta</Text>
          </View>

          <View style={[styles.bentoCard, { backgroundColor: '#ffdad6' }]}>
            <MaterialIcons name="local-fire-department" size={28} color="#b6171e" />
            <Text style={[styles.bentoTitle, { color: '#410003' }]}>Recién Horneada</Text>
            <Text style={[styles.bentoSubtitle, { color: '#930010' }]}>Horno de piedra 400°C</Text>
          </View>

          <View style={[styles.bentoCard, { backgroundColor: '#ffdbd0' }]}>
            <MaterialIcons name="star" size={28} color="#aa3000" />
            <Text style={[styles.bentoTitle, { color: '#3a0b00' }]}>Calidad Premium</Text>
            <Text style={[styles.bentoSubtitle, { color: '#852400' }]}>100% Mozzarella real</Text>
          </View>

          <View style={[styles.bentoCard, { backgroundColor: '#e1e3e4' }]}>
            <MaterialIcons name="support-agent" size={28} color="#5c4037" />
            <Text style={[styles.bentoTitle, { color: '#191c1d' }]}>Soporte 24/7</Text>
            <Text style={[styles.bentoSubtitle, { color: '#5c4037' }]}>Atención personalizada</Text>
          </View>
        </View>

        {/* Footer Informativo */}
        <View style={styles.footer}>
          <View style={styles.footerBrandRow}>
            <View style={styles.footerLogoBadge}>
              <MaterialIcons name="local-pizza" size={20} color="#ffffff" />
            </View>
            <Text style={styles.footerBrandName}>Guau! Pizza</Text>
          </View>
          <Text style={styles.footerDescription}>
            La mejor pizzería artesanal de la ciudad. Crujiente, dorada y siempre apetecible.
          </Text>

          <View style={styles.footerContactList}>
            <View style={styles.footerContactItem}>
              <MaterialIcons name="call" size={16} color="#aa3000" />
              <Text style={styles.footerContactText}>+51 987 654 321</Text>
            </View>
            <View style={styles.footerContactItem}>
              <MaterialIcons name="email" size={16} color="#aa3000" />
              <Text style={styles.footerContactText}>hola@guaupizza.pe</Text>
            </View>
            <View style={styles.footerContactItem}>
              <MaterialIcons name="location-on" size={16} color="#aa3000" />
              <Text style={styles.footerContactText}>Av. Principal 123, Lima - Perú</Text>
            </View>
          </View>

          <Text style={styles.footerHoursTitle}>Horario de Atención</Text>
          <Text style={styles.footerHoursText}>Lunes a Domingo: 12:00 PM - 11:30 PM</Text>
        </View>
      </ScrollView>

      {/* Botón Flotante de Chat */}
      <TouchableOpacity
        style={styles.floatingChatBtn}
        activeOpacity={0.85}
        onPress={() => router.push('/chat')}
      >
        <MaterialIcons name="chat" size={28} color="#ffffff" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollContent: {
    paddingBottom: 110,
  },
  header: {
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
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#aa3000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#aa3000',
  },
  brandTagline: {
    fontSize: 11,
    color: '#5c4037',
    fontWeight: '600',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconCircle: {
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
  greetingSection: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
  },
  greetingTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#191c1d',
    marginBottom: 4,
  },
  greetingSubtitle: {
    fontSize: 15,
    color: '#5c4037',
    marginBottom: 16,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    paddingHorizontal: 14,
    height: 50,
    borderWidth: 1,
    borderColor: '#e1e3e4',
    shadowColor: '#201000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#191c1d',
  },
  filterBtn: {
    padding: 6,
    backgroundColor: '#ffdbd0',
    borderRadius: 10,
  },
  promoCard: {
    marginHorizontal: 20,
    marginVertical: 12,
    height: 180,
    borderRadius: 24,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#aa3000',
  },
  promoImage: {
    width: '100%',
    height: '100%',
  },
  promoGradientOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(170, 48, 0, 0.75)',
  },
  promoContent: {
    position: 'absolute',
    inset: 0,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  promoTag: {
    backgroundColor: '#b6171e',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 8,
  },
  promoTagText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  promoTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#ffffff',
    marginBottom: 4,
  },
  promoSubtitle: {
    fontSize: 13,
    color: '#ffdbd0',
    marginBottom: 12,
    maxWidth: '85%',
  },
  promoActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#da3433',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  promoActionText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  sectionContainer: {
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#191c1d',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingRight: 20,
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#aa3000',
  },
  categoriesScroll: {
    paddingHorizontal: 16,
    gap: 12,
  },
  categoryItem: {
    alignItems: 'center',
    width: 72,
  },
  categoryIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#e1e3e4',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  categoryIconCircleActive: {
    backgroundColor: '#aa3000',
    borderColor: '#aa3000',
  },
  categoryLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#5c4037',
    textAlign: 'center',
  },
  categoryLabelActive: {
    color: '#aa3000',
    fontWeight: '700',
  },
  cardsGrid: {
    paddingHorizontal: 20,
    gap: 14,
  },
  pizzaCard: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 12,
    borderWidth: 1,
    borderColor: '#edeeef',
    shadowColor: '#201000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
    gap: 12,
  },
  pizzaImageContainer: {
    width: 105,
    height: 105,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
  },
  pizzaImage: {
    width: '100%',
    height: '100%',
  },
  popularBadge: {
    position: 'absolute',
    top: 6,
    left: 6,
    backgroundColor: '#b6171e',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  popularBadgeText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '800',
  },
  pizzaCardBody: {
    flex: 1,
    justifyContent: 'space-between',
  },
  pizzaTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#191c1d',
    marginBottom: 2,
  },
  pizzaDescription: {
    fontSize: 13,
    color: '#5c4037',
    lineHeight: 18,
  },
  pizzaPriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  pizzaPrice: {
    fontSize: 18,
    fontWeight: '800',
    color: '#aa3000',
  },
  addBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#aa3000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bentoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    marginVertical: 24,
    gap: 12,
  },
  bentoCard: {
    width: '48%',
    borderRadius: 20,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bentoTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 6,
  },
  bentoSubtitle: {
    fontSize: 11,
    fontWeight: '500',
    marginTop: 2,
    textAlign: 'center',
  },
  footer: {
    backgroundColor: '#edeeef',
    paddingHorizontal: 20,
    paddingVertical: 24,
    marginHorizontal: 20,
    borderRadius: 24,
    marginTop: 8,
  },
  footerBrandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  footerLogoBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#aa3000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerBrandName: {
    fontSize: 18,
    fontWeight: '800',
    color: '#aa3000',
  },
  footerDescription: {
    fontSize: 13,
    color: '#5c4037',
    lineHeight: 18,
    marginBottom: 16,
  },
  footerContactList: {
    gap: 8,
    marginBottom: 16,
  },
  footerContactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  footerContactText: {
    fontSize: 13,
    color: '#191c1d',
    fontWeight: '600',
  },
  footerHoursTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#191c1d',
    marginBottom: 4,
  },
  footerHoursText: {
    fontSize: 13,
    color: '#5c4037',
  },
  floatingChatBtn: {
    position: 'absolute',
    bottom: 80,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#7b5500',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#201000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
});
