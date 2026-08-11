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
  Alert,
} from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useApp } from '../context';

export default function CartScreen() {
  const {
    cart,
    removeFromCart,
    updateCartItemQuantity,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
  } = useApp();
  const router = useRouter();

  const [couponCode, setCouponCode] = useState('');

  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  let discount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.discountPercent) {
      discount = (subtotal * appliedCoupon.discountPercent) / 100;
    } else if (appliedCoupon.discountAmount) {
      discount = appliedCoupon.discountAmount;
    }
  }

  const deliveryFee = 5.00;
  const total = Math.max(0, subtotal + deliveryFee - discount);

  const handleApplyCoupon = () => {
    if (!couponCode.trim()) return;
    const res = applyCoupon(couponCode);
    if (res.success) {
      Alert.alert('¡Éxito!', res.message);
      setCouponCode('');
    } else {
      Alert.alert('Atención', res.message);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Top Bar */}
      <View style={styles.topHeader}>
        <Text style={styles.headerTitle}>Mi Carrito</Text>
        <Text style={styles.itemCountText}>
          {cart.reduce((sum, i) => sum + i.quantity, 0)} items
        </Text>
      </View>

      {cart.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconCircle}>
            <MaterialIcons name="shopping-cart-checkout" size={54} color="#aa3000" />
          </View>
          <Text style={styles.emptyTitle}>Tu carrito está vacío</Text>
          <Text style={styles.emptySubtitle}>
            ¡Añade tus pizzas favoritas y disfruta del mejor sabor artesanal!
          </Text>
          <TouchableOpacity
            style={styles.exploreBtn}
            onPress={() => router.push('/(tabs)/explore')}
          >
            <Text style={styles.exploreBtnText}>Ir al Menú</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            {/* Lista de Items */}
            <View style={styles.itemsList}>
              {cart.map((item) => (
                <View key={item.cartItemId} style={styles.itemCard}>
                  <Image source={{ uri: item.product.image }} style={styles.itemImage} contentFit="cover" />

                  <View style={styles.itemInfo}>
                    <View style={styles.itemHeaderRow}>
                      <Text style={styles.itemName}>{item.product.name}</Text>
                      <TouchableOpacity onPress={() => removeFromCart(item.cartItemId)}>
                        <MaterialIcons name="close" size={20} color="#916f65" />
                      </TouchableOpacity>
                    </View>

                    <Text style={styles.itemSpecs}>
                      Tamaño: <Text style={styles.specBold}>{item.size}</Text> | Masa:{' '}
                      <Text style={styles.specBold}>{item.crust}</Text>
                    </Text>

                    {item.extras.length > 0 && (
                      <Text style={styles.itemExtrasText}>
                        Extras: {item.extras.map((e) => e.name).join(', ')}
                      </Text>
                    )}

                    {item.notes ? (
                      <Text style={styles.itemNotesText}>Obs: "{item.notes}"</Text>
                    ) : null}

                    <View style={styles.itemPriceRow}>
                      <Text style={styles.itemPrice}>
                        S/ {(item.unitPrice * item.quantity).toFixed(2)}
                      </Text>

                      {/* Quantity Stepper */}
                      <View style={styles.stepperContainer}>
                        <TouchableOpacity
                          style={styles.stepperBtn}
                          onPress={() => updateCartItemQuantity(item.cartItemId, item.quantity - 1)}
                        >
                          <MaterialIcons name="remove" size={16} color="#aa3000" />
                        </TouchableOpacity>
                        <Text style={styles.quantityText}>{item.quantity}</Text>
                        <TouchableOpacity
                          style={styles.stepperBtn}
                          onPress={() => updateCartItemQuantity(item.cartItemId, item.quantity + 1)}
                        >
                          <MaterialIcons name="add" size={16} color="#aa3000" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                </View>
              ))}
            </View>

            {/* Cupón de Descuento */}
            <View style={styles.couponSection}>
              <Text style={styles.sectionTitle}>Código de Descuento</Text>
              {appliedCoupon ? (
                <View style={styles.appliedCouponCard}>
                  <View style={styles.appliedCouponLeft}>
                    <MaterialIcons name="local-offer" size={20} color="#aa3000" />
                    <View>
                      <Text style={styles.appliedCouponCode}>{appliedCoupon.code}</Text>
                      <Text style={styles.appliedCouponDesc}>{appliedCoupon.description}</Text>
                    </View>
                  </View>
                  <TouchableOpacity onPress={removeCoupon}>
                    <Text style={styles.removeCouponText}>Quitar</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.couponRow}>
                  <TextInput
                    style={styles.couponInput}
                    placeholder="Ej. GUAU10 (10% OFF)"
                    placeholderTextColor="#916f65"
                    value={couponCode}
                    onChangeText={setCouponCode}
                    autoCapitalize="characters"
                  />
                  <TouchableOpacity style={styles.applyCouponBtn} onPress={handleApplyCoupon}>
                    <Text style={styles.applyCouponText}>Aplicar</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {/* Resumen de Pago */}
            <View style={styles.summarySection}>
              <Text style={styles.sectionTitle}>Resumen de Pago</Text>

              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Subtotal</Text>
                <Text style={styles.summaryValue}>S/ {subtotal.toFixed(2)}</Text>
              </View>

              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Costo de Delivery Estimado</Text>
                <Text style={styles.summaryValue}>S/ {deliveryFee.toFixed(2)}</Text>
              </View>

              {appliedCoupon && (
                <View style={styles.summaryRow}>
                  <Text style={[styles.summaryLabel, { color: '#aa3000' }]}>
                    Descuento ({appliedCoupon.code})
                  </Text>
                  <Text style={[styles.summaryValue, { color: '#aa3000' }]}>
                    - S/ {discount.toFixed(2)}
                  </Text>
                </View>
              )}

              <View style={styles.divider} />

              <View style={styles.summaryRow}>
                <Text style={styles.totalLabel}>Total Final</Text>
                <Text style={styles.totalValue}>S/ {total.toFixed(2)}</Text>
              </View>
            </View>
          </ScrollView>

          {/* Sticky Checkout Button posicionado sobre el Navbar */}
          <View style={styles.stickyFooter}>
            <TouchableOpacity
              style={styles.checkoutBtn}
              activeOpacity={0.88}
              onPress={() => router.push('/checkout')}
            >
              <Text style={styles.checkoutBtnText}>Continuar con el pedido</Text>
              <Text style={styles.checkoutBtnPrice}>S/ {total.toFixed(2)}</Text>
              <MaterialIcons name="arrow-forward" size={20} color="#ffffff" />
            </TouchableOpacity>
          </View>
        </>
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
  itemCountText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#5c4037',
  },
  scrollContent: {
    paddingBottom: 160,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  emptyIconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#ffdbd0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#191c1d',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#5c4037',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  exploreBtn: {
    backgroundColor: '#aa3000',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 20,
  },
  exploreBtnText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  itemsList: {
    gap: 14,
    marginBottom: 20,
  },
  itemCard: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 12,
    borderWidth: 1,
    borderColor: '#edeeef',
    gap: 12,
  },
  itemImage: {
    width: 85,
    height: 85,
    borderRadius: 14,
  },
  itemInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  itemHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  itemName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#191c1d',
    flex: 1,
  },
  itemSpecs: {
    fontSize: 12,
    color: '#5c4037',
    marginTop: 2,
  },
  specBold: {
    fontWeight: '700',
    color: '#aa3000',
  },
  itemExtrasText: {
    fontSize: 11,
    color: '#5c4037',
    marginTop: 2,
  },
  itemNotesText: {
    fontSize: 11,
    color: '#7b5500',
    fontStyle: 'italic',
    marginTop: 2,
  },
  itemPriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: '800',
    color: '#aa3000',
  },
  stepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffdbd0',
    borderRadius: 14,
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  stepperBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#aa3000',
    paddingHorizontal: 10,
  },
  couponSection: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#edeeef',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#191c1d',
    marginBottom: 12,
  },
  couponRow: {
    flexDirection: 'row',
    gap: 8,
  },
  couponInput: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e1e3e4',
    borderRadius: 14,
    paddingHorizontal: 12,
    fontSize: 14,
    color: '#191c1d',
    height: 46,
  },
  applyCouponBtn: {
    backgroundColor: '#aa3000',
    paddingHorizontal: 16,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  applyCouponText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 14,
  },
  appliedCouponCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffdbd0',
    padding: 12,
    borderRadius: 14,
  },
  appliedCouponLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  appliedCouponCode: {
    fontSize: 14,
    fontWeight: '800',
    color: '#aa3000',
  },
  appliedCouponDesc: {
    fontSize: 11,
    color: '#5c4037',
  },
  removeCouponText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#b6171e',
  },
  summarySection: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#edeeef',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#5c4037',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#191c1d',
  },
  divider: {
    height: 1,
    backgroundColor: '#edeeef',
    marginVertical: 10,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '800',
    color: '#191c1d',
  },
  totalValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#aa3000',
  },
  stickyFooter: {
    position: 'absolute',
    bottom: 64,
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#edeeef',
    shadowColor: '#201000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 4,
  },
  checkoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#aa3000',
    borderRadius: 20,
    paddingHorizontal: 20,
    height: 52,
  },
  checkoutBtnText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  checkoutBtnPrice: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '800',
  },
});
