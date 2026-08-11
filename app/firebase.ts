import { initializeApp, getApps, getApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence, getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Configuración de Firebase usando el proyecto seleccionado prueba01-41216
const firebaseConfig = {
  apiKey: "AIzaSyDRAK4iWOyqGYeMlTQr5NxfhRwfs6Pl_04",
  authDomain: "prueba01-41216.firebaseapp.com",
  databaseURL: "https://prueba01-41216-default-rtdb.firebaseio.com",
  projectId: "prueba01-41216",
  storageBucket: "prueba01-41216.firebasestorage.app",
  messagingSenderId: "843233452955",
  appId: "1:843233452955:web:aa44032bb0759c9ad6f73e"
};

// Inicializar Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Inicializar Auth con persistencia de AsyncStorage para React Native
let auth;
try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
} catch (e) {
  auth = getAuth(app);
}

const database = getDatabase(app);
const db = getFirestore(app);

export { app, auth, database, db };
