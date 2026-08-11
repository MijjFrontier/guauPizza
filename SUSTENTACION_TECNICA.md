# 📄 INFORME TÉCNICO Y DOCUMENTACIÓN DE SUSTENTACIÓN
## **Proyecto: Guau! Pizza - Aplicación Móvil de Pedidos y Gestión con React Native Expo y Firebase**

---

### **DATOS GENERALES DEL PROYECTO**
- **Nombre del Sistema**: Guau! Pizza App
- **Curso**: Desarrollo de Aplicaciones Móviles 2
- **Entorno de Desarrollo**: React Native (v0.79.5), Expo SDK 54, TypeScript, Expo Router (v4.0.0)
- **Backend / Cloud Service**: Google Cloud Firestore & Firebase Authentication
- **Enlace del Repositorio GitHub**: `https://github.com/tu-usuario/guau-pizza-app` *(Reemplazar con enlace real)*
- **Enlace del Prototipo Interactivo Figma**: `https://www.figma.com/proto/tu-enlace-figma-guau-pizza` *(Reemplazar con enlace real)*
- **Integrantes**:
  1. *[Nombre Completo del Estudiante 1]*
  2. *[Nombre Completo del Estudiante 2]*
  3. *[Nombre Completo del Estudiante 3]*

---

## 📍 1. DEFINICIÓN DEL PROBLEMA Y NECESIDADES ESPECÍFICAS

### **1.1 Contexto del Negocio**
La industria gastronómica de comida rápida (especialmente pizzerías) enfrenta serios cuellos de botella durante las horas punta. Los métodos tradicionales basados en comanderas de papel o llamadas telefónicas provocan:
- **Demoras en la toma de pedidos** y errores en la anotación de ingredientes/especificaciones del cliente.
- **Falta de visibilidad del estado de las mesas** en el salón, generando confusión entre mesas libres y ocupadas.
- **Desinformación del cliente** respecto al estado de preparación o entrega de su pedido.
- **Lentitud en la comunicación** entre el cliente en mesa o domicilio y el personal del establecimiento.

### **1.2 Identificación de Retos Específicos**
1. **Duplicidad de Pedidos e Inconsistencias**: Falta de un repositorio centralizado que sincronice la cocina y caja en tiempo real.
2. **Asignación Manual e Ineficiente de Mesas**: Necesidad de automatizar la ocupación de mesas cuando un cliente ordena localmente.
3. **Pérdida de Clientes por Falta de Soporte en Vivo**: Inexistencia de un canal de comunicación en tiempo real integrado en la app.

---

## 🎨 2. DISEÑO Y DECISIONES BASADAS EN PRINCIPIOS DE USABILIDAD (UI/UX)

El diseño de **Guau! Pizza** implementó principios fundamentales de Interacción Humano-Computadora (HCI) y Usabilidad Móvil:

### **2.1 Principios de Usabilidad Aplicados**
1. **Jerarquía Visual y Marca Distintiva**:
   - Paleta de colores cálidos y apetitosos basada en rojo terracota (`#aa3000`), crema (`#ffdbd0`) y verde oliva (`#76b947`) para estados exitosos.
   - Tipografía moderna (*Outfit / Inter*) con variaciones de peso para una lectura ágil en pantallas de 5" a 6.7".
2. **Minimización de la Carga Cognitiva**:
   - Uso de tarjetas de productos en lugar de listas extensas de texto.
   - Categorización limpia por chips deslizables (*Pizzas, Combos, Entradas, Bebidas, Postres*).
3. **Feedback Inmediato y Visibilidad del Estado**:
   - Modales interactivos para personalizar pizzas (Masa, Tamaño, Ingredientes Extra).
   - Componente visual de **Seguimiento en Vivo** (`tracking.tsx`) con una barra de estado dinámica y progresiva (*Pendiente ➔ Confirmado ➔ Preparando ➔ Listo ➔ Entregado*).
4. **Accesibilidad y Ergonomía (Thumb Zone)**:
   - Botón de acción principal (*Continuar al Checkout / Confirmar Pedido*) fijado en la parte inferior (*Sticky Footer*) a una distancia segura de la barra de navegación.
   - Burbuja flotante de Chat colocada estratégicamente en la esquina inferior derecha para un rápido acceso con el pulgar.

---

## 🔬 3. PRUEBAS DE USABILIDAD, PROBLEMAS DETECTADOS Y SOLUCIONES

Durante el ciclo de desarrollo se realizaron **3 iteraciones de pruebas con usuarios simulados** (clientes y administradores). Se detectaron hallazgos clave que guiaron las optimizaciones del sistema:

