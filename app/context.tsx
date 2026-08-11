import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import {
  addDoc,
  collection,
  collectionGroup,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where
} from 'firebase/firestore';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth, db } from './firebase';

export interface ExtraItem {
  name: string;
  price: number;
  image?: string;
}

export type PizzaSize = 'Personal' | 'Mediana' | 'Familiar';
export type CrustType = 'Tradicional' | 'Delgada' | 'Artesanal';

export interface Product {
  id: string;
  name: string;
  price: number;
  pricePersonal?: number;
  priceMediana?: number;
  priceFamiliar?: number;
  description: string;
  image: string;
  category: 'pizzas' | 'combos' | 'entradas' | 'bebidas' | 'postres' | 'promociones';
  popular?: boolean;
  active?: boolean;
}

export interface CartItem {
  cartItemId: string;
  product: Product;
  size: PizzaSize;
  crust: CrustType;
  extras: ExtraItem[];
  notes?: string;
  quantity: number;
  unitPrice: number;
}

export interface UserAddress {
  id: string;
  label: string;
  address: string;
  reference?: string;
  district: string;
  phone: string;
}

export interface RestaurantTable {
  id: string;
  name: string;
  status: 'libre' | 'ocupada' | 'reservada';
  activeOrderId?: string;
}

export interface Promotion {
  code: string;
  title: string;
  description: string;
  discountPercent?: number;
  discountAmount?: number;
  minOrder?: number;
  active: boolean;
}

export interface OrderItemPayload {
  name: string;
  size: PizzaSize;
  crust: CrustType;
  price: number;
  quantity: number;
  extras: ExtraItem[];
  notes?: string;
}

export interface Order {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone?: string;
  items: OrderItemPayload[];
  deliveryType: 'local' | 'delivery';
  tableNumber?: string;
  deliveryAddress?: UserAddress;
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  paymentMethod: 'mercado_pago' | 'yape_plin' | 'efectivo';
  paymentStatus: 'approved' | 'pending';
  status: 'pendiente' | 'confirmado' | 'preparando' | 'listo' | 'en_camino' | 'entregado';
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  userId: string;
  userName: string;
  sender: 'customer' | 'admin';
  text: string;
  timestamp: string;
  read: boolean;
  orderId?: string;
}

export interface RegisteredUser {
  id: string;
  name: string;
  email: string;
  photoURL?: string;
  createdAt: string;
}

interface AppContextType {
  user: User | null;
  loading: boolean;
  isAdmin: boolean;
  setIsAdminMode: (val: boolean) => void;
  adminLogout: () => Promise<void>;

  // Productos
  products: Product[];
  productsLoading: boolean;
  addProduct: (prod: Omit<Product, 'id'>) => Promise<void>;
  updateProduct: (id: string, prod: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;

  // Carrito y checkout
  cart: CartItem[];
  addToCart: (
    product: Product,
    size: PizzaSize,
    crust: CrustType,
    extras: ExtraItem[],
    quantity: number,
    notes?: string
  ) => void;
  removeFromCart: (cartItemId: string) => void;
  updateCartItemQuantity: (cartItemId: string, quantity: number) => void;
  clearCart: () => void;
  appliedCoupon: Promotion | null;
  applyCoupon: (code: string) => { success: boolean; message: string };
  removeCoupon: () => void;

  // Direcciones
  addresses: UserAddress[];
  addAddress: (address: Omit<UserAddress, 'id'>) => void;
  removeAddress: (id: string) => void;

  // Mesas
  tables: RestaurantTable[];
  updateTableStatus: (tableId: string, status: RestaurantTable['status'], activeOrderId?: string) => void;

  // Promociones
  promotions: Promotion[];

  // Pedidos
  orders: Order[];
  allOrders: Order[];
  ordersLoading: boolean;
  submitOrder: (
    deliveryType: 'local' | 'delivery',
    tableNumber?: string,
    deliveryAddress?: UserAddress,
    paymentMethod?: 'mercado_pago' | 'yape_plin' | 'efectivo'
  ) => Promise<{ success: boolean; orderId?: string }>;
  updateOrderStatus: (orderId: string, userId: string, newStatus: Order['status']) => Promise<void>;

  // Chat y Usuarios
  registeredUsers: RegisteredUser[];
  messages: ChatMessage[];
  allChats: { userId: string; userName: string; lastMessage: string; unreadCount: number; messages: ChatMessage[] }[];
  sendChatMessage: (text: string, orderId?: string) => Promise<void>;
  adminReplyChatMessage: (targetUserId: string, text: string) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [appliedCoupon, setAppliedCoupon] = useState<Promotion | null>(null);

  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);

