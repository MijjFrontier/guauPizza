import { GoogleIcon } from '@/components/GoogleIcon';
import { MaterialIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { createUserWithEmailAndPassword, GoogleAuthProvider, signInWithPopup, updateProfile } from 'firebase/auth';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { auth } from './firebase';

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleRegister = async () => {
    if (!name || !email || !password) {
      Alert.alert('Atención', 'Por favor completa todos los campos requeridos.');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Atención', 'La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
      if (userCredential.user) {
        await updateProfile(userCredential.user, {
          displayName: name.trim(),
        });
      }
      Alert.alert('¡Registro Exitoso!', 'Tu cuenta ha sido creada con éxito.');
    } catch (error: any) {
      let errorMessage = 'Hubo un problema al crear tu cuenta.';
      if (error.code === 'auth/email-already-in-use') {
        errorMessage = 'Este correo electrónico ya está registrado.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'El correo electrónico no es válido.';
      }
      Alert.alert('Error de Registro', errorMessage);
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
        Alert.alert('Error', 'No se pudo registrar con Google: ' + error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
              <MaterialIcons name="arrow-back" size={24} color="#191c1d" />
            </TouchableOpacity>
            <View style={styles.logoContainer}>
              <Image
                source={require('../assets/images/logo.png')}
                style={styles.logoImage}
                contentFit="contain"
              />
            </View>
            <Text style={styles.welcomeText}>Crea tu cuenta</Text>
            <Text style={styles.subtitleText}>Únete a la familia Guau! Pizza y pide en segundos.</Text>
          </View>

          {/* Form Card Sheet */}
          <View style={styles.sheet}>
            <View style={styles.form}>
              {/* Nombre Completo */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Nombre Completo</Text>
                <View style={styles.inputWrapper}>
                  <MaterialIcons name="person" size={20} color="#916f65" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Ej. Juan Pérez"
                    placeholderTextColor="#916f65"
                    value={name}
                    onChangeText={setName}
                  />
                </View>
              </View>

              {/* Correo Electrónico */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Correo Electrónico</Text>
                <View style={styles.inputWrapper}>
                  <MaterialIcons name="email" size={20} color="#916f65" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="ejemplo@correo.com"
                    placeholderTextColor="#916f65"
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                  />
                </View>
              </View>

              {/* Teléfono */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Teléfono celular</Text>
                <View style={styles.inputWrapper}>
                  <MaterialIcons name="phone" size={20} color="#916f65" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Ej. +51 987 654 321"
                    placeholderTextColor="#916f65"
                    value={phone}
                    onChangeText={setPhone}
                    keyboardType="phone-pad"
                  />
                </View>
              </View>

              {/* Contraseña */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Contraseña</Text>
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

              {/* Botón de Registro */}
              <TouchableOpacity
                style={styles.registerButton}
                onPress={handleRegister}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text style={styles.registerButtonText}>Registrarme</Text>
                )}
              </TouchableOpacity>

              {/* Divider */}
              <View style={styles.dividerContainer}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>O REGÍSTRATE CON</Text>
                <View style={styles.dividerLine} />
              </View>

              {/* Botón Google con el componente GoogleIcon */}
              <TouchableOpacity style={styles.googleButton} onPress={handleGoogleSignIn}>
                <GoogleIcon size={22} />
                <Text style={styles.googleButtonText}>Registrarse con Google</Text>
              </TouchableOpacity>

              {/* Login Link */}
              <View style={styles.loginContainer}>
                <Text style={styles.hasAccountText}>¿Ya tienes una cuenta?</Text>
                <TouchableOpacity onPress={() => router.push('/login')}>
                  <Text style={styles.loginText}>Inicia Sesión</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
    paddingTop: 20,
    paddingBottom: 16,
    alignItems: 'center',
    position: 'relative',
  },
  backBtn: {
    position: 'absolute',
    left: 20,
    top: 10,
    padding: 6,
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
    fontSize: 24,
    fontWeight: '800',
    color: '#191c1d',
    marginBottom: 4,
  },
  subtitleText: {
    fontSize: 13,
    color: '#5c4037',
    textAlign: 'center',
  },
  sheet: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 24,
    paddingTop: 10,
    paddingBottom: 40,
  },
  form: {
    justifyContent: 'center',
  },
  inputGroup: {
    marginBottom: 14,
  },
  label: {
    fontSize: 13,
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
    height: 50,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: '#191c1d',
    height: '100%',
  },
  visibilityBtn: {
    padding: 4,
  },
  registerButton: {
    backgroundColor: '#aa3000',
    borderRadius: 24,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
    shadowColor: '#aa3000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  registerButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 16,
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
    height: 48,
    marginBottom: 16,
  },
  googleButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#191c1d',
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  hasAccountText: {
    fontSize: 14,
    color: '#5c4037',
  },
  loginText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#aa3000',
    marginLeft: 6,
  },
});
