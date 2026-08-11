# 🍕 Guau! Pizza - Aplicación Móvil de Pedidos & Gestión de Pizzería

Aplicación móvil full-stack desarrollada con **React Native**, **Expo (SDK 54)** y **Firebase (Authentication & Cloud Firestore)**. Ofrece una experiencia fluida e intuitiva tanto para **Clientes** (catálogo interactivo, personalización de pizzas, cupones, pedidos para salón/delivery, seguimiento en vivo y chat de atención) como para **Administradores** (panel de control en tiempo real con 7 módulos de gestión).

---

## 📌 Tabla de Contenidos
1. [Descripción del Proyecto](#-descripción-del-proyecto)
2. [Características Principales](#-características-principales)
3. [Tecnologías Utilizadas](#-tecnologías-utilizadas)
4. [Estructura del Proyecto](#-estructura-del-proyecto)
5. [Requisitos Previos](#-requisitos-previos)
6. [Configuración e Instalación](#-configuración-e-instalación)
7. [Configuración de Firebase](#-configuración-de-firebase)
8. [Ejecución de la Aplicación](#-ejecución-de-la-aplicación)
9. [Generación del APK (Android)](#-generación-del-apk-android)
10. [Integrantes y Créditos](#-integrantes-y-créditos)

---

## 🍕 Descripción del Proyecto

**Guau! Pizza** resuelve los problemas comunes de congestión en toma de pedidos, desorganización en asignación de mesas en salón y falta de comunicación directa entre clientes y el restaurante. 

Mediante una arquitectura de **sincronización en tiempo real**, la app conecta instantáneamente la elección del cliente en la mesa o domicilio con la cocina y caja del negocio, automatizando el cambio de estado de mesas, actualizando el inventario de productos y brindando un seguimiento estado a estado del pedido.

---

## 🚀 Características Principales

### 👤 Módulo para Clientes:
- **Autenticación Flexible**: Registro e inicio de sesión con correo/contraseña y **Google Sign-In**.
- **Catálogo Interactivo**: Filtrado por categorías (Pizzas, Combos, Entradas, Bebidas, Postres), ordenamiento y búsqueda en tiempo real.
- **Personalización Completa**: Selección de tamaño (*Personal, Mediana, Familiar*), tipo de masa (*Tradicional, Delgada, Artesanal*), ingredientes extra y notas especiales para la cocina.
- **Carrito de Compras y Cupones**: Aplicación de códigos promocionales con cálculo automático de descuentos.
- **Checkout Inteligente**:
  - **Consumo en Salón**: Selección de mesa física (cambio de estado automático a `OCUPADA` en la base de datos).
  - **Delivery**: Gestión de direcciones frecuentes y referencia del domicilio.
  - **Simulación de Pagos**: Mercado Pago, Yape/Plin y Efectivo.
- **Seguimiento en Vivo**: Barra de progreso animada con estados: *Pendiente ➔ Confirmado ➔ Preparando ➔ Listo ➔ Entregado*.
- **Chat en Tiempo Real**: Burbuja flotante para mensajería instantánea directa con el administrador de la pizzería.

### 🛡️ Módulo de Administración (Panel Admin):
- **Acceso Directo**: Botón superior derecho en pantalla de login (Clave predeterminada: `admin123`).
- **Dashboard de Métricas**: Indicadores de ventas del día, pedidos pendientes, en preparación y completados.
- **Gestión de Pedidos en Tiempo Real**: Cambio de estado de órdenes recibidas con notificación en vivo al cliente.
- **Gestión de Productos (CRUD)**: Alta, edición de precios por tamaño, descripción e imágenes de productos.
- **Gestión de Mesas (CRUD + Auto-Ocupación)**: Creación de nuevas mesas (*Mesa VIP, Terraza*), eliminación y monitoreo de estado (*LIBRE / OCUPADA*).
- **Gestión de Promociones**: Activación y desactivación de cupones de descuento.
- **Clientes Registrados**: Lista en tiempo real de todos los usuarios registrados a través de la app o Google.
- **Chat Administrativo Inbox**: Bandeja de entrada multi-usuario para responder mensajes de clientes al instante.

---

## 🛠️ Tecnologías Utilizadas

- **Frontend & Framework**: React Native (v0.79.5), Expo SDK (v54.0.0), Expo Router (v4.0.0).
- **Lenguaje**: TypeScript.
- **Backend & Base de Datos**: Google Cloud Firestore (Real-time NoSQL Database).
- **Autenticación**: Firebase Authentication (Email/Password & Google Identity Provider).
- **Estilos & UI**: StyleSheet API native, Expo Vector Icons (MaterialIcons), Expo Image.
- **Navegación**: Expo Router basándonos en File-based Routing (`app/` directory).

---

## 📁 Estructura del Proyecto

```
GuauPicsa/
├── assets/                  # Assets gráficos (logo.png, imágenes estáticas)
├── app/                     # Rutas y pantallas de Expo Router
│   ├── (tabs)/              # Navegación por pestañas principales (Cliente)
│   │   ├── _layout.tsx      # Configuración de Tab Bar con iconos vectoriales
│   │   ├── index.tsx        # Pantalla Principal / Home & Catálogo
│   │   ├── cart.tsx         # Carrito de Compras & Resumen
│   │   ├── orders.tsx       # Historial de Pedidos del Cliente
│   │   └── profile.tsx      # Perfil de Usuario & Direcciones
│   ├── admin/
│   │   └── index.tsx        # Panel de Administración de 7 módulos
│   ├── _layout.tsx          # Layout raíz con AppProvider Context
│   ├── checkout.tsx         # Pantalla de Confirmación de Pedido y Pago
│   ├── firebase.ts          # Configuración e Inicialización del SDK de Firebase
│   ├── context.tsx          # Contexto Global de Estado & Listeners de Firestore
│   ├── login.tsx            # Iniciar Sesión (Cliente / Admin Access)
│   ├── register.tsx         # Crear Cuenta de Usuario
│   └── tracking.tsx         # Rastrear Pedido en Vivo
├── components/              # Componentes reutilizables (GoogleIcon, etc.)
├── package.json             # Dependencias del proyecto
├── app.json                 # Configuración de Expo / EAS Build
└── README.md                # Documentación del proyecto
```

---

## 📋 Requisitos Previos

Antes de ejecutar el proyecto, asegúrate de contar con:
- **Node.js** (v18.0.0 o superior).
- **npm** o **yarn**.
- **Expo Go** instalado en un dispositivo móvil Android/iOS (opcional para pruebas físicas).
- Cuenta activa en **Firebase Console**.

---

## ⚙️ Configuración e Instalación

1. **Clonar el repositorio**:
   ```bash
   git clone https://github.com/tu-usuario/guau-pizza-app.git
   cd guau-pizza-app
   ```

2. **Instalar dependencias**:
   ```bash
   npm install
   ```

---

## 🔥 Configuración de Firebase

1. Crea un proyecto en [Firebase Console](https://console.firebase.google.com/).
2. Habilita **Authentication** (Métodos: Correo electrónico/contraseña y Google).
3. Habilita **Cloud Firestore Database** en Modo de Prueba o Producción.
4. Reemplaza las llaves en `app/firebase.ts` con la configuración de tu proyecto:

```typescript
// app/firebase.ts
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "TU_API_KEY",
  authDomain: "TU_PROJECT_ID.firebaseapp.com",
  projectId: "TU_PROJECT_ID",
  storageBucket: "TU_PROJECT_ID.appspot.com",
  messagingSenderId: "TU_SENDER_ID",
  appId: "TU_APP_ID"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
```

---

## 📱 Ejecución de la Aplicación

### En Navegador Web:
```bash
npm run web
```

### En Dispositivo Móvil (Expo Go):
```bash
npx expo start
```
Escanea el código QR generado en la consola mediante la app **Expo Go** en Android o la app Cámara en iOS.

---

## 📦 Generación del APK (Android)

Para generar el archivo ejecutable `.apk` distribuible en dispositivos Android utilizando **Expo Application Services (EAS Build)**:

1. **Instalar EAS CLI**:
   ```bash
   npm install -g eas-cli
   ```

2. **Iniciar sesión en Expo**:
   ```bash
   eas login
   ```

3. **Configurar el proyecto EAS**:
   ```bash
   eas build:configure
   ```

4. **Compilar el APK para Android**:
   ```bash
   eas build -p android --profile preview
   ```
Al finalizar la compilación en la nube, se proveerá un enlace directo para descargar el archivo `.apk` e instalarlo en cualquier dispositivo Android.

---

## 👥 Integrantes y Créditos

- **Proyecto**: Guau! Pizza Mobile App
- **Curso**: Desarrollo de Aplicaciones Móviles 2
- **Desarrolladores**: Equipo de Desarrollo Guau! Pizza
- **Licencia**: MIT

---
*Desarrollado con ❤️ y mucho queso utilizando React Native & Firebase.*
#   g u a u P i z z a  
 