  const [orders, setOrders] = useState<Order[]>([]);
  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  const [registeredUsers, setRegisteredUsers] = useState<RegisteredUser[]>([]);

  const [addresses, setAddresses] = useState<UserAddress[]>([
    {
      id: 'addr_1',
      label: 'Casa',
      address: 'Av. Larco 1234, Dpto 501',
      reference: 'Frente a la Pizzería',
      district: 'Miraflores',
      phone: '+51 987 654 321',
    },
    {
      id: 'addr_2',
      label: 'Oficina',
      address: 'Calle Begonias 456, Piso 8',
      reference: 'Cerca a la estación del Metropolitano',
      district: 'San Isidro',
      phone: '+51 912 345 678',
    },
  ]);

  const [tables, setTables] = useState<RestaurantTable[]>([
    { id: 't1', name: 'Mesa 1', status: 'libre' },
    { id: 't2', name: 'Mesa 2', status: 'libre' },
    { id: 't3', name: 'Mesa 3', status: 'libre' },
    { id: 't4', name: 'Mesa 4', status: 'libre' },
    { id: 't5', name: 'Mesa 5', status: 'libre' },
    { id: 't6', name: 'Mesa 6', status: 'libre' },
  ]);

  const [promotions, setPromotions] = useState<Promotion[]>([
    {
      code: 'GUAU10',
      title: '10% de Descuento Especial',
      description: 'Obtén 10% de descuento en tu primer pedido.',
      discountPercent: 10,
      active: true,
    },
    {
      code: '2X1FAMILIAR',
      title: 'Promoción 2x1 Pizzas',
      description: 'Lleva 2 pizzas familiares al precio de 1.',
      discountAmount: 15.00,
      active: true,
    },
  ]);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [allChats, setAllChats] = useState<{ userId: string; userName: string; lastMessage: string; unreadCount: number; messages: ChatMessage[] }[]>([]);

  // Auth State Listener y registro automático en Firestore 'users'
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        if (currentUser.email?.toLowerCase().includes('admin')) {
          setIsAdmin(true);
        } else {
          setIsAdmin(false);
        }

        // Guardar/Actualizar perfil de usuario en colección Firestore 'users'
        try {
          const userDocRef = doc(db, 'users', currentUser.uid);
          await setDoc(
            userDocRef,
            {
              id: currentUser.uid,
              name: currentUser.displayName || currentUser.email?.split('@')[0] || 'Cliente Guau!',
              email: currentUser.email || '',
              photoURL: currentUser.photoURL || '',
              createdAt: new Date().toISOString(),
            },
            { merge: true }
          );
        } catch (e) {
          console.error('Error guardando usuario en Firestore:', e);
        }
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const adminLogout = async () => {
    setIsAdmin(false);
    try {
      await signOut(auth);
    } catch (e) {
      console.error(e);
    }
  };

  // Sincronizar todos los usuarios registrados para el panel de administración
  useEffect(() => {
    const usersColl = collection(db, 'users');
    const unsubscribe = onSnapshot(usersColl, (snapshot) => {
      const list: RegisteredUser[] = snapshot.docs.map((d) => ({
        id: d.id,
        name: d.data().name || 'Cliente',
        email: d.data().email || '',
        photoURL: d.data().photoURL || '',
        createdAt: d.data().createdAt || new Date().toISOString(),
      }));
      setRegisteredUsers(list);
    });
    return () => unsubscribe();
  }, []);

