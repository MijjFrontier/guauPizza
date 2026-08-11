import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Platform,
  Alert,
} from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useApp, PizzaSize, CrustType, ExtraItem } from './context';

const EXTRA_TOPPINGS: ExtraItem[] = [
  {
    name: 'Extra Queso Mozzarella',
    price: 4.50,
    image: 'https://images.unsplash.com/photo-1486299267070-83823f5448dd?w=120&auto=format&fit=crop&q=60',
  },
  {
    name: 'Champiñones Frescos',
    price: 3.00,
    image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=120&auto=format&fit=crop&q=60',
  },
  {
    name: 'Aceitunas Negras',
    price: 2.50,
    image: 'https://images.unsplash.com/photo-1595855759920-86582396756a?w=120&auto=format&fit=crop&q=60',
  },
  {
    name: 'Tocino Crujiente',
    price: 4.00,
    image: 'https://images.unsplash.com/photo-1608270586620-248524c67de9?w=120&auto=format&fit=crop&q=60',
  },
  {
    name: 'Piña Dulce',
    price: 3.00,
    image: 'https://images.unsplash.com/photo-1550258987-190a2d41a8ba?w=120&auto=format&fit=crop&q=60',
  },
];

export default function DetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { products, addToCart } = useApp();
  const router = useRouter();

  const product = products.find((p) => p.id === id);

  const [selectedSize, setSelectedSize] = useState<PizzaSize>('Personal');
  const [selectedCrust, setSelectedCrust] = useState<CrustType>('Tradicional');
  const [selectedExtras, setSelectedExtras] = useState<ExtraItem[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');

  if (!product) {
    return (
      <SafeAreaView style={styles.errorContainer}>
        <MaterialIcons name="error-outline" size={48} color="#ba1a1a" />
        <Text style={styles.errorText}>Producto no encontrado</Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>Volver al menú</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const isPizza = product.category === 'pizzas';

  // Dynamic price calculation
  let basePrice = product.price;
  if (selectedSize === 'Mediana' && product.priceMediana) {
    basePrice = product.priceMediana;
  } else if (selectedSize === 'Familiar' && product.priceFamiliar) {
    basePrice = product.priceFamiliar;
  }

  const crustAddon = selectedCrust === 'Artesanal' ? 3.00 : 0;
  const extrasTotal = selectedExtras.reduce((sum, e) => sum + e.price, 0);
  const unitPrice = basePrice + crustAddon + extrasTotal;
  const totalPrice = unitPrice * quantity;

  const toggleExtra = (extra: ExtraItem) => {
    setSelectedExtras((prev) => {
      const exists = prev.some((e) => e.name === extra.name);
      if (exists) {
        return prev.filter((e) => e.name !== extra.name);
      }
      return [...prev, extra];
    });
  };

  const handleAddToCart = () => {
    addToCart(product, selectedSize, selectedCrust, selectedExtras, quantity, notes);
    Alert.alert(
      '¡Agregado!',
      `${product.name} (${selectedSize}) fue agregado a tu carrito.`,
      [{ text: 'Ver Carrito', onPress: () => router.push('/(tabs)/cart') }, { text: 'Seguir pidiendo', onPress: () => router.back() }]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Banner Header con Imagen */}
        <View style={styles.imageHeader}>
          <Image source={{ uri: product.image }} style={styles.headerImage} contentFit="cover" />
          <TouchableOpacity style={styles.closeBtn} onPress={() => router.back()}>
            <MaterialIcons name="close" size={24} color="#191c1d" />
          </TouchableOpacity>
        </View>

        {/* Info Principal */}
        <View style={styles.bodyContainer}>
          <Text style={styles.title}>{product.name}</Text>
          <Text style={styles.priceTag}>S/ {unitPrice.toFixed(2)}</Text>
          <Text style={styles.description}>{product.description}</Text>

          {/* Opciones de Pizza */}
          {isPizza && (
            <>
              {/* Selección de Tamaño */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Tamaño</Text>
                <View style={styles.sizeOptionsRow}>
                  <TouchableOpacity
                    style={[styles.sizeCard, selectedSize === 'Personal' && styles.sizeCardActive]}
                    onPress={() => setSelectedSize('Personal')}
                  >
                    <Text style={[styles.sizeTitle, selectedSize === 'Personal' && styles.sizeTitleActive]}>
                      Personal
                    </Text>
                    <Text style={[styles.sizePrice, selectedSize === 'Personal' && styles.sizePriceActive]}>
                      S/ {(product.pricePersonal || product.price).toFixed(2)}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.sizeCard, selectedSize === 'Mediana' && styles.sizeCardActive]}
                    onPress={() => setSelectedSize('Mediana')}
                  >
                    <Text style={[styles.sizeTitle, selectedSize === 'Mediana' && styles.sizeTitleActive]}>
                      Mediana
                    </Text>
                    <Text style={[styles.sizePrice, selectedSize === 'Mediana' && styles.sizePriceActive]}>
                      S/ {(product.priceMediana || product.price + 10).toFixed(2)}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.sizeCard, selectedSize === 'Familiar' && styles.sizeCardActive]}
                    onPress={() => setSelectedSize('Familiar')}
                  >
                    <Text style={[styles.sizeTitle, selectedSize === 'Familiar' && styles.sizeTitleActive]}>
                      Familiar
                    </Text>
                    <Text style={[styles.sizePrice, selectedSize === 'Familiar' && styles.sizePriceActive]}>
                      S/ {(product.priceFamiliar || product.price + 24).toFixed(2)}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Tipo de Masa */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Tipo de Masa</Text>
                <View style={styles.crustRow}>
                  {(['Tradicional', 'Delgada', 'Artesanal'] as CrustType[]).map((crust) => {
                    const isSelected = selectedCrust === crust;
                    return (
                      <TouchableOpacity
                        key={crust}
                        style={[styles.crustChip, isSelected && styles.crustChipActive]}
                        onPress={() => setSelectedCrust(crust)}
                      >
                        <Text style={[styles.crustText, isSelected && styles.crustTextActive]}>
                          {crust} {crust === 'Artesanal' ? '(+ S/ 3.00)' : ''}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* Ingredientes / Extras */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Extras (Opcional)</Text>
                <View style={styles.extrasList}>
                  {EXTRA_TOPPINGS.map((extra) => {
                    const isSelected = selectedExtras.some((e) => e.name === extra.name);
                    return (
                      <TouchableOpacity
                        key={extra.name}
                        style={[styles.extraCard, isSelected && styles.extraCardActive]}
                        onPress={() => toggleExtra(extra)}
                      >
                        <View style={styles.extraLeft}>
                          <Image source={{ uri: extra.image }} style={styles.extraImage} />
                          <Text style={styles.extraName}>{extra.name}</Text>
                        </View>
                        <Text style={[styles.extraPrice, isSelected && styles.extraPriceActive]}>
                          + S/ {extra.price.toFixed(2)}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            </>
          )}

          {/* Indicaciones / Observaciones */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Observaciones Especiales</Text>
            <TextInput
              style={styles.notesInput}
              placeholder="Ej. Sin orégano, extra crujiente, cortar en 8 porciones..."
              placeholderTextColor="#916f65"
              value={notes}
              onChangeText={setNotes}
              multiline
            />
          </View>

          {/* Stepper de Cantidad */}
          <View style={styles.quantitySection}>
            <Text style={styles.sectionTitle}>Cantidad</Text>
            <View style={styles.stepperContainer}>
              <TouchableOpacity
                style={styles.stepperBtn}
                onPress={() => setQuantity((q) => Math.max(1, q - 1))}
              >
                <MaterialIcons name="remove" size={20} color="#aa3000" />
              </TouchableOpacity>
              <Text style={styles.quantityValue}>{quantity}</Text>
              <TouchableOpacity
                style={styles.stepperBtn}
                onPress={() => setQuantity((q) => q + 1)}
              >
                <MaterialIcons name="add" size={20} color="#aa3000" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Footer Fijo con Botón de Compra */}
      <View style={styles.stickyFooter}>
        <TouchableOpacity style={styles.addToCartBtn} activeOpacity={0.88} onPress={handleAddToCart}>
          <MaterialIcons name="shopping-cart" size={22} color="#ffffff" />
          <Text style={styles.addToCartText}>Agregar al carrito</Text>
          <Text style={styles.addToCartPrice}>S/ {totalPrice.toFixed(2)}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  scrollContent: {
    paddingBottom: 100,
  },
  imageHeader: {
    height: 240,
    width: '100%',
    position: 'relative',
    backgroundColor: '#f3f4f5',
  },
  headerImage: {
    width: '100%',
    height: '100%',
  },
  closeBtn: {
    position: 'absolute',
    top: Platform.OS === 'android' ? 16 : 10,
    right: 16,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  bodyContainer: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#191c1d',
    marginBottom: 4,
  },
  priceTag: {
    fontSize: 22,
    fontWeight: '800',
    color: '#aa3000',
    marginBottom: 10,
  },
  description: {
    fontSize: 14,
    color: '#5c4037',
    lineHeight: 20,
    marginBottom: 20,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#191c1d',
    marginBottom: 10,
  },
  sizeOptionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  sizeCard: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderRadius: 16,
    backgroundColor: '#f8f9fa',
    borderWidth: 1.5,
    borderColor: '#e1e3e4',
    alignItems: 'center',
  },
  sizeCardActive: {
    backgroundColor: '#ffdbd0',
    borderColor: '#aa3000',
  },
  sizeTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#191c1d',
  },
  sizeTitleActive: {
    color: '#aa3000',
  },
  sizePrice: {
    fontSize: 12,
    color: '#5c4037',
    marginTop: 4,
    fontWeight: '600',
  },
  sizePriceActive: {
    color: '#aa3000',
    fontWeight: '700',
  },
  crustRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  crustChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e1e3e4',
  },
  crustChipActive: {
    backgroundColor: '#aa3000',
    borderColor: '#aa3000',
  },
  crustText: {
    fontSize: 13,
    color: '#5c4037',
    fontWeight: '600',
  },
  crustTextActive: {
    color: '#ffffff',
    fontWeight: '700',
  },
  extrasList: {
    gap: 8,
  },
  extraCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 10,
    borderRadius: 16,
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e1e3e4',
  },
  extraCardActive: {
    backgroundColor: '#ffdbd0',
    borderColor: '#aa3000',
  },
  extraLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  extraImage: {
    width: 36,
    height: 36,
    borderRadius: 10,
  },
  extraName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#191c1d',
  },
  extraPrice: {
    fontSize: 13,
    fontWeight: '700',
    color: '#5c4037',
  },
  extraPriceActive: {
    color: '#aa3000',
  },
  notesInput: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e1e3e4',
    borderRadius: 16,
    padding: 12,
    fontSize: 14,
    color: '#191c1d',
    minHeight: 70,
    textAlignVertical: 'top',
  },
  quantitySection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  stepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffdbd0',
    borderRadius: 20,
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  stepperBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityValue: {
    fontSize: 16,
    fontWeight: '800',
    color: '#aa3000',
    paddingHorizontal: 16,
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
  addToCartBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#aa3000',
    borderRadius: 20,
    paddingHorizontal: 20,
    height: 54,
    shadowColor: '#aa3000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  addToCartText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
    marginLeft: 10,
  },
  addToCartPrice: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '800',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  errorText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#191c1d',
    marginVertical: 12,
  },
  backBtn: {
    backgroundColor: '#aa3000',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 16,
  },
  backBtnText: {
    color: '#ffffff',
    fontWeight: '700',
  },
});
