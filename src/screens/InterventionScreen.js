import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../context/AppContext';

const { width } = Dimensions.get('window');

const PHASES = [
  { key: 'inhale',  label: 'Tarik',    duration: 4, instruction: 'Tarik Napas' },
  { key: 'hold',    label: 'Tahan',    duration: 4, instruction: 'Tahan Sejenak' },
  { key: 'exhale',  label: 'Hembuskan', duration: 4, instruction: 'Hembuskan' },
];

const TOTAL_DURATION_S = 4 * 60; // 4 minutes session

export default function InterventionScreen({ navigation }) {
  const { completeInterventionSession, biometric } = useApp();

  const [phaseIndex, setPhaseIndex]     = useState(0);
  const [phaseCount, setPhaseCount]     = useState(PHASES[0].duration);
  const [elapsed, setElapsed]           = useState(0);
  const [sessionDone, setSessionDone]   = useState(false);
  const [voiceOn, setVoiceOn]           = useState(true);

  const circleScale  = useRef(new Animated.Value(1)).current;
  const circleOpacity = useRef(new Animated.Value(0.9)).current;
  const intervalRef  = useRef(null);

  // Breathing animation
  useEffect(() => {
    const phase = PHASES[phaseIndex];
    const toScale = phase.key === 'inhale' ? 1.18 : phase.key === 'hold' ? 1.18 : 0.95;
    const dur     = phase.duration * 1000;

    Animated.parallel([
      Animated.timing(circleScale, {
        toValue: toScale,
        duration: dur,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(circleOpacity, {
        toValue: phase.key === 'exhale' ? 0.75 : 1,
        duration: dur,
        useNativeDriver: true,
      }),
    ]).start();
  }, [phaseIndex]);

  // Session timer
  useEffect(() => {
    if (sessionDone) return;

    intervalRef.current = setInterval(() => {
      setElapsed((prev) => {
        if (prev + 1 >= TOTAL_DURATION_S) {
          clearInterval(intervalRef.current);
          setSessionDone(true);
          return TOTAL_DURATION_S;
        }
        return prev + 1;
      });

      setPhaseCount((prev) => {
        if (prev <= 1) {
          setPhaseIndex((pi) => (pi + 1) % PHASES.length);
          return PHASES[(phaseIndex + 1) % PHASES.length].duration;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(intervalRef.current);
  }, [sessionDone]);

  const remaining = TOTAL_DURATION_S - elapsed;
  const mins = String(Math.floor(remaining / 60)).padStart(2, '0');
  const secs = String(remaining % 60).padStart(2, '0');

  const handleFeedback = useCallback(async (feelsBetter) => {
    clearInterval(intervalRef.current);
    await completeInterventionSession({ interventionId: 'box-breathing', feelsBetter });
    if (feelsBetter) {
      navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
    } else {
      navigation.reset({ index: 0, routes: [{ name: 'MainTabs', params: { screen: 'Dukungan' } }] });
    }
  }, [navigation, completeInterventionSession]);

  const currentPhase = PHASES[phaseIndex];

  return (
    <LinearGradient colors={['#EEF0FF', '#F4F3FF', '#E8E5FF']} style={styles.container}>
      <SafeAreaView style={styles.safe} edges={['top']}>

        {/* ── Top Bar ──────────────────────────────────────────────────────────── */}
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.closeBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="close" size={22} color="#475569" />
          </TouchableOpacity>
          <View style={styles.titlePill}>
            <Text style={styles.titlePillText}>Intervensi Stres</Text>
          </View>
          <TouchableOpacity style={styles.watchBtn}>
            <Ionicons name="watch-outline" size={22} color="#5B4CE6" />
          </TouchableOpacity>
        </View>

        {/* ── Alert Banner ─────────────────────────────────────────────────────── */}
        <View style={styles.alertBanner}>
          <View style={styles.alertIconWrap}>
            <Ionicons name="warning" size={18} color="#F59E0B" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.alertTitle}>Deteksi Lonjakan Stres!</Text>
            <Text style={styles.alertBody}>
              HRV Anda menurun mendadak ke {biometric?.hrv_sdnn || 28} ms (Stres Tinggi terdeteksi
              oleh sensor smartwatch). Mari ambil napas sejenak untuk menenangkan sistem saraf Anda.
            </Text>
          </View>
        </View>

        {/* ── Breathing Circle ─────────────────────────────────────────────────── */}
        <View style={styles.circleArea}>
          {/* Outer glow ring */}
          <Animated.View
            style={[
              styles.circleOuter,
              { opacity: circleOpacity, transform: [{ scale: circleScale }] },
            ]}
          >
            <LinearGradient
              colors={['#C4B5FD', '#A78BFA', '#7C3AED']}
              style={styles.circleInner}
            >
              <Ionicons name="leaf-outline" size={34} color="#FFFFFF" />
              <Text style={styles.phaseLabel}>{currentPhase.instruction}</Text>
              <Text style={styles.phaseCount}>{phaseCount} Detik...</Text>
            </LinearGradient>
          </Animated.View>
        </View>

        {/* ── Timer & Voice Guide ───────────────────────────────────────────────── */}
        <View style={styles.timerRow}>
          <Ionicons name="time-outline" size={15} color="#64748B" />
          <Text style={styles.timerText}>{mins}:{secs} tersisa</Text>
        </View>

        <TouchableOpacity style={styles.voicePill} onPress={() => setVoiceOn((v) => !v)}>
          <Ionicons
            name={voiceOn ? 'volume-high-outline' : 'volume-mute-outline'}
            size={15}
            color="#5B4CE6"
          />
          <Text style={styles.voiceText}>
            {voiceOn ? 'Panduan Suara Lembut Aktif' : 'Panduan Suara Nonaktif'}
          </Text>
        </TouchableOpacity>

        {/* ── Phase Stepper ─────────────────────────────────────────────────────── */}
        <View style={styles.stepper}>
          {PHASES.map((p, i) => (
            <React.Fragment key={p.key}>
              <View style={styles.stepItem}>
                <View style={[styles.stepDot, i === phaseIndex && styles.stepDotActive]}>
                  {i === phaseIndex && <View style={styles.stepDotInner} />}
                </View>
                <Text style={[styles.stepLabel, i === phaseIndex && styles.stepLabelActive]}>
                  {p.label} ({p.duration}s)
                </Text>
              </View>
              {i < PHASES.length - 1 && <View style={styles.stepLine} />}
            </React.Fragment>
          ))}
        </View>

        {/* ── Feedback Card ─────────────────────────────────────────────────────── */}
        <View style={styles.feedbackCard}>
          <Text style={styles.feedbackTitle}>Apakah Anda merasa lebih baik setelah sesi ini?</Text>
          <Text style={styles.feedbackSub}>
            Biometrik detak nadi Anda terpantau kembali ke {biometric?.bpm || 74} BPM
          </Text>

          <TouchableOpacity style={styles.yesBtnWrap} onPress={() => handleFeedback(true)}>
            <LinearGradient
              colors={['#6C5CE7', '#4834D4']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.yesBtn}
            >
              <Ionicons name="checkmark-circle-outline" size={18} color="#FFFFFF" />
              <Text style={styles.yesBtnText}>Ya, Jauh Lebih Baik</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity style={styles.noBtn} onPress={() => handleFeedback(false)}>
            <Text style={styles.noBtnText}>Belum, Butuh Bantuan / Teman Cerita</Text>
          </TouchableOpacity>
        </View>

      </SafeAreaView>
    </LinearGradient>
  );
}

const CIRCLE_SIZE = 220;

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },

  // Top bar
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  titlePill: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
    elevation: 2,
    shadowColor: '#5B4CE6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  titlePillText: { fontSize: 14, fontWeight: '700', color: '#1E1B4B' },
  watchBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#5B4CE6',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },

  // Alert banner
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: '#FFFBEB',
    borderWidth: 1.5,
    borderColor: '#FDE68A',
    borderRadius: 16,
    padding: 14,
  },
  alertIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertTitle: { fontSize: 14, fontWeight: '700', color: '#B45309', marginBottom: 3 },
  alertBody:  { fontSize: 12, color: '#78350F', lineHeight: 17 },

  // Circle
  circleArea: { alignItems: 'center', marginBottom: 20 },
  circleOuter: {
    width: CIRCLE_SIZE + 24,
    height: CIRCLE_SIZE + 24,
    borderRadius: (CIRCLE_SIZE + 24) / 2,
    backgroundColor: 'rgba(167, 139, 250, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#6C5CE7',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
  },
  circleInner: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  phaseLabel: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.3,
    marginTop: 8,
  },
  phaseCount: { fontSize: 15, color: 'rgba(255,255,255,0.85)', fontWeight: '500' },

  // Timer
  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 10,
  },
  timerText: { fontSize: 15, fontWeight: '600', color: '#475569' },

  // Voice pill
  voicePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 7,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#DDD6FE',
    elevation: 2,
    shadowColor: '#5B4CE6',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
  },
  voiceText: { fontSize: 12, fontWeight: '600', color: '#5B4CE6' },

  // Phase stepper
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 20,
    marginBottom: 20,
    gap: 4,
  },
  stepItem:  { alignItems: 'center', gap: 4 },
  stepDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#DDD6FE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDotActive: { backgroundColor: '#5B4CE6' },
  stepDotInner: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#FFFFFF' },
  stepLine: { width: 28, height: 2, backgroundColor: '#DDD6FE', marginBottom: 20 },
  stepLabel: { fontSize: 10, color: '#94A3B8', fontWeight: '600' },
  stepLabelActive: { color: '#5B4CE6' },

  // Feedback card
  feedbackCard: {
    marginHorizontal: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    gap: 12,
    elevation: 6,
    shadowColor: '#5B4CE6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
  },
  feedbackTitle: { fontSize: 15, fontWeight: '700', color: '#1E1B4B', textAlign: 'center' },
  feedbackSub:   { fontSize: 12, color: '#64748B', textAlign: 'center', marginTop: -4 },

  yesBtnWrap: { borderRadius: 16, overflow: 'hidden' },
  yesBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
    borderRadius: 16,
  },
  yesBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },

  noBtn: {
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
  },
  noBtnText: { color: '#5B4CE6', fontSize: 14, fontWeight: '600' },
});
