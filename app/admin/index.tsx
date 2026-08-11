import { MaterialIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Product, useApp } from '../context';

export default function AdminPanelScreen() {
  const {
    allOrders,
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    updateOrderStatus,
    tables,
    updateTableStatus,
    promotions,
    allChats,
    adminReplyChatMessage,
    adminLogout,
    setIsAdminMode,
    registeredUsers,
  } = useApp();
  const router = useRouter();

  const handleAdminLogout = async () => {
    if (adminLogout) {
      await adminLogout();
    } else {
      setIsAdminMode(false);
    }
    router.replace('/login');
  };

  const [activeTab, setActiveTab] = useState<
    'dashboard' | 'pedidos' | 'productos' | 'mesas' | 'promociones' | 'clientes' | 'chat'
  >('dashboard');

  // Order filters
  const [orderFilter, setOrderFilter] = useState<'todos' | 'pendiente' | 'preparando' | 'completado'>('todos');

  // Product Modal Form
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodPricePersonal, setProdPricePersonal] = useState('28.00');
  const [prodPriceMediana, setProdPriceMediana] = useState('38.00');
  const [prodPriceFamiliar, setProdPriceFamiliar] = useState('52.00');
  const [prodCategory, setProdCategory] = useState<Product['category']>('pizzas');
  const [prodImage, setProdImage] = useState(
    'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=500&auto=format&fit=crop&q=80'
  );
  // Table Modal & Handlers
  const [showAddTableModal, setShowAddTableModal] = useState(false);
  const [newTableName, setNewTableName] = useState('');

  const handleAddTableSubmit = async () => {
    if (!newTableName.trim()) {
      Alert.alert('Atención', 'Por favor ingresa un nombre para la mesa.');
      return;
    }
    if (addTable) {
      await addTable(newTableName.trim());
    }
    setNewTableName('');
    setShowAddTableModal(false);
    Alert.alert('¡Éxito!', 'Nueva mesa agregada correctamente.');
  };

  const handleDeleteTable = (tableId: string, tableName: string) => {
    Alert.alert(
      'Eliminar Mesa',
      `¿Estás seguro de que deseas eliminar ${tableName}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            if (deleteTable) {
              await deleteTable(tableId);
            }
          },
        },
      ]
    );
  };

  // Chat reply state
  const [selectedChatUser, setSelectedChatUser] = useState<string | null>(null);
  const [chatReplyText, setChatReplyText] = useState('');

  // Dashboard Stats
  const todaySales = allOrders.reduce((sum, o) => sum + o.total, 4250.00);
  const pendingCount = allOrders.filter((o) => o.status === 'pendiente').length + 12;
  const prepCount = allOrders.filter((o) => o.status === 'preparando').length + 5;
  const completedCount = allOrders.filter((o) => o.status === 'entregado').length + 28;

  // Filtered Orders List
  const filteredOrders = allOrders.filter((o) => {
    if (orderFilter === 'todos') return true;
    if (orderFilter === 'pendiente') return o.status === 'pendiente';
    if (orderFilter === 'preparando') return o.status === 'preparando' || o.status === 'confirmado';
    if (orderFilter === 'completado') return o.status === 'entregado' || o.status === 'listo';
    return true;
  });

  const handleOpenNewProductModal = () => {
    setEditingProductId(null);
    setProdName('');
    setProdDesc('');
    setProdPricePersonal('28.00');
    setProdPriceMediana('38.00');
    setProdPriceFamiliar('52.00');
    setProdCategory('pizzas');
    setShowProductModal(true);
  };

  const handleOpenEditProductModal = (prod: Product) => {
    setEditingProductId(prod.id);
    setProdName(prod.name);
    setProdDesc(prod.description);
    setProdPricePersonal(prod.price.toString());
    setProdPriceMediana((prod.priceMediana || prod.price + 10).toString());
    setProdPriceFamiliar((prod.priceFamiliar || prod.price + 24).toString());
    setProdCategory(prod.category);
    setProdImage(prod.image);
    setShowProductModal(true);
  };

  const handleSaveProduct = async () => {
    if (!prodName.trim()) {
      Alert.alert('Atención', 'Ingresa el nombre del producto.');
      return;
    }

    const priceP = parseFloat(prodPricePersonal) || 28.00;
    const priceM = parseFloat(prodPriceMediana) || 38.00;
    const priceF = parseFloat(prodPriceFamiliar) || 52.00;

    if (editingProductId) {
      await updateProduct(editingProductId, {
        name: prodName,
        description: prodDesc,
        price: priceP,
        pricePersonal: priceP,
        priceMediana: priceM,
        priceFamiliar: priceF,
        category: prodCategory,
        image: prodImage,
      });
      Alert.alert('Éxito', 'Producto actualizado.');
    } else {
      await addProduct({
        name: prodName,
        description: prodDesc,
        price: priceP,
        pricePersonal: priceP,
        priceMediana: priceM,
        priceFamiliar: priceF,
        category: prodCategory,
        image: prodImage,
        popular: false,
        active: true,
      });
      Alert.alert('Éxito', 'Producto creado.');
    }

    setShowProductModal(false);
  };

  const handleSendAdminReply = async () => {
    if (!selectedChatUser || !chatReplyText.trim()) return;
    await adminReplyChatMessage(selectedChatUser, chatReplyText);
    setChatReplyText('');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Top Admin Header */}
      <View style={styles.topHeader}>
        <View style={styles.headerTitleContainer}>
          <MaterialIcons name="admin-panel-settings" size={24} color="#ffffff" />
          <Text style={styles.headerTitle}>Panel de Administración</Text>
        </View>

        <TouchableOpacity style={styles.adminLogoutHeaderBtn} onPress={handleAdminLogout}>
          <MaterialIcons name="logout" size={18} color="#ffffff" />
          <Text style={styles.adminLogoutHeaderText}>Salir</Text>
        </TouchableOpacity>
      </View>

      {/* Admin Tab Bar Horizontal Scroll */}
      <View style={styles.tabBarContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabBarScroll}>
          {[
            { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
            { id: 'pedidos', label: 'Pedidos', icon: 'receipt-long' },
            { id: 'productos', label: 'Productos', icon: 'local-pizza' },
            { id: 'mesas', label: 'Mesas', icon: 'table-restaurant' },
            { id: 'promociones', label: 'Promos', icon: 'local-offer' },
            { id: 'clientes', label: 'Clientes', icon: 'group' },
            { id: 'chat', label: 'Mensajes', icon: 'chat' },
          ].map((t) => {
            const isSelected = activeTab === t.id;
            return (
              <TouchableOpacity
                key={t.id}
                style={[styles.tabBtn, isSelected && styles.tabBtnActive]}
                onPress={() => setActiveTab(t.id as any)}
              >
                <MaterialIcons
                  name={t.icon as any}
                  size={18}
                  color={isSelected ? '#ffffff' : '#aa3000'}
                />
                <Text style={[styles.tabText, isSelected && styles.tabTextActive]}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Main Panel Content */}
      <ScrollView contentContainerStyle={styles.contentScroll} showsVerticalScrollIndicator={false}>
        {/* SECCIÓN 1: DASHBOARD */}
        {activeTab === 'dashboard' && (
          <View style={styles.tabContent}>
            <Text style={styles.sectionHeading}>Resumen de Hoy 🍕</Text>

            <View style={styles.statsRow}>
              <View style={[styles.statCard, { backgroundColor: '#ffdbd0' }]}>
                <MaterialIcons name="monetization-on" size={28} color="#aa3000" />
                <Text style={styles.statLabel}>Ventas del Día</Text>
                <Text style={[styles.statValue, { color: '#aa3000' }]}>S/ {todaySales.toFixed(2)}</Text>
                <Text style={styles.statSub}>+15% vs ayer</Text>
              </View>

              <View style={[styles.statCard, { backgroundColor: '#ffdad6' }]}>
                <MaterialIcons name="pending-actions" size={28} color="#b6171e" />
                <Text style={styles.statLabel}>Pendientes</Text>
                <Text style={[styles.statValue, { color: '#b6171e' }]}>{pendingCount}</Text>
                <Text style={styles.statSub}>Requiere atención</Text>
              </View>
            </View>

            <View style={styles.statsRow}>
              <View style={[styles.statCard, { backgroundColor: '#ffdeac' }]}>
                <MaterialIcons name="soup-kitchen" size={28} color="#7b5500" />
                <Text style={styles.statLabel}>En Cocina</Text>
                <Text style={[styles.statValue, { color: '#7b5500' }]}>{prepCount}</Text>
                <Text style={styles.statSub}>Horneando ahora</Text>
              </View>

              <View style={[styles.statCard, { backgroundColor: '#e1e3e4' }]}>
                <MaterialIcons name="check-circle" size={28} color="#191c1d" />
                <Text style={styles.statLabel}>Completados</Text>
                <Text style={[styles.statValue, { color: '#191c1d' }]}>{completedCount}</Text>
                <Text style={styles.statSub}>Entregados hoy</Text>
              </View>
            </View>

            {/* Tendencia Semanal Graficada con barras */}
            <View style={styles.cardContainer}>
              <Text style={styles.cardHeading}>Tendencia de Ventas Semanal</Text>
              <View style={styles.barChartContainer}>
                {[
                  { day: 'Lun', val: 32 },
                  { day: 'Mar', val: 45 },
                  { day: 'Mié', val: 50 },
                  { day: 'Jue', val: 68 },
                  { day: 'Vie', val: 95 },
                  { day: 'Sáb', val: 120 },
                  { day: 'Dom', val: 110 },
                ].map((b) => (
                  <View key={b.day} style={styles.barCol}>
                    <View style={[styles.barFill, { height: (b.val / 120) * 100 }]} />
                    <Text style={styles.barLabel}>{b.day}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        )}

        {/* SECCIÓN 2: GESTIÓN DE PEDIDOS */}
        {activeTab === 'pedidos' && (
          <View style={styles.tabContent}>
            <Text style={styles.sectionHeading}>Gestión de Pedidos Activos</Text>

            {/* Filtros de pedidos */}
            <View style={styles.filtersRow}>
              {(['todos', 'pendiente', 'preparando', 'completado'] as const).map((f) => (
                <TouchableOpacity
                  key={f}
                  style={[styles.filterChip, orderFilter === f && styles.filterChipActive]}
                  onPress={() => setOrderFilter(f)}
                >
                  <Text style={[styles.filterChipText, orderFilter === f && styles.filterChipTextActive]}>
                    {f.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.ordersList}>
              {filteredOrders.length === 0 ? (
                <Text style={styles.emptyText}>No hay pedidos registrados en este filtro.</Text>
              ) : (
                filteredOrders.map((ord) => (
                  <View key={ord.id} style={styles.orderAdminCard}>
                    <View style={styles.orderAdminHeader}>
                      <View>
                        <Text style={styles.orderAdminTitle}>
                          #{ord.id.slice(-6).toUpperCase()} — {ord.userName}
                        </Text>
                        <Text style={styles.orderAdminType}>
                          {ord.deliveryType === 'local'
                            ? `🍽️ Consumo en Mesa (${ord.tableNumber || 'Mesa 1'})`
                            : `🛵 Delivery: ${ord.deliveryAddress?.address || 'Dirección de envío'}`}
                        </Text>
                      </View>

                      <Text style={styles.orderAdminTotal}>S/ {ord.total.toFixed(2)}</Text>
                    </View>

                    <Text style={styles.orderAdminItems}>
                      {ord.items.map((i) => `${i.quantity}x ${i.name} (${i.size})`).join(', ')}
                    </Text>

                    {/* Botones de Cambio de Estado en 1 Tap */}
                    <Text style={styles.changeStatusLabel}>Cambiar Estado Actual:</Text>
                    <View style={styles.statusButtonsRow}>
                      {(['pendiente', 'preparando', 'listo', 'en_camino', 'entregado'] as const).map((st) => {
                        const isCurrent = ord.status === st;
                        return (
                          <TouchableOpacity
                            key={st}
                            style={[styles.statusOptionBtn, isCurrent && styles.statusOptionBtnCurrent]}
                            onPress={() => updateOrderStatus(ord.id, ord.userId, st)}
                          >
                            <Text style={[styles.statusOptionText, isCurrent && styles.statusOptionTextCurrent]}>
                              {st}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                ))
              )}
            </View>
          </View>
        )}

        {/* SECCIÓN 3: GESTIÓN DE PRODUCTOS */}
        {activeTab === 'productos' && (
          <View style={styles.tabContent}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionHeading}>Catálogo de Productos</Text>
              <TouchableOpacity style={styles.addProdBtn} onPress={handleOpenNewProductModal}>
                <MaterialIcons name="add" size={20} color="#ffffff" />
                <Text style={styles.addProdBtnText}>Nuevo Producto</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.productsGrid}>
              {products.map((p) => (
                <View key={p.id} style={styles.prodAdminCard}>
                  <Image source={{ uri: p.image }} style={styles.prodAdminImg} contentFit="cover" />
                  <View style={styles.prodAdminInfo}>
                    <Text style={styles.prodAdminTitle}>{p.name}</Text>
                    <Text style={styles.prodAdminCategory}>{p.category.toUpperCase()}</Text>
                    <Text style={styles.prodAdminPrices}>
                      Personal: S/ {(p.pricePersonal || p.price).toFixed(2)} | Familiar: S/{' '}
                      {(p.priceFamiliar || p.price + 24).toFixed(2)}
                    </Text>

                    <View style={styles.prodActionsRow}>
                      <TouchableOpacity
                        style={styles.editProdBtn}
                        onPress={() => handleOpenEditProductModal(p)}
                      >
                        <MaterialIcons name="edit" size={16} color="#ffffff" />
                        <Text style={styles.editProdBtnText}>Editar</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.deleteProdBtn}
                        onPress={() => {
                          Alert.alert('Confirmar', `¿Eliminar ${p.name}?`, [
                            { text: 'Cancelar' },
                            { text: 'Eliminar', onPress: () => deleteProduct(p.id) },
                          ]);
                        }}
                      >
                        <MaterialIcons name="delete" size={16} color="#b6171e" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* SECCIÓN 4: GESTIÓN DE MESAS */}
        {activeTab === 'mesas' && (
          <View style={styles.tabContent}>
            <View style={styles.sectionHeaderRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.sectionHeading}>Gestión de Mesas ({tables.length})</Text>
                <Text style={styles.subHeadingText}>
                  Configura el estado de las mesas y los pedidos activos en el salón.
                </Text>
              </View>
              <TouchableOpacity
                style={styles.addTableBtn}
                onPress={() => setShowAddTableModal(true)}
              >
                <MaterialIcons name="add" size={18} color="#ffffff" />
                <Text style={styles.addTableBtnText}>Nueva Mesa</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.tablesGrid}>
              {tables.map((tbl) => (
                <View key={tbl.id} style={styles.tableAdminCard}>
                  <View style={styles.tableHeaderRow}>
                    <MaterialIcons name="table-restaurant" size={24} color="#aa3000" />
                    <Text style={styles.tableNameText}>{tbl.name}</Text>
                    <TouchableOpacity
                      style={styles.deleteTableBtn}
                      onPress={() => handleDeleteTable(tbl.id, tbl.name)}
                    >
                      <MaterialIcons name="delete-outline" size={20} color="#b6171e" />
                    </TouchableOpacity>
                  </View>

                  <Text style={styles.tableStatusText}>
                    Estado: <Text style={{ fontWeight: '800', color: tbl.status === 'libre' ? '#76b947' : '#b6171e' }}>{tbl.status.toUpperCase()}</Text>
                  </Text>

                  <View style={styles.tableActionsRow}>
                    <TouchableOpacity
                      style={[styles.tblStatusBtn, tbl.status === 'libre' && styles.tblStatusBtnActive]}
                      onPress={() => updateTableStatus(tbl.id, 'libre')}
                    >
                      <Text style={styles.tblStatusText}>Libre</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.tblStatusBtn, tbl.status === 'ocupada' && styles.tblStatusBtnActive]}
                      onPress={() => updateTableStatus(tbl.id, 'ocupada')}
                    >
                      <Text style={styles.tblStatusText}>Ocupada</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* SECCIÓN 5: GESTIÓN DE PROMOCIONES */}
        {activeTab === 'promociones' && (
          <View style={styles.tabContent}>
            <Text style={styles.sectionHeading}>Promociones y Cupones</Text>

            <View style={styles.promosList}>
              {promotions.map((promo) => (
                <View key={promo.code} style={styles.promoAdminCard}>
                  <View style={styles.promoHeaderRow}>
                    <View style={styles.promoCodeBadge}>
                      <Text style={styles.promoCodeText}>{promo.code}</Text>
                    </View>
                    <Text style={styles.promoActiveText}>
                      {promo.active ? '● ACTIVA' : '○ INACTIVA'}
                    </Text>
                  </View>

                  <Text style={styles.promoTitleText}>{promo.title}</Text>
                  <Text style={styles.promoDescText}>{promo.description}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* SECCIÓN 6: GESTIÓN DE CLIENTES */}
        {activeTab === 'clientes' && (
          <View style={styles.tabContent}>
            <Text style={styles.sectionHeading}>Clientes Registrados ({registeredUsers.length})</Text>

            <View style={styles.clientsList}>
              {registeredUsers.length === 0 ? (
                <Text style={styles.emptyText}>No hay clientes registrados aún.</Text>
              ) : (
                registeredUsers.map((u) => (
                  <View key={u.id} style={styles.clientCard}>
                    <View style={styles.clientAvatar}>
                      {u.photoURL ? (
                        <Image source={{ uri: u.photoURL }} style={styles.clientAvatarImg} contentFit="cover" />
                      ) : (
                        <MaterialIcons name="person" size={22} color="#ffffff" />
                      )}
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.clientName}>{u.name}</Text>
                      <Text style={styles.clientMeta}>{u.email}</Text>
                    </View>
                    <TouchableOpacity
                      style={styles.chatClientBtn}
                      onPress={() => {
                        setSelectedChatUser(u.id);
                        setActiveTab('chat');
                      }}
                    >
                      <MaterialIcons name="chat" size={18} color="#ffffff" />
                    </TouchableOpacity>
                  </View>
                ))
              )}
            </View>
          </View>
        )}

        {/* SECCIÓN 7: CHAT ADMINISTRATIVO */}
        {activeTab === 'chat' && (
          <View style={styles.tabContent}>
            <Text style={styles.sectionHeading}>Mensajes de Clientes en Vivo</Text>

            {selectedChatUser ? (
              <View style={styles.adminChatView}>
                <TouchableOpacity
                  style={styles.backToChatsBtn}
                  onPress={() => setSelectedChatUser(null)}
                >
                  <MaterialIcons name="arrow-back" size={18} color="#aa3000" />
                  <Text style={styles.backToChatsText}>Volver a Lista de Chats</Text>
                </TouchableOpacity>

                <ScrollView style={styles.adminChatScroll}>
                  {allChats
                    .find((c) => c.userId === selectedChatUser)
                    ?.messages.map((m) => {
                      const isAdminMsg = m.sender === 'admin';
                      return (
                        <View
                          key={m.id}
                          style={[
                            styles.msgWrapper,
                            isAdminMsg ? styles.msgRight : styles.msgLeft,
                          ]}
                        >
                          <View
                            style={[
                              styles.msgBubble,
                              isAdminMsg ? styles.bubbleRight : styles.bubbleLeft,
                            ]}
                          >
                            <Text
                              style={[
                                styles.msgText,
                                isAdminMsg ? styles.msgTextRight : styles.msgTextLeft,
                              ]}
                            >
                              {m.text}
                            </Text>
                          </View>
                        </View>
                      );
                    })}
                </ScrollView>

                <View style={styles.adminChatInputRow}>
                  <TextInput
                    style={styles.adminChatInput}
                    placeholder="Responder al cliente..."
                    value={chatReplyText}
                    onChangeText={setChatReplyText}
                  />
                  <TouchableOpacity style={styles.adminSendBtn} onPress={handleSendAdminReply}>
                    <MaterialIcons name="send" size={20} color="#ffffff" />
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <View style={styles.chatsList}>
                {allChats.length === 0 ? (
                  <Text style={styles.emptyText}>No hay conversaciones activas.</Text>
                ) : (
                  allChats.map((chat) => (
                    <TouchableOpacity
                      key={chat.userId}
                      style={styles.chatInboxCard}
                      onPress={() => setSelectedChatUser(chat.userId)}
                    >
                      <View style={styles.chatInboxAvatar}>
                        <MaterialIcons name="person" size={24} color="#ffffff" />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.chatInboxName}>{chat.userName}</Text>
                        <Text style={styles.chatInboxSub} numberOfLines={1}>
                          {chat.lastMessage || 'Conversación abierta'}
                        </Text>
                      </View>
                      {chat.unreadCount > 0 && (
                        <View style={styles.unreadBadge}>
                          <Text style={styles.unreadText}>{chat.unreadCount}</Text>
                        </View>
                      )}
                    </TouchableOpacity>
                  ))
                )}
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {/* Modal de Agregar / Editar Producto */}
      <Modal visible={showProductModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>
              {editingProductId ? 'Editar Producto' : 'Nuevo Producto'}
            </Text>

            <TextInput
              style={styles.modalInput}
              placeholder="Nombre del producto"
              value={prodName}
              onChangeText={setProdName}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Descripción"
              value={prodDesc}
              onChangeText={setProdDesc}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Precio Personal (S/)"
              value={prodPricePersonal}
              onChangeText={setProdPricePersonal}
              keyboardType="numeric"
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Precio Mediana (S/)"
              value={prodPriceMediana}
              onChangeText={setProdPriceMediana}
              keyboardType="numeric"
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Precio Familiar (S/)"
              value={prodPriceFamiliar}
              onChangeText={setProdPriceFamiliar}
              keyboardType="numeric"
            />
            <TextInput
              style={styles.modalInput}
              placeholder="URL de Imagen"
              value={prodImage}
              onChangeText={setProdImage}
            />

            <View style={styles.modalActionsRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setShowProductModal(false)}
              >
                <Text style={styles.modalCancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalSaveBtn} onPress={handleSaveProduct}>
                <Text style={styles.modalSaveText}>Guardar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal de Agregar Nueva Mesa */}
      <Modal visible={showAddTableModal} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Nueva Mesa para el Local</Text>

            <TextInput
              style={styles.modalInput}
              placeholder="Ej. Mesa 7, Mesa VIP, Terraza 1"
              placeholderTextColor="#916f65"
              value={newTableName}
              onChangeText={setNewTableName}
            />

            <View style={styles.modalActionsRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setShowAddTableModal(false)}
              >
                <Text style={styles.modalCancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalSaveBtn} onPress={handleAddTableSubmit}>
                <Text style={styles.modalSaveText}>Guardar Mesa</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'android' ? 12 : 6,
    paddingBottom: 12,
    backgroundColor: '#aa3000',
  },
  backBtn: {
    padding: 4,
  },
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#ffffff',
  },
  adminLogoutHeaderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#b6171e',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
  },
  adminLogoutHeaderText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '800',
  },
  tabBarContainer: {
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#edeeef',
  },
  tabBarScroll: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
  },
  tabBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#ffdbd0',
  },
  tabBtnActive: {
    backgroundColor: '#aa3000',
  },
  tabText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#aa3000',
  },
  tabTextActive: {
    color: '#ffffff',
  },
  contentScroll: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 40,
  },
  tabContent: {
    gap: 16,
  },
  sectionHeading: {
    fontSize: 20,
    fontWeight: '800',
    color: '#191c1d',
    marginBottom: 4,
  },
  subHeadingText: {
    fontSize: 13,
    color: '#5c4037',
    marginBottom: 8,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    borderRadius: 20,
    padding: 16,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#5c4037',
    marginTop: 6,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '800',
    marginVertical: 2,
  },
  statSub: {
    fontSize: 10,
    color: '#5c4037',
    fontWeight: '600',
  },
  cardContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#edeeef',
    marginTop: 8,
  },
  cardHeading: {
    fontSize: 16,
    fontWeight: '700',
    color: '#191c1d',
    marginBottom: 16,
  },
  barChartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 120,
    paddingTop: 10,
  },
  barCol: {
    alignItems: 'center',
    flex: 1,
  },
  barFill: {
    width: 16,
    backgroundColor: '#aa3000',
    borderRadius: 8,
  },
  barLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#5c4037',
    marginTop: 6,
  },
  filtersRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e1e3e4',
  },
  filterChipActive: {
    backgroundColor: '#aa3000',
    borderColor: '#aa3000',
  },
  filterChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#5c4037',
  },
  filterChipTextActive: {
    color: '#ffffff',
  },
  ordersList: {
    gap: 12,
  },
  emptyText: {
    fontSize: 14,
    color: '#5c4037',
    fontStyle: 'italic',
    paddingVertical: 12,
  },
  orderAdminCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#edeeef',
  },
  orderAdminHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  orderAdminTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#aa3000',
  },
  orderAdminType: {
    fontSize: 12,
    color: '#5c4037',
    marginTop: 2,
  },
  orderAdminTotal: {
    fontSize: 16,
    fontWeight: '800',
    color: '#191c1d',
  },
  orderAdminItems: {
    fontSize: 13,
    color: '#191c1d',
    marginVertical: 10,
  },
  changeStatusLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#5c4037',
    marginBottom: 6,
  },
  statusButtonsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  statusOptionBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e1e3e4',
  },
  statusOptionBtnCurrent: {
    backgroundColor: '#aa3000',
    borderColor: '#aa3000',
  },
  statusOptionText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#5c4037',
  },
  statusOptionTextCurrent: {
    color: '#ffffff',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  addProdBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#aa3000',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
  },
  addProdBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  addTableBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#aa3000',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
    shadowColor: '#aa3000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  addTableBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '800',
  },
  productsGrid: {
    gap: 12,
  },
  prodAdminCard: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 12,
    borderWidth: 1,
    borderColor: '#edeeef',
    gap: 12,
  },
  prodAdminImg: {
    width: 80,
    height: 80,
    borderRadius: 14,
  },
  prodAdminInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  prodAdminTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#191c1d',
  },
  prodAdminCategory: {
    fontSize: 10,
    fontWeight: '800',
    color: '#aa3000',
  },
  prodAdminPrices: {
    fontSize: 11,
    color: '#5c4037',
  },
  prodActionsRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    marginTop: 4,
  },
  editProdBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#aa3000',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  editProdBtnText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
  deleteProdBtn: {
    padding: 4,
  },
  tablesGrid: {
    gap: 12,
  },
  tableAdminCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#edeeef',
  },
  tableHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tableNameText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#191c1d',
  },
  tableStatusText: {
    fontSize: 13,
    color: '#5c4037',
    marginVertical: 6,
  },
  tableActionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  tblStatusBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e1e3e4',
  },
  tblStatusBtnActive: {
    backgroundColor: '#aa3000',
    borderColor: '#aa3000',
  },
  tblStatusText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#191c1d',
  },
  promosList: {
    gap: 12,
  },
  promoAdminCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#edeeef',
  },
  promoHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  promoCodeBadge: {
    backgroundColor: '#ffdbd0',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  promoCodeText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#aa3000',
  },
  promoActiveText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#76b947',
  },
  promoTitleText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#191c1d',
  },
  promoDescText: {
    fontSize: 13,
    color: '#5c4037',
    marginTop: 2,
  },
  clientsList: {
    gap: 10,
  },
  clientCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 12,
    borderWidth: 1,
    borderColor: '#edeeef',
  },
  clientAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#aa3000',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  clientAvatarImg: {
    width: '100%',
    height: '100%',
    borderRadius: 20,
  },
  clientName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#191c1d',
  },
  clientMeta: {
    fontSize: 11,
    color: '#5c4037',
  },
  chatClientBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#7b5500',
    justifyContent: 'center',
    alignItems: 'center',
  },
  adminChatView: {
    gap: 12,
  },
  backToChatsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  backToChatsText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#aa3000',
  },
  adminChatScroll: {
    height: 300,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: '#edeeef',
  },
  msgWrapper: {
    flexDirection: 'row',
    marginVertical: 4,
  },
  msgLeft: { justifyContent: 'flex-start' },
  msgRight: { justifyContent: 'flex-end' },
  msgBubble: { padding: 10, borderRadius: 14, maxWidth: '80%' },
  bubbleLeft: { backgroundColor: '#f8f9fa' },
  bubbleRight: { backgroundColor: '#aa3000' },
  msgText: { fontSize: 13 },
  msgTextLeft: { color: '#191c1d' },
  msgTextRight: { color: '#ffffff' },
  adminChatInputRow: {
    flexDirection: 'row',
    gap: 8,
  },
  adminChatInput: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e1e3e4',
    borderRadius: 16,
    paddingHorizontal: 12,
    height: 44,
  },
  adminSendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#aa3000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  chatsList: {
    gap: 10,
  },
  chatInboxCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#ffffff',
    padding: 12,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#edeeef',
  },
  chatInboxAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#aa3000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  chatInboxName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#191c1d',
  },
  chatInboxSub: {
    fontSize: 12,
    color: '#5c4037',
  },
  unreadBadge: {
    backgroundColor: '#b6171e',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  unreadText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '800',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  modalContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 20,
    gap: 10,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#aa3000',
    marginBottom: 8,
  },
  modalInput: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e1e3e4',
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 44,
    fontSize: 14,
  },
  modalActionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 10,
  },
  modalCancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  modalCancelText: {
    color: '#5c4037',
    fontWeight: '700',
  },
  modalSaveBtn: {
    backgroundColor: '#aa3000',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 14,
  },
  modalSaveText: {
    color: '#ffffff',
    fontWeight: '800',
  },
});
