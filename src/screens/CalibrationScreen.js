import React, { useEffect, useRef, useState } from 'react';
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
const GAUGE_SIZE = 200;

export default function CalibrationScreen({ navigation }) {
  const { calibrateWatch, syncWatchNow } = useApp();

  const [progress, setProgress]   = useState(0);     // 0-100
  const [bpm, setBpm]             = useState(68);
  const [phase, setPhase]         = useState('collecting'); // collecting | done
  const [calibrating, setCalibrating] = useState(false);

  const arcAnim    = useRef(new Animated.Value(0)).current;
  const heartAnim  = useRef(new Animated.Value(1)).current;
  const waveAnim   = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  // Heartbeat pulse
  useEffect(() => {
    const beat = Animated.sequence([
      Animated.timing(heartAnim, { toValue: 1.15, duration: 300, useNativeDriver: true }),
      Animated.timing(heartAnim, { toValue: 1,    duration: 300, useNativeDriver: true }),
    ]);
    Animated.loop(beat, { iterations: -1 }).start();
  }, []);

  // HRV wave
  useEffect(() => {
    Animated.loop(
      Animated.timing(waveAnim, {
        toValue: 1,
        duration: 2200,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  // Simulate BPM fluctuation
  useEffect(() => {
    const iv = setInterval(() => {
      setBpm(68 + Math.round((Math.random() - 0.5) * 6));
    }, 1200);
    return () => clearInterval(iv);
  }, []);

  async function startCalibration() {
    if (calibrating) return;
    setCalibrating(true);
    setPhase('collecting');
    setProgress(0);

    // Animate arc + progress bar over 8 seconds
    Animated.timing(arcAnim, {
      toValue: 1,
      duration: 8000,
      easing: Easing.out(Easing.ease),
      useNativeDriver: false,
    }).start();

    Animated.timing(progressAnim, {
      toValue: 100,
      duration: 8000,
      easing: Easing.out(Easing.ease),
      useNativeDriver: false,
    }).start();

    // Live progress counter
    let p = 0;
    const iv = setInterval(() => {
      p = Math.min(p + 1.3, 100);
      setProgress(Math.round(p));
      if (p >= 100) clearInterval(iv);
    }, 110);

    // After 8s finish
    await new Promise((r) => setTimeout(r, 8000));
    setPhase('done');
    setCalibrating(false);

    const baselineBpm = bpm;
    await calibrateWatch({ baselineBpm, baselineHrvMs: 52, breathRateRpm: 14 });
    await syncWatchNow();
  }

  async function goHome() {
    navigation.replace('MainTabs');
  }

  // Arc color interpolation
  const arcColor = arcAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ['#60A5FA', '#818CF8', '#7C3AED'],
  });

  return (
    <LinearGradient colors={['#EEF0FF', '#F4F3FF', '#E8E5FF']} style={styles.container}>
      <SafeAreaView style={styles.safe} edges={['top']}>

        {/* ── Top bar ───────────────────────────────────────────────────────────── */}
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back" size={22} color="#475569" />
          </TouchableOpacity>
          <View style={styles.titlePill}>
            <Text style={styles.titlePillText}>Kalibrasi Smartwatch</Text>
          </View>
          <TouchableOpacity style={styles.iconBtn}>
            <Ionicons name="help-circle-outline" size={22} color="#5B4CE6" />
          </TouchableOpacity>
        </View>

        {/* ── Watch mockup ─────────────────────────────────────────────────────── */}
        <View style={styles.watchArea}>
          {/* Decorative blobs */}
          <View style={styles.blobTL} />
          <View style={styles.blobBR} />

          <View style={styles.watchFrame}>
            <LinearGradient colors={['#1E1B4B', '#312E81']} style={styles.watchFace}>
              <Animated.Text style={[styles.watchBpm, { transform: [{ scale: heartAnim }] }]}>
                {bpm}
              </Animated.Text>
              <Text style={styles.watchBpmUnit}>BPM</Text>
              <View style={styles.watchUnderline} />
              <Ionicons name="wifi-outline" size={16} color="#A78BFA" />
            </LinearGradient>
          </View>
        </View>

        {/* ── Bottom white card ─────────────────────────────────────────────────── */}
        <View style={styles.card}>
          {/* Title row */}
          <View style={styles.cardTitleRow}>
            <View style={styles.greenDot} />
            <Text style={styles.cardTitle}>Mengukur Baseline HRV</Text>
            <TouchableOpacity style={styles.infoBtn}>
              <Ionicons name="information-circle-outline" size={18} color="#5B4CE6" />
            </TouchableOpacity>
          </View>

          {/* Progress pill */}
          <View style={styles.progressPill}>
            <Ionicons name="link-outline" size={14} color="#5B4CE6" />
            <Text style={styles.progressPillText}>
              Sensor Terhubung • Mengumpulkan Data {progress}%
            </Text>
          </View>

          {/* Gauge */}
          <View style={styles.gaugeWrapper}>
            {/* Arc ring drawn with View borders for simplicity */}
            <View style={styles.gaugeRing}>
              <LinearGradient
                colors={['#60A5FA', '#818CF8', '#7C3AED']}
                start={{ x: 0, y: 1 }}
                end={{ x: 1, y: 0 }}
                style={styles.gaugeArcGradient}
              />
              <View style={styles.gaugeCenter}>
                <Text style={styles.gaugeBpm}>{bpm}</Text>
                <Text style={styles.gaugeBpmUnit}>BPM</Text>
                <Text style={styles.gaugeStatus}>Detak Stabil</Text>
                {/* ECG wave line */}
                <View style={styles.ecgLine}>
                  <View style={styles.ecgFlat} />
                  <View style={styles.ecgPeak} />
                  <View style={styles.ecgFlat} />
                </View>
              </View>
            </View>
          </View>

          <Text style={styles.desc}>
            Duduk diam dan bernapas secara alami. Data ini digunakan untuk mengatur ambang batas HRV
            normal Anda, sehingga SwaRasa dapat mendeteksi perubahan kondisi stres dengan lebih
            akurat.
          </Text>

          {/* Bottom metrics row */}
          <View style={styles.metricsRow}>
            <View style={styles.metricItem}>
              <Ionicons name="heart-outline" size={18} color="#EC4899" />
              <Text style={styles.metricLabel}>HRV Akurasi</Text>
              <Text style={styles.metricValue}>Tinggi (±1.2ms)</Text>
            </View>
            <View style={styles.metricDivider} />
            <View style={styles.metricItem}>
              <Ionicons name="leaf-outline" size={18} color="#10B981" />
              <Text style={styles.metricLabel}>Laju Napas</Text>
              <Text style={styles.metricValue}>14 Napas/m</Text>
            </View>
          </View>

          {/* Action buttons */}
          <TouchableOpacity
            style={[styles.calibrateBtn, calibrating && { opacity: 0.75 }]}
            onPress={phase === 'done' ? goHome : startCalibration}
            disabled={calibrating}
          >
            <LinearGradient
              colors={['#6C5CE7', '#4834D4']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.calibrateBtnInner}
            >
              <Text style={styles.calibrateBtnText}>
                {calibrating
                  ? `Mengumpulkan Data ${progress}%...`
                  : phase === 'done'
                  ? '✓ Kalibrasi Selesai — Lanjut →'
                  : 'Mulai Kalibrasi →'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity style={styles.skipBtn} onPress={goHome}>
            <Text style={styles.skipText}>Lewati untuk Sekarang</Text>
          </TouchableOpacity>
        </View>

      </SafeAreaView>
    </LinearGradient>
  );
}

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
  iconBtn: {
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

  // Watch area
  watchArea: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 160,
    marginBottom: 8,
    position: 'relative',
  },
  blobTL: {
    position: 'absolute',
    top: 0,
    left: width * 0.1,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(108, 92, 231, 0.18)',
  },
  blobBR: {
    position: 'absolute',
    bottom: 0,
    right: width * 0.1,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(96, 165, 250, 0.2)',
  },
  watchFrame: {
    elevation: 12,
    shadowColor: '#1E1B4B',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
  },
  watchFace: {
    width: 92,
    height: 110,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: 12,
  },
  watchBpm:     { fontSize: 28, fontWeight: '800', color: '#FFFFFF' },
  watchBpmUnit: { fontSize: 11, color: '#A78BFA', fontWeight: '600' },
  watchUnderline: { width: 36, height: 2, backgroundColor: '#10B981', borderRadius: 2, marginVertical: 4 },

  // Card
  card: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 20,
    gap: 14,
    elevation: 12,
    shadowColor: '#5B4CE6',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  greenDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#10B981' },
  cardTitle: { flex: 1, fontSize: 18, fontWeight: '700', color: '#1E1B4B' },
  infoBtn: { padding: 4 },

  // Progress pill
  progressPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#EEF0FF',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    alignSelf: 'flex-start',
  },
  progressPillText: { fontSize: 12, fontWeight: '600', color: '#5B4CE6' },

  // Gauge
  gaugeWrapper: { alignItems: 'center' },
  gaugeRing: {
    width: GAUGE_SIZE,
    height: GAUGE_SIZE,
    borderRadius: GAUGE_SIZE / 2,
    padding: 10,
    overflow: 'hidden',
    position: 'relative',
  },
  gaugeArcGradient: {
    position: 'absolute',
    inset: 0,
    borderRadius: GAUGE_SIZE / 2,
    padding: 10,
  },
  gaugeCenter: {
    position: 'absolute',
    inset: 12,
    borderRadius: (GAUGE_SIZE - 24) / 2,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#5B4CE6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  gaugeBpm:     { fontSize: 36, fontWeight: '800', color: '#1E1B4B' },
  gaugeBpmUnit: { fontSize: 13, color: '#5B4CE6', fontWeight: '700', marginTop: -4 },
  gaugeStatus:  { fontSize: 12, color: '#64748B', marginTop: 2 },
  ecgLine: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 0,
  },
  ecgFlat: { width: 24, height: 2, backgroundColor: '#DDD6FE', borderRadius: 1 },
  ecgPeak: {
    width: 12,
    height: 20,
    borderRadius: 3,
    backgroundColor: '#5B4CE6',
    marginHorizontal: 3,
  },

  // Description
  desc: { fontSize: 12, color: '#64748B', lineHeight: 18, textAlign: 'center' },

  // Metrics
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F7FD',
    borderRadius: 16,
    padding: 14,
  },
  metricItem: { flex: 1, alignItems: 'center', gap: 4 },
  metricDivider: { width: 1, height: 36, backgroundColor: '#E8E5FF' },
  metricLabel: { fontSize: 11, color: '#94A3B8', fontWeight: '600' },
  metricValue: { fontSize: 13, color: '#1E1B4B', fontWeight: '700' },

  // Buttons
  calibrateBtn: { borderRadius: 16, overflow: 'hidden' },
  calibrateBtnInner: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
  },
  calibrateBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },

  skipBtn: { alignItems: 'center', paddingVertical: 8 },
  skipText: { fontSize: 13, color: '#94A3B8', fontWeight: '600' },
});
