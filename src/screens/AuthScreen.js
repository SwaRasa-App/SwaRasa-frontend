import React, { useState } from 'react';
import {
  Alert,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../context/AppContext';

const { width } = Dimensions.get('window');

export default function AuthScreen({ navigation }) {
  const { login, register } = useApp();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Lengkapi Data', 'Email dan password wajib diisi.');
      return;
    }
    if (mode === 'register' && !name.trim()) {
      Alert.alert('Lengkapi Data', 'Nama lengkap wajib diisi.');
      return;
    }
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(email.trim(), password);
        navigation.replace('ConnectWatch');
      } else {
        await register(name.trim(), email.trim(), password);
        navigation.replace('ConnectWatch');
      }
    } catch (err) {
      Alert.alert('Gagal', err.message || 'Terjadi kesalahan. Coba lagi.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <LinearGradient
        colors={['#EEF0FF', '#F7F6FC']}
        style={styles.screen}
      >
        {/* Header graphic */}
        <View style={styles.headerArea}>
          <View style={styles.headerCircle}>
            <LinearGradient colors={['#6C5CE7', '#4834D4']} style={styles.iconBox}>
              <Ionicons name="leaf" size={28} color="#FFFFFF" />
            </LinearGradient>
          </View>
          <Text style={styles.brandName}>SwaRasa</Text>
          <Text style={styles.brandTagline}>Pantau stres. Jaga keseimbangan jiwa.</Text>
        </View>

        <ScrollView contentContainerStyle={styles.formContainer} showsVerticalScrollIndicator={false}>
          {/* Tab Switcher */}
          <View style={styles.tabRow}>
            <TouchableOpacity
              style={[styles.tabBtn, mode === 'login' && styles.tabBtnActive]}
              onPress={() => setMode('login')}
            >
              <Text style={[styles.tabText, mode === 'login' && styles.tabTextActive]}>
                Masuk
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tabBtn, mode === 'register' && styles.tabBtnActive]}
              onPress={() => setMode('register')}
            >
              <Text style={[styles.tabText, mode === 'register' && styles.tabTextActive]}>
                Daftar
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              {mode === 'login' ? 'Selamat Datang Kembali' : 'Buat Akun Baru'}
            </Text>
            <Text style={styles.cardSub}>
              {mode === 'login'
                ? 'Masuk untuk melihat kondisi biometrik Anda'
                : 'Mulai perjalanan kesehatan mental Anda'}
            </Text>

            {mode === 'register' && (
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Nama Lengkap</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="person-outline" size={18} color="#94A3B8" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Masukkan nama lengkap"
                    placeholderTextColor="#CBD5E1"
                    value={name}
                    onChangeText={setName}
                  />
                </View>
              </View>
            )}

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="mail-outline" size={18} color="#94A3B8" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="nama@email.com"
                  placeholderTextColor="#CBD5E1"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Password</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="lock-closed-outline" size={18} color="#94A3B8" style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="Minimal 6 karakter"
                  placeholderTextColor="#CBD5E1"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPass}
                />
                <TouchableOpacity onPress={() => setShowPass((p) => !p)} style={{ padding: 4 }}>
                  <Ionicons
                    name={showPass ? 'eye-off-outline' : 'eye-outline'}
                    size={18}
                    color="#94A3B8"
                  />
                </TouchableOpacity>
              </View>
            </View>

            {mode === 'login' && (
              <TouchableOpacity style={styles.forgotBtn}>
                <Text style={styles.forgotText}>Lupa password?</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[styles.submitBtn, loading && { opacity: 0.75 }]}
              onPress={handleSubmit}
              disabled={loading}
            >
              <LinearGradient
                colors={['#6C5CE7', '#4834D4']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.submitGradient}
              >
                <Text style={styles.submitText}>
                  {loading
                    ? 'Memproses...'
                    : mode === 'login'
                    ? 'Masuk'
                    : 'Buat Akun'}
                </Text>
                {!loading && (
                  <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
                )}
              </LinearGradient>
            </TouchableOpacity>

            {/* Demo quick login */}
            <TouchableOpacity
              style={styles.demoBtn}
              onPress={() => {
                setEmail('devara@swarasa.id');
                setPassword('swarasa123');
                setMode('login');
              }}
            >
              <Ionicons name="flash-outline" size={14} color="#5B4CE6" />
              <Text style={styles.demoBtnText}>Gunakan akun demo</Text>
            </TouchableOpacity>
          </View>

          {/* Info biometric */}
          <View style={styles.infoRow}>
            {[
              { icon: 'shield-checkmark-outline', label: 'Privasi Terlindungi' },
              { icon: 'watch-outline', label: 'Smartwatch Ready' },
              { icon: 'heart-outline', label: 'Klinis Tervalidasi' },
            ].map((item) => (
              <View key={item.label} style={styles.infoBadge}>
                <Ionicons name={item.icon} size={16} color="#5B4CE6" />
                <Text style={styles.infoBadgeText}>{item.label}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  headerArea: {
    alignItems: 'center',
    paddingTop: 56,
    paddingBottom: 20,
  },
  headerCircle: {
    marginBottom: 12,
  },
  iconBox: {
    width: 60,
    height: 60,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1E1B4B',
    letterSpacing: -0.5,
  },
  brandTagline: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 4,
  },
  formContainer: {
    paddingHorizontal: 20,
    paddingBottom: 36,
    gap: 16,
  },
  tabRow: {
    flexDirection: 'row',
    backgroundColor: '#ECEAF8',
    borderRadius: 16,
    padding: 4,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 12,
    alignItems: 'center',
  },
  tabBtnActive: { backgroundColor: '#5B4CE6' },
  tabText: { fontSize: 14, fontWeight: '600', color: '#475569' },
  tabTextActive: { color: '#FFFFFF' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 22,
    gap: 16,
    shadowColor: '#5B4CE6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  cardTitle: { fontSize: 20, fontWeight: '700', color: '#1E1B4B' },
  cardSub: { fontSize: 13, color: '#64748B', marginTop: -8 },
  inputGroup: { gap: 6 },
  inputLabel: { fontSize: 13, fontWeight: '600', color: '#374151' },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F7FD',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1.5,
    borderColor: '#E8E5FF',
    gap: 8,
  },
  inputIcon: {},
  input: {
    flex: 1,
    fontSize: 14,
    color: '#1E1B4B',
  },
  forgotBtn: { alignSelf: 'flex-end', marginTop: -8 },
  forgotText: { fontSize: 12, fontWeight: '600', color: '#5B4CE6' },
  submitBtn: { borderRadius: 16, overflow: 'hidden', marginTop: 4 },
  submitGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    gap: 8,
  },
  submitText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  demoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 6,
  },
  demoBtnText: { fontSize: 12, fontWeight: '600', color: '#5B4CE6' },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  infoBadge: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 10,
    gap: 6,
    borderWidth: 1,
    borderColor: '#EDEBF8',
  },
  infoBadgeText: { fontSize: 10, fontWeight: '600', color: '#475569', textAlign: 'center' },
});
