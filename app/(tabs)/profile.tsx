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
import { useRouter } from 'expo-router';
import { signOut } from 'firebase/auth';
import { MaterialIcons } from '@expo/vector-icons';
import { useApp, Order } from '../context';
import { auth } from '../firebase';

export default function ProfileScreen() {
  const {
    user,
    orders,
    allOrders,
    addresses,
    removeAddress,
    addAddress,
    isAdmin,
    addToCart,
    products,
  } = useApp();
  const router = useRouter();

  const displayOrders = orders.length > 0 ? orders : allOrders;

  const [isEditing, setIsEditing] = useState(false);
  const [userName, setUserName] = useState(user?.displayName || 'Cliente Guau!');
  const [userPhone, setUserPhone] = useState('+51 987 654 321');

  // Modal para agregar dirección
  const [showAddAddr, setShowAddAddr] = useState(false);
  const [newLabel, setNewLabel] = useState('Casa');
  const [newAddressStr, setNewAddressStr] = useState('');
  const [newRef, setNewRef] = useState('');

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.error(e);
    }
  };

  const handleRepeatOrder = (order: Order) => {
    let addedCount = 0;
    order.items.forEach((item) => {
      const matchProd = products.find((p) => p.name === item.name);
      if (matchProd) {
        addToCart(matchProd, item.size, item.crust, item.extras, item.quantity, item.notes);
        addedCount++;
      }
    });

    if (addedCount > 0) {
      Alert.alert(
        '¡Pedido Repetido!',
        'Los productos de esta orden se han agregado a tu carrito.',
        [{ text: 'Ver Carrito', onPress: () => router.push('/(tabs)/cart') }]
      );
    } else {
      Alert.alert('Atención', 'No se pudieron recuperar los productos de este pedido.');
    }
  };

  const handleAddAddressSubmit = () => {
    if (!newAddressStr.trim()) return;
    addAddress({
      label: newLabel,
      address: newAddressStr,
      reference: newRef,
      district: 'Miraflores',
      phone: userPhone,
    });
    setShowAddAddr(false);
    setNewAddressStr('');
    setNewRef('');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Top Header */}
      <View style={styles.topHeader}>
        <Text style={styles.headerTitle}>Mi Perfil</Text>
        <TouchableOpacity style={styles.chatIconBtn} onPress={() => router.push('/chat')}>
          <MaterialIcons name="chat" size={22} color="#aa3000" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Profile Card Header */}
        <View style={styles.userCard}>
          <View style={styles.userAvatarCircle}>
            <MaterialIcons name="person" size={36} color="#ffffff" />
          </View>
          <View style={styles.userInfoCol}>
            <Text style={styles.userNameText}>{user?.displayName || userName}</Text>
            <Text style={styles.userEmailText}>{user?.email || 'cliente@guaupizza.pe'}</Text>
            {isAdmin && (
              <View style={styles.adminTag}>
                <Text style={styles.adminTagText}>ADMINISTRADOR DE PIZZERÍA</Text>
              </View>
            )}
          </View>
        </View>

        {/* Datos Personales */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Datos Personales</Text>
            <TouchableOpacity onPress={() => setIsEditing(!isEditing)}>
              <Text style={styles.editLink}>{isEditing ? 'Guardar' : 'Editar Datos'}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.fieldLabel}>Nombre Completo</Text>
            <TextInput
              style={[styles.inputField, !isEditing && styles.inputDisabled]}
              value={userName}
              onChangeText={setUserName}
              editable={isEditing}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.fieldLabel}>Teléfono de contacto</Text>
            <TextInput
              style={[styles.inputField, !isEditing && styles.inputDisabled]}
              value={userPhone}
              onChangeText={setUserPhone}
              editable={isEditing}
              keyboardType="phone-pad"
            />
          </View>
        </View>

        {/* Mis Direcciones */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Mis Direcciones</Text>
            <TouchableOpacity onPress={() => setShowAddAddr(!showAddAddr)}>
              <MaterialIcons name="add-circle" size={24} color="#aa3000" />
            </TouchableOpacity>
          </View>

          {showAddAddr && (
            <View style={styles.addAddrForm}>
              <TextInput
                style={styles.inputField}
                placeholder="Etiqueta (Ej. Casa, Oficina)"
                placeholderTextColor="#916f65"
                value={newLabel}
                onChangeText={setNewLabel}
              />
              <TextInput
                style={styles.inputField}
                placeholder="Dirección (Calle, Av, Nro, Dpto)"
                placeholderTextColor="#916f65"
                value={newAddressStr}
                onChangeText={setNewAddressStr}
              />
              <TextInput
                style={styles.inputField}
                placeholder="Referencia"
                placeholderTextColor="#916f65"
                value={newRef}
                onChangeText={setNewRef}
              />
              <TouchableOpacity style={styles.saveAddrBtn} onPress={handleAddAddressSubmit}>
                <Text style={styles.saveAddrText}>Guardar Dirección</Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.addrList}>
            {addresses.map((addr) => (
              <View key={addr.id} style={styles.addrCard}>
                <MaterialIcons
                  name={addr.label === 'Casa' ? 'home' : 'business'}
                  size={20}
                  color="#aa3000"
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.addrLabel}>{addr.label}</Text>
                  <Text style={styles.addrText}>{addr.address}</Text>
                </View>
                <TouchableOpacity onPress={() => removeAddress(addr.id)}>
                  <MaterialIcons name="delete-outline" size={20} color="#b6171e" />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>

        {/* Pedidos Recientes / Historial */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Pedidos Recientes</Text>

          {displayOrders.length === 0 ? (
            <Text style={styles.noOrdersText}>Aún no has realizado ningún pedido.</Text>
          ) : (
            <View style={styles.ordersList}>
              {displayOrders.map((ord) => (
                <View key={ord.id} style={styles.orderHistoryCard}>
                  <View style={styles.orderCardHeader}>
                    <View style={styles.orderBadge}>
                      <Text style={styles.orderBadgeText}>{ord.status.toUpperCase()}</Text>
                    </View>
                    <Text style={styles.orderDateText}>
                      {new Date(ord.createdAt).toLocaleDateString()}
                    </Text>
                  </View>

                  <Text style={styles.orderTitle}>Pedido #{ord.id.slice(-6).toUpperCase()}</Text>

                  <Text style={styles.orderItemsSummary} numberOfLines={2}>
                    {ord.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                  </Text>

                  <View style={styles.orderCardFooter}>
                    <Text style={styles.orderTotal}>S/ {ord.total.toFixed(2)}</Text>
                    <View style={styles.orderActions}>
                      <TouchableOpacity
                        style={styles.detailBtn}
                        onPress={() => router.push('/tracking')}
                      >
                        <Text style={styles.detailBtnText}>Detalle</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.repeatBtn}
                        onPress={() => handleRepeatOrder(ord)}
                      >
                        <Text style={styles.repeatBtnText}>Repetir</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Cierre de Sesión */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <MaterialIcons name="logout" size={20} color="#b6171e" />
          <Text style={styles.logoutText}>Cerrar Sesión</Text>
        </TouchableOpacity>
      </ScrollView>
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
  chatIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ffdbd0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 100,
    gap: 16,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#edeeef',
    gap: 14,
  },
  userAvatarCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#aa3000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  userInfoCol: {
    flex: 1,
  },
  userNameText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#191c1d',
  },
  userEmailText: {
    fontSize: 13,
    color: '#5c4037',
    marginTop: 2,
  },
  adminTag: {
    backgroundColor: '#b6171e',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginTop: 6,
  },
  adminTagText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '800',
  },
  sectionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#edeeef',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#191c1d',
  },
  editLink: {
    fontSize: 13,
    fontWeight: '700',
    color: '#aa3000',
  },
  inputGroup: {
    marginBottom: 10,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#5c4037',
    marginBottom: 4,
  },
  inputField: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e1e3e4',
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 44,
    fontSize: 14,
    color: '#191c1d',
  },
  inputDisabled: {
    backgroundColor: '#f3f4f5',
    color: '#5c4037',
  },
  addAddrForm: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 16,
    gap: 8,
    marginBottom: 12,
  },
  saveAddrBtn: {
    backgroundColor: '#aa3000',
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveAddrText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  addrList: {
    gap: 8,
  },
  addrCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#f8f9fa',
    padding: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e1e3e4',
  },
  addrLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#191c1d',
  },
  addrText: {
    fontSize: 12,
    color: '#5c4037',
  },
  noOrdersText: {
    fontSize: 13,
    color: '#5c4037',
    fontStyle: 'italic',
    paddingVertical: 8,
  },
  ordersList: {
    gap: 12,
  },
  orderHistoryCard: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e1e3e4',
  },
  orderCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  orderBadge: {
    backgroundColor: '#ffdbd0',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  orderBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#aa3000',
  },
  orderDateText: {
    fontSize: 11,
    color: '#916f65',
  },
  orderTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#191c1d',
  },
  orderItemsSummary: {
    fontSize: 12,
    color: '#5c4037',
    marginVertical: 6,
  },
  orderCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  orderTotal: {
    fontSize: 16,
    fontWeight: '800',
    color: '#aa3000',
  },
  orderActions: {
    flexDirection: 'row',
    gap: 6,
  },
  detailBtn: {
    backgroundColor: '#e1e3e4',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  detailBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#191c1d',
  },
  repeatBtn: {
    backgroundColor: '#aa3000',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  repeatBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#ffffff',
  },
  logoutBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#ffdad6',
    paddingVertical: 14,
    borderRadius: 18,
    marginTop: 8,
  },
  logoutText: {
    color: '#b6171e',
    fontSize: 15,
    fontWeight: '700',
  },
});
