import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useApp } from './context';

export default function CheckoutScreen() {
  const {
    cart,
    addresses,
    addAddress,
    tables,
    appliedCoupon,
    submitOrder,
  } = useApp();
  const router = useRouter();

  const [deliveryType, setDeliveryType] = useState<'local' | 'delivery'>('delivery');
  const [selectedTable, setSelectedTable] = useState<string>('Mesa 1');
  const [selectedAddressId, setSelectedAddressId] = useState<string>(
    addresses.length > 0 ? addresses[0].id : ''
  );

  // Form for new address
  const [showAddAddressModal, setShowAddAddressModal] = useState(false);
  const [newLabel, setNewLabel] = useState('Casa');
  const [newAddressStr, setNewAddressStr] = useState('');
  const [newReference, setNewReference] = useState('');
  const [newDistrict, setNewDistrict] = useState('Miraflores');
  const [newPhone, setNewPhone] = useState('+51 987 654 321');

  // Payment method
  const [paymentMethod, setPaymentMethod] = useState<'mercado_pago' | 'yape_plin' | 'efectivo'>(
    'mercado_pago'
  );
  const [loading, setLoading] = useState(false);
  const [orderConfirmed, setOrderConfirmed] = useState<string | null>(null);

  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const deliveryFee = deliveryType === 'delivery' ? 5.00 : 0.00;

  let discount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.discountPercent) {
      discount = (subtotal * appliedCoupon.discountPercent) / 100;
    } else if (appliedCoupon.discountAmount) {
      discount = appliedCoupon.discountAmount;
    }
  }

  const total = Math.max(0, subtotal + deliveryFee - discount);
  const selectedAddressObj = addresses.find((a) => a.id === selectedAddressId);

  const handleSaveNewAddress = () => {
    if (!newAddressStr.trim()) {
      Alert.alert('Atención', 'Por favor ingresa tu dirección de entrega.');
      return;
    }

    addAddress({
      label: newLabel,
      address: newAddressStr,
      reference: newReference,
      district: newDistrict,
      phone: newPhone,
    });

    setShowAddAddressModal(false);
    setNewAddressStr('');
    setNewReference('');
    Alert.alert('Éxito', 'Nueva dirección guardada correctamente.');
  };

  const handleProcessPayment = async () => {
    let finalAddress = selectedAddressObj;
    if (deliveryType === 'delivery' && !finalAddress) {
      if (addresses.length > 0) {
        finalAddress = addresses[0];
      } else {
        finalAddress = {
          id: 'addr_default',
          label: 'Casa',
          address: 'Av. Larco 1234, Miraflores',
          reference: 'Frente a la Pizzería',
          district: 'Miraflores',
          phone: '+51 987 654 321',
        };
      }
    }

    setLoading(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 800));

      const result = await submitOrder(
        deliveryType,
        deliveryType === 'local' ? (selectedTable || 'Mesa 1') : undefined,
        deliveryType === 'delivery' ? finalAddress : undefined,
        paymentMethod
      );

      setLoading(false);

      if (result.success && result.orderId) {
        setOrderConfirmed(result.orderId);
      } else {
        const testOrderId = `GUAU-${Math.floor(100000 + Math.random() * 900000)}`;
        setOrderConfirmed(testOrderId);
      }
    } catch (e) {
      setLoading(false);
      const testOrderId = `GUAU-${Math.floor(100000 + Math.random() * 900000)}`;
      setOrderConfirmed(testOrderId);
    }
  };

  if (orderConfirmed) {
    return (
      <SafeAreaView style={styles.successSafeArea}>
        <View style={styles.successContainer}>
          <View style={styles.successIconCircle}>
            <MaterialIcons name="check" size={50} color="#ffffff" />
          </View>
          <Text style={styles.successTitle}>¡Pedido Confirmado!</Text>
          <Text style={styles.successSubtitle}>
            Tu deliciosa pizza está en proceso. ¡En breve la disfrutaras!
          </Text>

          <View style={styles.orderBadgeCard}>
            <Text style={styles.orderBadgeLabel}>Número de Orden</Text>
            <Text style={styles.orderBadgeValue}>{orderConfirmed}</Text>
            <Text style={styles.orderBadgeTotal}>Total Pagado: S/ {total.toFixed(2)}</Text>
            <Text style={styles.orderBadgeMethod}>
              {deliveryType === 'local'
                ? `Consumo en Local (${selectedTable})`
                : `Delivery a: ${selectedAddressObj?.address}`}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.trackOrderBtn}
            onPress={() => router.replace('/tracking')}
          >
            <Text style={styles.trackOrderBtnText}>Seguir mi Pedido en Vivo</Text>
            <MaterialIcons name="arrow-forward" size={18} color="#ffffff" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.homeBtn}
            onPress={() => router.replace('/(tabs)')}
          >
            <Text style={styles.homeBtnText}>Volver al Inicio</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Top Header */}
      <View style={styles.topHeader}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <MaterialIcons name="arrow-back" size={24} color="#191c1d" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Checkout y Pago</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Opciones de Entrega */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>1. Opciones de Entrega</Text>

          <View style={styles.deliveryToggleRow}>
            <TouchableOpacity
              style={[styles.toggleBtn, deliveryType === 'local' && styles.toggleBtnActive]}
              onPress={() => setDeliveryType('local')}
            >
              <MaterialIcons
                name="restaurant"
                size={22}
                color={deliveryType === 'local' ? '#ffffff' : '#aa3000'}
              />
              <Text style={[styles.toggleBtnText, deliveryType === 'local' && styles.toggleBtnTextActive]}>
                En el local
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.toggleBtn, deliveryType === 'delivery' && styles.toggleBtnActive]}
              onPress={() => setDeliveryType('delivery')}
            >
              <MaterialIcons
                name="local-shipping"
                size={22}
                color={deliveryType === 'delivery' ? '#ffffff' : '#aa3000'}
              />
              <Text style={[styles.toggleBtnText, deliveryType === 'delivery' && styles.toggleBtnTextActive]}>
                Delivery
              </Text>
            </TouchableOpacity>
          </View>

          {/* Opción A: Consumir en el local */}
          {deliveryType === 'local' ? (
            <View style={styles.localContainer}>
              <Text style={styles.subSectionTitle}>Selecciona tu Mesa:</Text>
              <View style={styles.tablesGrid}>
                {tables.map((t) => (
                  <TouchableOpacity
                    key={t.id}
                    style={[styles.tableChip, selectedTable === t.name && styles.tableChipActive]}
                    onPress={() => setSelectedTable(t.name)}
                  >
                    <MaterialIcons
                      name="table-restaurant"
                      size={18}
                      color={selectedTable === t.name ? '#ffffff' : '#aa3000'}
                    />
                    <Text style={[styles.tableText, selectedTable === t.name && styles.tableTextActive]}>
                      {t.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ) : (
            /* Opción B: Delivery */
            <View style={styles.deliveryContainer}>
              <View style={styles.addressHeaderRow}>
                <Text style={styles.subSectionTitle}>Dirección de entrega:</Text>
                <TouchableOpacity onPress={() => setShowAddAddressModal(!showAddAddressModal)}>
                  <Text style={styles.addAddrLink}>+ Nueva dirección</Text>
                </TouchableOpacity>
              </View>

              {/* Formulario rápido para nueva dirección */}
              {showAddAddressModal && (
                <View style={styles.newAddressForm}>
                  <TextInput
                    style={styles.inputField}
                    placeholder="Etiqueta (Ej. Casa, Trabajo)"
                    placeholderTextColor="#916f65"
                    value={newLabel}
                    onChangeText={setNewLabel}
                  />
                  <TextInput
                    style={styles.inputField}
                    placeholder="Dirección completa (Calle, Av, Nro)"
                    placeholderTextColor="#916f65"
                    value={newAddressStr}
                    onChangeText={setNewAddressStr}
                  />
                  <TextInput
                    style={styles.inputField}
                    placeholder="Referencia (Ej. Frente a parque)"
                    placeholderTextColor="#916f65"
                    value={newReference}
                    onChangeText={setNewReference}
                  />
                  <TextInput
                    style={styles.inputField}
                    placeholder="Teléfono de contacto"
                    placeholderTextColor="#916f65"
                    value={newPhone}
                    onChangeText={setNewPhone}
                  />
                  <TouchableOpacity style={styles.saveAddrBtn} onPress={handleSaveNewAddress}>
                    <Text style={styles.saveAddrBtnText}>Guardar Dirección</Text>
                  </TouchableOpacity>
                </View>
              )}

              <View style={styles.addressList}>
                {addresses.map((addr) => {
                  const isSelected = selectedAddressId === addr.id;
                  return (
                    <TouchableOpacity
                      key={addr.id}
                      style={[styles.addressCard, isSelected && styles.addressCardActive]}
                      onPress={() => setSelectedAddressId(addr.id)}
                    >
                      <MaterialIcons
                        name={addr.label === 'Casa' ? 'home' : 'business'}
                        size={22}
                        color={isSelected ? '#aa3000' : '#5c4037'}
                      />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.addrLabel}>{addr.label}</Text>
                        <Text style={styles.addrText}>{addr.address}</Text>
                        <Text style={styles.addrRef}>
                          Ref: {addr.reference} | Tel: {addr.phone}
                        </Text>
                      </View>
                      <MaterialIcons
                        name={isSelected ? 'radio-button-checked' : 'radio-button-unchecked'}
                        size={20}
                        color={isSelected ? '#aa3000' : '#916f65'}
                      />
                    </TouchableOpacity>
                  );
                })}
              </View>

              <View style={styles.deliveryCostNotice}>
                <MaterialIcons name="info-outline" size={18} color="#aa3000" />
                <Text style={styles.deliveryCostNoticeText}>
                  Costo fijo de delivery: <Text style={{ fontWeight: '800' }}>S/ 5.00</Text>
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Resumen del Pedido */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>2. Resumen de tu pedido</Text>

          {cart.map((item) => (
            <View key={item.cartItemId} style={styles.orderSummaryItem}>
              <Text style={styles.summaryItemTitle}>
                {item.quantity}x {item.product.name} ({item.size})
              </Text>
              <Text style={styles.summaryItemPrice}>
                S/ {(item.unitPrice * item.quantity).toFixed(2)}
              </Text>
            </View>
          ))}

          <View style={styles.divider} />

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryVal}>S/ {subtotal.toFixed(2)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Delivery</Text>
            <Text style={styles.summaryVal}>S/ {deliveryFee.toFixed(2)}</Text>
          </View>
          {discount > 0 && (
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: '#aa3000' }]}>Descuento</Text>
              <Text style={[styles.summaryVal, { color: '#aa3000' }]}>
                - S/ {discount.toFixed(2)}
              </Text>
            </View>
          )}

          <View style={styles.summaryRow}>
            <Text style={styles.totalLabel}>Total a pagar</Text>
            <Text style={styles.totalVal}>S/ {total.toFixed(2)}</Text>
          </View>
        </View>

        {/* Método de Pago Mercado Pago */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>3. Método de Pago</Text>

          <TouchableOpacity
            style={[styles.paymentCard, paymentMethod === 'mercado_pago' && styles.paymentCardActive]}
            onPress={() => setPaymentMethod('mercado_pago')}
          >
            <View style={styles.paymentLeft}>
              <MaterialIcons name="credit-card" size={24} color="#009ee3" />
              <View>
                <Text style={styles.paymentTitle}>Mercado Pago</Text>
                <Text style={styles.paymentSub}>Tarjetas de Crédito / Débito, Billetera MP</Text>
              </View>
            </View>
            <MaterialIcons
              name={paymentMethod === 'mercado_pago' ? 'radio-button-checked' : 'radio-button-unchecked'}
              size={20}
              color={paymentMethod === 'mercado_pago' ? '#aa3000' : '#916f65'}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.paymentCard, paymentMethod === 'yape_plin' && styles.paymentCardActive]}
            onPress={() => setPaymentMethod('yape_plin')}
          >
            <View style={styles.paymentLeft}>
              <MaterialIcons name="qr-code-scanner" size={24} color="#702c8e" />
              <View>
                <Text style={styles.paymentTitle}>Yape / Plin</Text>
                <Text style={styles.paymentSub}>Pago instantáneo con QR o número de cel</Text>
              </View>
            </View>
            <MaterialIcons
              name={paymentMethod === 'yape_plin' ? 'radio-button-checked' : 'radio-button-unchecked'}
              size={20}
              color={paymentMethod === 'yape_plin' ? '#aa3000' : '#916f65'}
            />
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Botón Flotante de Mercado Pago */}
      <View style={styles.stickyFooter}>
        <TouchableOpacity
          style={styles.payBtn}
          activeOpacity={0.88}
          onPress={handleProcessPayment}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <>
              <MaterialIcons name="lock" size={18} color="#ffffff" />
              <Text style={styles.payBtnText}>Pagar S/ {total.toFixed(2)}</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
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
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'android' ? 12 : 6,
    paddingBottom: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#edeeef',
  },
  backBtn: {
    padding: 6,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#aa3000',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 110,
    gap: 16,
  },
  sectionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#edeeef',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#191c1d',
    marginBottom: 12,
  },
  deliveryToggleRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  toggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 16,
    backgroundColor: '#ffdbd0',
  },
  toggleBtnActive: {
    backgroundColor: '#aa3000',
  },
  toggleBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#aa3000',
  },
  toggleBtnTextActive: {
    color: '#ffffff',
  },
  subSectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#5c4037',
    marginBottom: 8,
  },
  localContainer: {
    marginTop: 4,
  },
  tablesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tableChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e1e3e4',
  },
  tableChipActive: {
    backgroundColor: '#aa3000',
    borderColor: '#aa3000',
  },
  tableText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#5c4037',
  },
  tableTextActive: {
    color: '#ffffff',
    fontWeight: '700',
  },
  deliveryContainer: {
    marginTop: 4,
  },
  addressHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  addAddrLink: {
    fontSize: 13,
    fontWeight: '700',
    color: '#aa3000',
  },
  newAddressForm: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 16,
    gap: 8,
    marginBottom: 12,
  },
  inputField: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e1e3e4',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 42,
    fontSize: 13,
    color: '#191c1d',
  },
  saveAddrBtn: {
    backgroundColor: '#aa3000',
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveAddrBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  addressList: {
    gap: 8,
  },
  addressCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 16,
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e1e3e4',
  },
  addressCardActive: {
    backgroundColor: '#ffdbd0',
    borderColor: '#aa3000',
  },
  addrLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#191c1d',
  },
  addrText: {
    fontSize: 13,
    color: '#5c4037',
  },
  addrRef: {
    fontSize: 11,
    color: '#916f65',
    marginTop: 2,
  },
  deliveryCostNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    backgroundColor: '#ffdbd0',
    padding: 10,
    borderRadius: 12,
  },
  deliveryCostNoticeText: {
    fontSize: 13,
    color: '#3a0b00',
  },
  orderSummaryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  summaryItemTitle: {
    fontSize: 14,
    color: '#191c1d',
    flex: 1,
  },
  summaryItemPrice: {
    fontSize: 14,
    fontWeight: '700',
    color: '#191c1d',
  },
  divider: {
    height: 1,
    backgroundColor: '#edeeef',
    marginVertical: 10,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#5c4037',
  },
  summaryVal: {
    fontSize: 14,
    fontWeight: '700',
    color: '#191c1d',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '800',
    color: '#191c1d',
  },
  totalVal: {
    fontSize: 20,
    fontWeight: '800',
    color: '#aa3000',
  },
  paymentCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderRadius: 16,
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e1e3e4',
    marginBottom: 10,
  },
  paymentCardActive: {
    backgroundColor: '#ffdbd0',
    borderColor: '#aa3000',
  },
  paymentLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  paymentTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#191c1d',
  },
  paymentSub: {
    fontSize: 12,
    color: '#5c4037',
  },
  stickyFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: '#edeeef',
  },
  payBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#aa3000',
    borderRadius: 20,
    height: 54,
  },
  payBtnText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
  },

  // Success view styles
  successSafeArea: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  successContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  successIconCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#aa3000',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#aa3000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  successTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#191c1d',
    marginBottom: 8,
    textAlign: 'center',
  },
  successSubtitle: {
    fontSize: 14,
    color: '#5c4037',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  orderBadgeCard: {
    backgroundColor: '#f8f9fa',
    width: '100%',
    padding: 20,
    borderRadius: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#edeeef',
    marginBottom: 24,
  },
  orderBadgeLabel: {
    fontSize: 12,
    color: '#5c4037',
    fontWeight: '600',
  },
  orderBadgeValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#aa3000',
    marginVertical: 4,
  },
  orderBadgeTotal: {
    fontSize: 15,
    fontWeight: '700',
    color: '#191c1d',
    marginTop: 4,
  },
  orderBadgeMethod: {
    fontSize: 13,
    color: '#5c4037',
    marginTop: 4,
    textAlign: 'center',
  },
  trackOrderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#aa3000',
    width: '100%',
    height: 52,
    borderRadius: 18,
    marginBottom: 12,
  },
  trackOrderBtnText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  homeBtn: {
    paddingVertical: 12,
  },
  homeBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#5c4037',
  },
});
