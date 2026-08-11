import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useApp, Order } from './context';

const STATUS_STEPS = [
  { key: 'pendiente', title: 'Pedido recibido', desc: 'El restaurante ha recibido tu pedido.' },
  { key: 'confirmado', title: 'Confirmado', desc: 'Tu pedido fue aceptado en cocina.' },
  { key: 'preparando', title: 'En preparación', desc: 'Nuestros pizzeros están horneando tu orden.' },
  { key: 'listo', title: 'Listo', desc: 'Tu pizza está caliente y empacada.' },
  { key: 'en_camino', title: 'En camino / Para mesa', desc: 'Tu pedido va rumbo a tu ubicación.' },
  { key: 'entregado', title: 'Entregado', desc: '¡Buen provecho! Pedido entregado con éxito.' },
];

export default function TrackingScreen() {
  const { orders, allOrders, ordersLoading } = useApp();
  const router = useRouter();

  const activeOrder = orders.length > 0 ? orders[0] : (allOrders.length > 0 ? allOrders[0] : null);

  const getStepIndex = (status: Order['status']) => {
    switch (status) {
      case 'pendiente':
        return 0;
      case 'confirmado':
        return 1;
      case 'preparando':
        return 2;
      case 'listo':
        return 3;
      case 'en_camino':
        return 4;
      case 'entregado':
        return 5;
      default:
        return 0;
    }
  };

  const currentStepIdx = activeOrder ? getStepIndex(activeOrder.status) : 0;

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Top Header */}
      <View style={styles.topHeader}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <MaterialIcons name="arrow-back" size={24} color="#191c1d" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Seguimiento de Pedido</Text>
        <View style={{ width: 40 }} />
      </View>

      {ordersLoading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#aa3000" />
          <Text style={styles.loaderText}>Buscando el estado de tu orden...</Text>
        </View>
      ) : !activeOrder ? (
        <View style={styles.emptyContainer}>
          <MaterialIcons name="receipt-long" size={60} color="#916f65" />
          <Text style={styles.emptyTitle}>No tienes pedidos activos</Text>
          <Text style={styles.emptySubtitle}>
            Realiza un pedido desde el menú para darle seguimiento en tiempo real.
          </Text>
          <TouchableOpacity style={styles.menuBtn} onPress={() => router.push('/(tabs)/explore')}>
            <Text style={styles.menuBtnText}>Ir a Pedir</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Card Resumen de la Orden */}
          <View style={styles.orderSummaryCard}>
            <View style={styles.orderHeaderRow}>
              <View>
                <Text style={styles.orderIdText}>Pedido #{activeOrder.id.slice(-6).toUpperCase()}</Text>
                <Text style={styles.orderDateText}>
                  {new Date(activeOrder.createdAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </Text>
              </View>
              <View style={styles.statusBadge}>
                <Text style={styles.statusBadgeText}>{activeOrder.status.toUpperCase()}</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.locationDetailRow}>
              <MaterialIcons
                name={activeOrder.deliveryType === 'local' ? 'restaurant' : 'location-on'}
                size={22}
                color="#aa3000"
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.locationTitle}>
                  {activeOrder.deliveryType === 'local'
                    ? `Consumo en Restaurante (${activeOrder.tableNumber || 'Mesa 1'})`
                    : `Entrega Delivery`}
                </Text>
                <Text style={styles.locationSub}>
                  {activeOrder.deliveryType === 'local'
                    ? 'Entregar directamente en la mesa'
                    : activeOrder.deliveryAddress?.address}
                </Text>
              </View>
            </View>
          </View>

          {/* Timeline Visual de Estados */}
          <View style={styles.timelineCard}>
            <Text style={styles.timelineSectionTitle}>Estado en Tiempo Real</Text>

            <View style={styles.timelineList}>
              {STATUS_STEPS.map((step, idx) => {
                const isDone = idx <= currentStepIdx;
                const isCurrent = idx === currentStepIdx;

                return (
                  <View key={step.key} style={styles.timelineRow}>
                    {/* Indicador Izquierdo */}
                    <View style={styles.leftCol}>
                      <View
                        style={[
                          styles.circleIndicator,
                          isDone && styles.circleDone,
                          isCurrent && styles.circleCurrent,
                        ]}
                      >
                        {isDone ? (
                          <MaterialIcons name="check" size={14} color="#ffffff" />
                        ) : (
                          <View style={styles.dotPending} />
                        )}
                      </View>
                      {idx < STATUS_STEPS.length - 1 && (
                        <View style={[styles.lineConnector, idx < currentStepIdx && styles.lineDone]} />
                      )}
                    </View>

                    {/* Texto del Paso */}
                    <View style={styles.rightCol}>
                      <Text style={[styles.stepTitle, isDone && styles.stepTitleDone, isCurrent && styles.stepTitleCurrent]}>
                        {step.title}
                      </Text>
                      <Text style={styles.stepDesc}>{step.desc}</Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>

          {/* Detalle de Productos Pedidos */}
          <View style={styles.itemsCard}>
            <Text style={styles.timelineSectionTitle}>Detalle de la Orden</Text>
            {activeOrder.items.map((item, index) => (
              <View key={index} style={styles.itemRow}>
                <Text style={styles.itemQuantity}>{item.quantity}x</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemTitle}>{item.name}</Text>
                  <Text style={styles.itemMeta}>
                    {item.size} | Masa: {item.crust}
                  </Text>
                  {item.extras && item.extras.length > 0 && (
                    <Text style={styles.itemExtras}>
                      Extras: {item.extras.map((e) => e.name).join(', ')}
                    </Text>
                  )}
                </View>
                <Text style={styles.itemPrice}>S/ {(item.price * item.quantity).toFixed(2)}</Text>
              </View>
            ))}

            <View style={styles.divider} />
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total Pagado</Text>
              <Text style={styles.totalValue}>S/ {activeOrder.total.toFixed(2)}</Text>
            </View>
          </View>

          {/* Botón de Chat de Soporte */}
          <TouchableOpacity
            style={styles.chatSupportBtn}
            onPress={() => router.push('/chat')}
          >
            <MaterialIcons name="chat" size={20} color="#ffffff" />
            <Text style={styles.chatSupportText}>Abrir Chat con la Pizzería</Text>
          </TouchableOpacity>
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
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loaderText: {
    marginTop: 12,
    fontSize: 14,
    color: '#5c4037',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#191c1d',
    marginTop: 12,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#5c4037',
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 20,
  },
  menuBtn: {
    backgroundColor: '#aa3000',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 16,
  },
  menuBtnText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 15,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 40,
    gap: 16,
  },
  orderSummaryCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#edeeef',
  },
  orderHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderIdText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#aa3000',
  },
  orderDateText: {
    fontSize: 12,
    color: '#5c4037',
    marginTop: 2,
  },
  statusBadge: {
    backgroundColor: '#ffdbd0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusBadgeText: {
    color: '#aa3000',
    fontSize: 11,
    fontWeight: '800',
  },
  divider: {
    height: 1,
    backgroundColor: '#edeeef',
    marginVertical: 12,
  },
  locationDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  locationTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#191c1d',
  },
  locationSub: {
    fontSize: 12,
    color: '#5c4037',
    marginTop: 2,
  },
  timelineCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#edeeef',
  },
  timelineSectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#191c1d',
    marginBottom: 16,
  },
  timelineList: {
    gap: 0,
  },
  timelineRow: {
    flexDirection: 'row',
    minHeight: 55,
  },
  leftCol: {
    alignItems: 'center',
    width: 30,
  },
  circleIndicator: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#e1e3e4',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  circleDone: {
    backgroundColor: '#aa3000',
  },
  circleCurrent: {
    backgroundColor: '#da3433',
    borderWidth: 3,
    borderColor: '#ffdbd0',
  },
  dotPending: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#916f65',
  },
  lineConnector: {
    width: 2,
    flex: 1,
    backgroundColor: '#e1e3e4',
    marginVertical: -2,
  },
  lineDone: {
    backgroundColor: '#aa3000',
  },
  rightCol: {
    flex: 1,
    paddingLeft: 12,
    paddingBottom: 16,
  },
  stepTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#916f65',
  },
  stepTitleDone: {
    color: '#191c1d',
    fontWeight: '700',
  },
  stepTitleCurrent: {
    color: '#aa3000',
    fontWeight: '800',
  },
  stepDesc: {
    fontSize: 12,
    color: '#5c4037',
    marginTop: 2,
  },
  itemsCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#edeeef',
  },
  itemRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  itemQuantity: {
    fontSize: 14,
    fontWeight: '700',
    color: '#aa3000',
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#191c1d',
  },
  itemMeta: {
    fontSize: 12,
    color: '#5c4037',
  },
  itemExtras: {
    fontSize: 11,
    color: '#916f65',
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: '700',
    color: '#191c1d',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#191c1d',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#aa3000',
  },
  chatSupportBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#7b5500',
    paddingVertical: 14,
    borderRadius: 18,
  },
  chatSupportText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
});