  // Sync Products from Firestore
  useEffect(() => {
    const productsColl = collection(db, 'products');
    const unsubscribe = onSnapshot(productsColl, (snapshot) => {
      if (!snapshot.empty) {
        const list: Product[] = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...(docSnap.data() as Omit<Product, 'id'>),
        }));
        setProducts(list);
        setProductsLoading(false);
      } else {
        seedInitialFirestore();
      }
    });

    return () => unsubscribe();
  }, []);

  // Sync User Orders from Firestore
  useEffect(() => {
    setOrdersLoading(true);
    const ordersColl = collection(db, 'orders');
    const q = user
      ? query(ordersColl, where('userId', '==', user.uid))
      : query(ordersColl);

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list: Order[] = snapshot.docs
        .map((docSnap) => ({
          id: docSnap.id,
          ...(docSnap.data() as Omit<Order, 'id'>),
        }))
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      setOrders(list);
      setOrdersLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  // Sync All Orders for Admin Panel from Firestore
  useEffect(() => {
    const ordersColl = collection(db, 'orders');
    const unsubscribe = onSnapshot(ordersColl, (snapshot) => {
      const list: Order[] = snapshot.docs
        .map((docSnap) => ({
          id: docSnap.id,
          ...(docSnap.data() as Omit<Order, 'id'>),
        }))
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setAllOrders(list);
    });

    return () => unsubscribe();
  }, []);

  // Sync Customer Chat Messages from Firestore
  useEffect(() => {
    if (!user) {
      setMessages([]);
      return;
    }

    const messagesColl = collection(db, 'chats', user.uid, 'messages');
    const unsubscribe = onSnapshot(messagesColl, (snapshot) => {
      if (!snapshot.empty) {
        const list: ChatMessage[] = snapshot.docs
          .map((docSnap) => ({
            id: docSnap.id,
            ...(docSnap.data() as Omit<ChatMessage, 'id'>),
          }))
          .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
        setMessages(list);
      } else {
        const welcomeMsg: Omit<ChatMessage, 'id'> = {
          userId: user.uid,
          userName: user.displayName || user.email || 'Cliente Guau!',
          sender: 'admin',
          text: '¡Hola! Bienvenido a Guau! Pizza 🍕 ¿En qué te podemos ayudar hoy con tu pedido?',
          timestamp: new Date().toISOString(),
          read: true,
        };
        addDoc(collection(db, 'chats', user.uid, 'messages'), welcomeMsg);
      }
    });

    return () => unsubscribe();
  }, [user]);

  // Sincronización en tiempo real de TODOS los mensajes de chats para el Panel Admin usando collectionGroup
  useEffect(() => {
    const msgsGroupQuery = collectionGroup(db, 'messages');
    const unsubscribe = onSnapshot(msgsGroupQuery, (snapshot) => {
      const chatsMap: { [userId: string]: ChatMessage[] } = {};

      snapshot.docs.forEach((docSnap) => {
        const data = docSnap.data() as Omit<ChatMessage, 'id'>;
        const msg: ChatMessage = {
          id: docSnap.id,
          ...data,
        };
        const uId = msg.userId || docSnap.ref.parent.parent?.id || 'unknown';
        if (!chatsMap[uId]) {
          chatsMap[uId] = [];
        }
        chatsMap[uId].push(msg);
      });

      const chatsList = Object.keys(chatsMap).map((uId) => {
        const msgs = chatsMap[uId].sort(
          (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
        );
        const lastMsg = msgs.length > 0 ? msgs[msgs.length - 1].text : '';
        const customerMsg = msgs.find((m) => m.sender === 'customer');
        const userName = customerMsg ? customerMsg.userName : msgs[0].userName || 'Cliente';
        const unreadCount = msgs.filter((m) => m.sender === 'customer' && !m.read).length;

        return {
          userId: uId,
          userName,
          lastMessage: lastMsg,
          unreadCount,
          messages: msgs,
        };
      });

      setAllChats(chatsList);
    });

    return () => unsubscribe();
  }, []);

  // Seed Initial Firestore Data
  const seedInitialFirestore = async () => {
    const initialProducts: { id: string; data: Omit<Product, 'id'> }[] = [
      {
        id: 'pizza_margarita',
        data: {
          name: 'Margarita Clásica',
          price: 28.00,
          pricePersonal: 28.00,
          priceMediana: 38.00,
          priceFamiliar: 52.00,
          description: 'Salsa de tomate San Marzano casera, mozzarella fior di latte, albahaca fresca y aceite de oliva virgen extra.',
          image: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=500&auto=format&fit=crop&q=80',
          category: 'pizzas',
          popular: true,
          active: true,
        },
      },
      {
        id: 'pizza_pepperoni',
        data: {
          name: 'Pepperoni Extremo',
          price: 35.00,
          pricePersonal: 35.00,
          priceMediana: 46.00,
          priceFamiliar: 62.00,
          description: 'Doble porción de pepperoni artesanal crujiente, queso mozzarella fundido y un toque especial de orégano silvestre.',
          image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=500&auto=format&fit=crop&q=80',
          category: 'pizzas',
          popular: true,
          active: true,
        },
      },
      {
        id: 'pizza_hawaiana',
        data: {
          name: 'Hawaiana Tropical',
          price: 32.00,
          pricePersonal: 32.00,
          priceMediana: 44.00,
          priceFamiliar: 58.00,
          description: 'Jamón ahumado seleccionado, trozos de piña fresca salteada, abundante queso mozzarella y salsa pomodoro especial.',
          image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=500&auto=format&fit=crop&q=80',
          category: 'pizzas',
          popular: true,
          active: true,
        },
      },
      {
        id: 'pizza_cuatro_quesos',
        data: {
          name: 'Cuatro Quesos Gourmet',
          price: 36.00,
          pricePersonal: 36.00,
          priceMediana: 48.00,
          priceFamiliar: 64.00,
          description: 'Mezcla perfecta de mozzarella, gorgonzola, queso parmesano madurado y gouda cremosa con toque de miel de romero.',
          image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&auto=format&fit=crop&q=80',
          category: 'pizzas',
          popular: false,
          active: true,
        },
      },
      {
        id: 'combo_familiar',
        data: {
          name: 'Combo Guau! Fiesta',
          price: 79.90,
          pricePersonal: 79.90,
          description: '1 Pizza Familiar a elección + 1 Orden de Pan al Ajo Supreme + 1 Gaseosa Inka Kola de 1.5L.',
          image: 'https://images.unsplash.com/photo-1544982503-9f984c14501a?w=500&auto=format&fit=crop&q=80',
          category: 'combos',
          popular: true,
          active: true,
        },
      },
      {
        id: 'entrada_pan_ajo',
        data: {
          name: 'Pan al Ajo Supreme',
          price: 15.00,
          pricePersonal: 15.00,
          description: 'Crujientes baguettes horneadas con mantequilla de ajo artesanal, finas hierbas y abundante queso mozzarella derretido.',
          image: 'https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?w=500&auto=format&fit=crop&q=80',
          category: 'entradas',
          popular: false,
          active: true,
        },
      },
      {
        id: 'bebida_inka_kola',
        data: {
          name: 'Inka Kola 1.5L',
          price: 10.00,
          pricePersonal: 10.00,
          description: 'La bebida de sabor nacional helada, perfecta para acompañar tu pizza.',
          image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=500&auto=format&fit=crop&q=80',
          category: 'bebidas',
          popular: false,
          active: true,
        },
      },
      {
        id: 'postre_tiramisu',
        data: {
          name: 'Tiramisú de la Casa',
          price: 16.00,
          pricePersonal: 16.00,
          description: 'Bizcocho italiano impregnado en café espresso, licor amaretto y suave crema de queso mascarpone con cacao.',
          image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=500&auto=format&fit=crop&q=80',
          category: 'postres',
          popular: false,
          active: true,
        },
      },
    ];

    try {
      for (const item of initialProducts) {
        await setDoc(doc(db, 'products', item.id), item.data);
      }
    } catch (e) {
      console.error('Error seeding Firestore:', e);
    }
  };

  // Product Admin Operations in Firestore
  const addProduct = async (prod: Omit<Product, 'id'>) => {
    await addDoc(collection(db, 'products'), { ...prod, active: true });
  };

  const updateProduct = async (id: string, prod: Partial<Product>) => {
    await updateDoc(doc(db, 'products', id), prod);
  };

  const deleteProduct = async (id: string) => {
    await deleteDoc(doc(db, 'products', id));
  };

  // Cart Operations
  const addToCart = (
    product: Product,
    size: PizzaSize,
    crust: CrustType,
    extras: ExtraItem[],
    quantity: number,
    notes?: string
  ) => {
    let basePrice = product.price;
    if (size === 'Mediana' && product.priceMediana) basePrice = product.priceMediana;
    if (size === 'Familiar' && product.priceFamiliar) basePrice = product.priceFamiliar;

    const extrasPrice = extras.reduce((sum, e) => sum + e.price, 0);
    const crustAddon = crust === 'Artesanal' ? 3.00 : 0;
    const unitPrice = basePrice + extrasPrice + crustAddon;

    const extrasHash = extras.map((e) => e.name).sort().join('-');
    const cartItemId = `${product.id}_${size}_${crust}_${extrasHash}_${notes || ''}`;

    setCart((prev) => {
      const idx = prev.findIndex((item) => item.cartItemId === cartItemId);
      if (idx > -1) {
        const next = [...prev];
        next[idx].quantity += quantity;
        return next;
      }
      return [
        ...prev,
        {
          cartItemId,
          product,
          size,
          crust,
          extras,
          quantity,
          unitPrice,
          notes,
        },
      ];
    });
  };

  const removeFromCart = (cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  const updateCartItemQuantity = (cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.cartItemId === cartItemId ? { ...item, quantity } : item))
    );
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCoupon(null);
  };

  const applyCoupon = (code: string) => {
    const found = promotions.find(
      (p) => p.code.toUpperCase() === code.trim().toUpperCase() && p.active
    );
    if (found) {
      setAppliedCoupon(found);
      return { success: true, message: `¡Cupón ${found.code} aplicado con éxito!` };
    }
    return { success: false, message: 'El código de descuento no es válido o ha expirado.' };
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
  };

  // Addresses
  const addAddress = (addressData: Omit<UserAddress, 'id'>) => {
    const newAddr: UserAddress = {
      id: `addr_${Date.now()}`,
      ...addressData,
    };
    setAddresses((prev) => [newAddr, ...prev]);
  };

  const removeAddress = (id: string) => {
    setAddresses((prev) => prev.filter((a) => a.id !== id));
  };

  // Tables
  const updateTableStatus = (
    tableId: string,
    status: RestaurantTable['status'],
    activeOrderId?: string
  ) => {
    setTables((prev) =>
      prev.map((t) => (t.id === tableId ? { ...t, status, activeOrderId } : t))
    );
  };

  // Orders in Firestore
  const submitOrder = async (
    deliveryType: 'local' | 'delivery',
    tableNumber?: string,
    deliveryAddress?: UserAddress,
    paymentMethod: 'mercado_pago' | 'yape_plin' | 'efectivo' = 'mercado_pago'
  ): Promise<{ success: boolean; orderId?: string }> => {
    if (cart.length === 0) return { success: false };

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
    const createdAt = new Date().toISOString();

    const cleanItems = cart.map((item) => {
      const itemObj: Record<string, any> = {
        name: item.product.name,
        size: item.size,
        crust: item.crust,
        price: item.unitPrice,
        quantity: item.quantity,
        extras: item.extras || [],
      };
      if (item.notes) {
        itemObj.notes = item.notes;
      }
      return itemObj;
    });

    const orderData: Record<string, any> = {
      userId: user ? user.uid : 'guest_user',
      userName: user ? (user.displayName || user.email?.split('@')[0] || 'Cliente Guau!') : 'Mijj Herrera',
      userEmail: user ? (user.email || 'guillenherrera.mfgh@gmail.com') : 'guillenherrera.mfgh@gmail.com',
      userPhone: deliveryAddress?.phone || '+51 987 654 321',
      items: cleanItems,
      deliveryType,
      subtotal: parseFloat(subtotal.toFixed(2)),
      deliveryFee: parseFloat(deliveryFee.toFixed(2)),
      discount: parseFloat(discount.toFixed(2)),
      total: parseFloat(total.toFixed(2)),
      paymentMethod,
      paymentStatus: 'approved',
      status: 'pendiente',
      createdAt,
    };

    if (deliveryType === 'local' && tableNumber) {
      orderData.tableNumber = tableNumber;
    }

    if (deliveryType === 'delivery' && deliveryAddress) {
      orderData.deliveryAddress = {
        id: deliveryAddress.id || 'addr_1',
        label: deliveryAddress.label || 'Casa',
        address: deliveryAddress.address || 'Av. Larco 1234, Dpto 501',
        reference: deliveryAddress.reference || 'Frente a la Pizzería',
        district: deliveryAddress.district || 'Miraflores',
        phone: deliveryAddress.phone || '+51 987 654 321',
      };
    }

    try {
      const docRef = await addDoc(collection(db, 'orders'), orderData);
      const orderId = docRef.id;

      if (deliveryType === 'local' && tableNumber) {
        const matchedTable = tables.find((t) => t.name.toLowerCase() === tableNumber.toLowerCase());
        if (matchedTable) {
          updateTableStatus(matchedTable.id, 'ocupada', orderId);
        }
      }

      clearCart();
      return { success: true, orderId };
    } catch (e) {
      console.error('Error submitting order to Firestore:', e);
      return { success: false };
    }
  };

  const updateOrderStatus = async (
    orderId: string,
    targetUserId: string,
    newStatus: Order['status']
  ) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), { status: newStatus });
    } catch (e) {
      console.error('Error updating order status in Firestore:', e);
    }
  };

  // Chat in Firestore
  const sendChatMessage = async (text: string, orderId?: string) => {
    if (!user || !text.trim()) return;

    const payload: Record<string, any> = {
      userId: user.uid,
      userName: user.displayName || user.email?.split('@')[0] || 'Cliente',
      sender: 'customer',
      text: text.trim(),
      timestamp: new Date().toISOString(),
      read: false,
    };

    if (orderId) {
      payload.orderId = orderId;
    }

    await setDoc(doc(db, 'chats', user.uid), {
      userId: user.uid,
      userName: payload.userName,
      lastUpdated: payload.timestamp,
    }, { merge: true });

    await addDoc(collection(db, 'chats', user.uid, 'messages'), payload);
  };

  const adminReplyChatMessage = async (targetUserId: string, text: string) => {
    if (!text.trim()) return;

    const payload: Record<string, any> = {
      userId: targetUserId,
      userName: 'Pizzería Guau! Support',
      sender: 'admin',
      text: text.trim(),
      timestamp: new Date().toISOString(),
      read: true,
    };

    await addDoc(collection(db, 'chats', targetUserId, 'messages'), payload);
  };

  return (
    <AppContext.Provider
      value={{
        user,
        loading,
        isAdmin,
        setIsAdminMode: setIsAdmin,
        adminLogout,
        products,
        productsLoading,
        addProduct,
        updateProduct,
        deleteProduct,
        cart,
        addToCart,
        removeFromCart,
        updateCartItemQuantity,
        clearCart,
        appliedCoupon,
        applyCoupon,
        removeCoupon,
        addresses,
        addAddress,
        removeAddress,
        tables,
        updateTableStatus,
        promotions,
        orders,
        allOrders,
        ordersLoading,
        submitOrder,
        updateOrderStatus,
        registeredUsers,
        messages,
        allChats,
        sendChatMessage,
        adminReplyChatMessage,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