| ID | Pantalla / Módulo | Problema Detectado durante Pruebas | Causa Raíz Identificada | Solución Técnica Implementada |
|---|---|---|---|---|
| **P-01** | Carrito (`cart.tsx`) | El botón de "Continuar al Checkout" quedaba parcialmente tapado por la barra de navegación inferior. | Superposición de capas `position: absolute` con `bottom: 0` sobre la barra de pestañas (`TabBar`). | Se ajustó el `stickyFooter` con `bottom: 64` y `paddingBottom` preventivo, garantizando 100% de visibilidad y maniobrabilidad. |
| **P-02** | Panel Admin (`admin/index.tsx`) | Los clientes que se registraban con Google no aparecían en el módulo "Clientes Registrados". | La autenticación de Google creaba el usuario en `Firebase Auth` pero no guardaba el perfil en la colección `users` de Firestore. | Se implementó un guardado automático con `setDoc(doc(db, 'users', uid), ...)` dentro del listener `onAuthStateChanged` en `context.tsx`. |
| **P-03** | Chat de Soporte (`context.tsx`) | Los mensajes enviados por clientes no llegaban en tiempo real a la bandeja del Administrador. | El listener escaneaba la colección padre `chats` pero no escuchaba la subcolección interna `messages`. | Se reemplazó el listener por `collectionGroup(db, 'messages')` logrando actualización instantánea bidireccional. |
| **P-04** | Checkout (`checkout.tsx`) | El envío de pedidos en Firestore fallaba al registrar propiedades sin definir (`undefined`). | Firestore arroja excepción runtime al recibir campos con valor `undefined` (ej. `notes`, `orderId` vacíos). | Se creó una función saneadora que filtra recursivamente cualquier propiedad `undefined` antes del `addDoc()`. |
| **P-05** | Gestión de Mesas (`admin/index.tsx`) | No era posible agregar nuevas mesas o eliminarlas, y el estado de la mesa no cambiaba al pedir en el local. | El estado de mesas era estático en memoria y no estaba vinculado al flujo de Checkout. | Se migró la gestión de mesas a la colección `tables` en Firestore con CRUD completo y cambio automático de estado a `OCUPADA` tras confirmar pedido. |
| **P-06** | Login & Registro (`login.tsx`) | Los elementos de inicio de sesión se visualizaban pegados en la parte superior en pantallas largas. | Las propiedades del `ScrollView` no utilizaban centrado flexible. | Se actualizó `scrollContent` con `justifyContent: 'center'`, `flexGrow: 1` y se fijó el botón de Admin en la esquina superior derecha absoluta. |

---

## ⚡ 4. ARQUITECTURA TÉCNICA Y GESTIÓN DE DATOS EN LA NUBE (FIREBASE)

### **4.1 Estructura del Estado Global (`React Context`)**
Toda la lógica de negocio y comunicación con la nube se centraliza en `app/context.tsx` mediante el hook personalizado `useApp()`, garantizando desacoplamiento y reactividad:

```typescript
// Sincronización en tiempo real de Pedidos desde Firestore
useEffect(() => {
  const ordersColl = collection(db, 'orders');
  const unsubscribe = onSnapshot(ordersColl, (snapshot) => {
    const list = snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      ...docSnap.data(),
    }));
    setAllOrders(list);
  });
  return () => unsubscribe();
}, []);
```

### **4.2 Colecciones en Cloud Firestore**
1. **`users`**: Almacena los datos del perfil de cada cliente (*id, name, email, photoURL, createdAt*).
2. **`products`**: Almacena el catálogo de pizzas y complementos (*precios por tamaño, categoría, popularidad, imágenes*).
3. **`tables`**: Gestiona el salón físico (*id, name, status: 'libre' | 'ocupada' | 'reservada', activeOrderId*).
4. **`orders`**: Registra los pedidos realizados (*items, deliveryType, tableNumber, total, paymentMethod, status*).
5. **`chats/{userId}/messages`**: Subcolección de mensajería bidireccional cliente-administrador.

---

## 📱 5. CONFIGURACIÓN DEL ENTORNO Y GUÍA DE EJECUCIÓN (EXPO SDK 54)

### **5.1 Pasos para Ejecución en Desarrollo**
1. **Instalación de Dependencias**:
   ```bash
   npm install
   ```
2. **Ejecución en Web**:
   ```bash
   npm run web
   ```
3. **Ejecución en Dispositivo Físico o Emulador**:
   ```bash
   npx expo start
   ```

### **5.2 Generación del APK Ejecutable (Android EAS)**
```bash
eas build -p android --profile preview
```
Este comando compila la aplicación en la infraestructura en la nube de Expo y genera el paquete `.apk` listo para su instalación y evaluación.

---

## 🗣️ 6. GUÍA DE SUSTENTACIÓN ORAL ANTE EL DOCENTE Y CLASE

Al presentar el proyecto ante la clase, se recomienda estructurar la exposición en 4 bloques:

1. **Introducción y Demostración del Problema (2 mins)**: Explicar cómo la falta de automatización ralentiza el servicio en las pizzerías tradicionales.
2. **Demostración En Vivo del Cliente (4 mins)**:
   - Registro con Google.
   - Personalización de una pizza (Masa Artesanal, Tamaño Familiar, Extra Queso).
   - Aplicación del cupón `GUAU10`.
   - Checkout con selección de **Mesa 3** en salón.
   - Demostración de la pantalla de **Seguimiento en Vivo**.
   - Envío de un mensaje por la burbuja de Chat.
3. **Demostración En Vivo del Panel Administrador (4 mins)**:
   - Ingreso al Panel Admin con la clave `admin123`.
   - Mostrar cómo la **Mesa 3** cambió automáticamente a **`OCUPADA`**.
   - Cambiar el estado del pedido a *Preparando* y *Listo*.
   - Responder el mensaje del cliente en el Inbox en vivo.
   - Demostrar el alta de un nuevo producto y una nueva mesa.
4. **Conclusión y Mejoras Futuras (2 mins)**: Resumir el impacto de Firebase Firestore en tiempo real y la optimización UI/UX lograda tras las pruebas de usuario.

---
*Documento preparado y generado para la sustentación técnica del curso de Desarrollo de Aplicaciones Móviles 2.*
