import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../context/AppContext';

const SCAN_STEPS = [
  { key: 'searching', label: 'Mencari perangkat Bluetooth...', icon: 'bluetooth' },
  { key: 'found', label: 'Aolon Watch terdeteksi', icon: 'watch' },
  { key: 'pairing', label: 'Menghubungkan perangkat...', icon: 'link' },
  { key: 'syncing', label: 'Menyinkronkan Google Fit...', icon: 'cloud-upload-outline' },
  { key: 'done', label: 'Perangkat berhasil terhubung!', icon: 'checkmark-circle' },
];

export default function ConnectWatchScreen({ navigation }) {
  const { calibrateWatch, syncWatchNow } = useApp();
  const [stepIndex, setStepIndex] = useState(0);
  const [scanning, setScanning] = useState(false);
  const [bpm, setBpm] = useState(72);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  const pulse = Animated.loop(
    Animated.sequence([
      Animated.timing(pulseAnim, { toValue: 1.08, duration: 700, useNativeDriver: true }),
      Animated.timing(pulseAnim, { toValue: 1, duration: 700, useNativeDriver: true }),
    ])
  );

  function startScan() {
    setScanning(true);
    setStepIndex(0);
    pulse.start();
    Animated.timing(progressAnim, { toValue: 0, duration: 0, useNativeDriver: false }).start();

    let idx = 0;
    const advance = setInterval(() => {
      idx += 1;
      setStepIndex(idx);
      setBpm(68 + idx * 2);
      Animated.timing(progressAnim, {
        toValue: (idx + 1) / SCAN_STEPS.length,
        duration: 500,
        useNativeDriver: false,
      }).start();

      if (idx >= SCAN_STEPS.length - 1) {
        clearInterval(advance);
        pulse.stop();
        setScanning(false);
      }
    }, 900);
  }

  async function handleProceed() {
    await calibrateWatch({ baselineBpm: bpm, baselineHrvMs: 50, breathRateRpm: 14 });
    await syncWatchNow(false);
    navigation.replace('MainTabs');
  }

  const done = stepIndex >= SCAN_STEPS.length - 1 && !scanning;

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <LinearGradient colors={['#EEF0FF', '#F4F3FF', '#FFFFFF']} style={styles.screen}>
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={20} color="#1E1B4B" />
        </TouchableOpacity>
        <Text style={styles.topTitle}>Hubungkan Smartwatch</Text>
        <View style={{ width: 36 }} />
      </View>

      {/* Watch visual */}
      <View style={styles.watchArea}>
        <View style={styles.circleOuter}>
          <View style={styles.circlePurple} />
          <View style={styles.circleBlue} />
          <Animated.View style={[styles.watchShell, { transform: [{ scale: pulseAnim }] }]}>
            <View style={styles.watchFaceOuter}>
              <View style={styles.watchFace}>
                <Ionicons name="radio" size={20} color="#10B981" />
                <Text style={styles.watchBpm}>{bpm} BPM</Text>
                <View style={styles.watchLine} />
              </View>
            </View>
          </Animated.View>
        </View>
      </View>

      {/* Info card */}
      <View style={styles.card}>
        {/* Progress bar */}
        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
        </View>

        {/* Steps */}
        <View style={styles.stepsContainer}>
          {SCAN_STEPS.map((step, idx) => {
            const active = idx === stepIndex;
            const done2 = idx < stepIndex;
            return (
              <View key={step.key} style={styles.stepRow}>
                <View
                  style={[
                    styles.stepCircle,
                    active && styles.stepCircleActive,
                    done2 && styles.stepCircleDone,
                  ]}
                >
                  <Ionicons
                    name={done2 ? 'checkmark' : step.icon}
                    size={14}
                    color={done2 || active ? '#FFFFFF' : '#94A3B8'}
                  />
                </View>
                <Text
                  style={[
                    styles.stepText,
                    active && styles.stepTextActive,
                    done2 && styles.stepTextDone,
                  ]}
                >
                  {step.label}
                </Text>
              </View>
            );
          })}
        </View>

        {/* Stats when done */}
        {done && (
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Ionicons name="heart-outline" size={18} color="#5B4CE6" />
              <Text style={styles.statLabel}>HRV Aktual</Text>
              <Text style={styles.statValue}>Tinggi (±1.2ms)</Text>
            </View>
            <View style={styles.statBox}>
              <Ionicons name="wind" size={18} color="#10B981" />
              <Text style={styles.statLabel}>Laju Napas</Text>
              <Text style={styles.statValue}>14 Napas/m</Text>
            </View>
          </View>
        )}
      </View>

      <View style={styles.bottomArea}>
        {!scanning && !done && (
          <TouchableOpacity style={styles.primaryBtn} onPress={startScan}>
            <LinearGradient
              colors={['#6C5CE7', '#4834D4']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.primaryGradient}
            >
              <Ionicons name="bluetooth" size={18} color="#FFFFFF" />
              <Text style={styles.primaryText}>Mulai Pemindaian →</Text>
            </LinearGradient>
          </TouchableOpacity>
        )}

        {scanning && (
          <View style={[styles.primaryBtn, { opacity: 0.7 }]}>
            <LinearGradient
              colors={['#6C5CE7', '#4834D4']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.primaryGradient}
            >
              <Text style={styles.primaryText}>Menghubungkan...</Text>
            </LinearGradient>
          </View>
        )}

        {done && (
          <TouchableOpacity style={styles.primaryBtn} onPress={handleProceed}>
            <LinearGradient
              colors={['#10B981', '#059669']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.primaryGradient}
            >
              <Ionicons name="checkmark-circle" size={18} color="#FFFFFF" />
              <Text style={styles.primaryText}>Lanjut ke Beranda →</Text>
            </LinearGradient>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.skipBtn} onPress={() => navigation.replace('MainTabs')}>
          <Text style={styles.skipText}>Lewati untuk Sekarang</Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 54,
    paddingBottom: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#EDEBF8',
  },
  topTitle: { fontSize: 16, fontWeight: '700', color: '#1E1B4B' },
  watchArea: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 200,
  },
  circleOuter: { width: 190, height: 190, alignItems: 'center', justifyContent: 'center' },
  circlePurple: {
    position: 'absolute',
    top: 10,
    left: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#C4B5FD',
    opacity: 0.7,
  },
  circleBlue: {
    position: 'absolute',
    bottom: 14,
    right: 14,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#7DD3FC',
    opacity: 0.7,
  },
  watchShell: {
    width: 120,
    height: 140,
    borderRadius: 32,
    backgroundColor: '#E8E5FF',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
  },
  watchFaceOuter: {
    width: 104,
    height: 124,
    borderRadius: 26,
    backgroundColor: '#1E293B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  watchFace: { alignItems: 'center', gap: 4 },
  watchBpm: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  watchLine: { width: 40, height: 2, borderRadius: 1, backgroundColor: '#10B981' },
  card: {
    marginHorizontal: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    gap: 16,
    shadowColor: '#5B4CE6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
    flex: 1,
  },
  progressTrack: {
    height: 6,
    backgroundColor: '#F1F0FF',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: 6,
    backgroundColor: '#5B4CE6',
    borderRadius: 3,
  },
  stepsContainer: { gap: 14 },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F1F0FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepCircleActive: { backgroundColor: '#5B4CE6' },
  stepCircleDone: { backgroundColor: '#10B981' },
  stepText: { fontSize: 13, color: '#94A3B8', fontWeight: '500', flex: 1 },
  stepTextActive: { color: '#1E1B4B', fontWeight: '700' },
  stepTextDone: { color: '#10B981', fontWeight: '600' },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#F8F7FD',
    borderRadius: 14,
    padding: 12,
    gap: 4,
    alignItems: 'center',
  },
  statLabel: { fontSize: 11, color: '#64748B', fontWeight: '600' },
  statValue: { fontSize: 13, color: '#1E1B4B', fontWeight: '700' },
  bottomArea: { padding: 20, gap: 10 },
  primaryBtn: { borderRadius: 20, overflow: 'hidden' },
  primaryGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    gap: 8,
  },
  primaryText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  skipBtn: { alignItems: 'center', paddingVertical: 8 },
  skipText: { fontSize: 13, fontWeight: '600', color: '#94A3B8' },
});
