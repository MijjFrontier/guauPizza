import { GoogleIcon } from '@/components/GoogleIcon';
import { MaterialIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Link, useRouter } from 'expo-router';
import { GoogleAuthProvider, signInWithEmailAndPassword, signInWithPopup } from 'firebase/auth';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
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
import { useApp } from './context';
import { auth } from './firebase';

export default function LoginScreen() {
  const { setIsAdminMode } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Admin Verification Modal State
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminPin, setAdminPin] = useState('');
  const [adminError, setAdminError] = useState('');

  const router = useRouter();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Atención', 'Por favor ingresa tu correo y contraseña.');
      return;
    }

    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (error: any) {
      let errorMessage = 'Hubo un error al iniciar sesión. Inténtalo de nuevo.';
      if (
        error.code === 'auth/invalid-credential' ||
        error.code === 'auth/wrong-password' ||
        error.code === 'auth/user-not-found'
      ) {
        errorMessage = 'Correo o contraseña incorrectos.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'El formato del correo es inválido.';
      }
      Alert.alert('Error de Inicio de Sesión', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    setLoading(true);
    try {
      await signInWithPopup(auth, provider);
    } catch (error: any) {
      if (error.code !== 'auth/popup-closed-by-user') {
        Alert.alert('Error', 'No se pudo iniciar sesión con Google: ' + error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAdminModalSubmit = () => {
    if (adminPin.trim() === 'admin123' || adminPin.trim().toLowerCase() === 'admin') {
      setAdminError('');
      setShowAdminModal(false);
      setAdminPin('');
      setIsAdminMode(true);
      router.push('/admin');
    } else {
      setAdminError('Clave de administrador incorrecta. Intenta con: admin123');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Botón Admin en la esquina superior derecha de la pantalla */}
      <TouchableOpacity style={styles.topRightAdminBtn} onPress={() => setShowAdminModal(true)}>
        <MaterialIcons name="admin-panel-settings" size={24} color="#aa3000" />
      </TouchableOpacity>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Header Superior */}
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <Image
                source={require('../assets/images/logo.png')}
                style={styles.logoImage}
                contentFit="contain"
              />
            </View>
            <Text style={styles.welcomeText}>¡Bienvenido a Guau!</Text>
            <Text style={styles.subtitleText}>
              Inicia sesión para pedir tu pizza favorita.
            </Text>
          </View>

          {/* Form Card Sheet */}
          <View style={styles.sheet}>
            <View style={styles.form}>
              {/* Correo Electrónico */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Correo Electrónico</Text>
                <View style={styles.inputWrapper}>
                  <MaterialIcons name="email" size={20} color="#916f65" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="tucorreo@ejemplo.com"
                    placeholderTextColor="#916f65"
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                  />
                </View>
              </View>

              {/* Contraseña */}
              <View style={styles.inputGroup}>
                <View style={styles.labelRow}>
                  <Text style={styles.label}>Contraseña</Text>
                  <Link href="/forgot-password" asChild>
                    <TouchableOpacity>
                      <Text style={styles.forgotPasswordText}>¿Olvidaste tu contraseña?</Text>
                    </TouchableOpacity>
                  </Link>
                </View>
                <View style={styles.inputWrapper}>
                  <MaterialIcons name="lock" size={20} color="#916f65" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="••••••••"
                    placeholderTextColor="#916f65"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    style={styles.visibilityBtn}
                  >
                    <MaterialIcons
                      name={showPassword ? 'visibility' : 'visibility-off'}
                      size={20}
                      color="#916f65"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Botón de Inicio de Sesión */}
              <TouchableOpacity
                style={styles.loginButton}
                onPress={handleLogin}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text style={styles.loginButtonText}>Iniciar Sesión</Text>
                )}
              </TouchableOpacity>

              {/* Divider */}
              <View style={styles.dividerContainer}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>O CONTINÚA CON</Text>
                <View style={styles.dividerLine} />
              </View>

              {/* Botón Google */}
              <TouchableOpacity style={styles.googleButton} onPress={handleGoogleSignIn}>
                <GoogleIcon size={22} />
                <Text style={styles.googleButtonText}>Google</Text>
              </TouchableOpacity>

              {/* Registro Link */}
              <View style={styles.registerContainer}>
                <Text style={styles.noAccountText}>¿No tienes una cuenta?</Text>
                <Link href="/register" asChild>
                  <TouchableOpacity>
                    <Text style={styles.registerText}>Regístrate</Text>
                  </TouchableOpacity>
                </Link>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Modal de Verificación de Clave de Administrador */}
      <Modal visible={showAdminModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <MaterialIcons name="security" size={32} color="#aa3000" />
              <Text style={styles.modalTitle}>Acceso Administrador</Text>
              <Text style={styles.modalSubtitle}>
                Ingresa la clave secreta para acceder al panel de gestión del negocio.
              </Text>
            </View>

            <TextInput
              style={styles.adminPinInput}
              placeholder="Clave de acceso (ej: admin123)"
              placeholderTextColor="#916f65"
              value={adminPin}
              onChangeText={setAdminPin}
              secureTextEntry
              autoCapitalize="none"
            />

            {!!adminError && <Text style={styles.adminErrorText}>{adminError}</Text>}

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => {
                  setShowAdminModal(false);
                  setAdminPin('');
                  setAdminError('');
                }}
              >
                <Text style={styles.modalCancelText}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.modalSubmitBtn} onPress={handleAdminModalSubmit}>
                <Text style={styles.modalSubmitText}>Ingresar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 24,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 10,
    paddingBottom: 16,
    alignItems: 'center',
    position: 'relative',
  },
  topRightAdminBtn: {
    position: 'absolute',
    top: Platform.OS === 'android' ? 18 : 14,
    right: 20,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#ffdbd0',
    borderWidth: 1,
    borderColor: '#ffc4b4',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  logoContainer: {
    width: 180,
    height: 180,
    backgroundColor: '#ffffff',
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    marginTop: 0,
    shadowColor: '#aa3000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 12,
    elevation: 6,
    borderWidth: 1,
    borderColor: '#ffdbd0',
  },
  logoImage: {
    width: 156,
    height: 156,
    borderRadius: 32,
  },
  welcomeText: {
    fontSize: 26,
    fontWeight: '800',
    color: '#191c1d',
    marginBottom: 6,
    textAlign: 'center',
  },
  subtitleText: {
    fontSize: 14,
    color: '#5c4037',
    textAlign: 'center',
    maxWidth: 280,
  },
  sheet: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 24,
    paddingTop: 10,
    paddingBottom: 24,
  },
  form: {
    justifyContent: 'center',
  },
  inputGroup: {
    marginBottom: 16,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: '#191c1d',
    marginBottom: 6,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e1e3e4',
    borderRadius: 16,
    paddingHorizontal: 14,
    height: 52,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: '#191c1d',
    height: '100%',
  },
  visibilityBtn: {
    padding: 4,
  },
  forgotPasswordText: {
    fontSize: 13,
    color: '#aa3000',
    fontWeight: '700',
  },
  loginButton: {
    backgroundColor: '#aa3000',
    borderRadius: 24,
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    shadowColor: '#aa3000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  loginButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#e1e3e4',
  },
  dividerText: {
    marginHorizontal: 12,
    color: '#916f65',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e1e3e4',
    borderRadius: 24,
    height: 50,
    marginBottom: 24,
  },
  googleButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#191c1d',
  },
  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  noAccountText: {
    fontSize: 14,
    color: '#5c4037',
  },
  registerText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#aa3000',
    marginLeft: 6,
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
  },
  modalHeader: {
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#191c1d',
    marginTop: 8,
  },
  modalSubtitle: {
    fontSize: 13,
    color: '#5c4037',
    textAlign: 'center',
    marginTop: 4,
  },
  adminPinInput: {
    width: '100%',
    height: 50,
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e1e3e4',
    borderRadius: 16,
    paddingHorizontal: 16,
    fontSize: 15,
    color: '#191c1d',
    marginBottom: 12,
  },
  adminErrorText: {
    color: '#b6171e',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 12,
    textAlign: 'center',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
    marginTop: 8,
  },
  modalCancelBtn: {
    flex: 1,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e1e3e4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#5c4037',
  },
  modalSubmitBtn: {
    flex: 1,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#aa3000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalSubmitText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#ffffff',
  },
});
