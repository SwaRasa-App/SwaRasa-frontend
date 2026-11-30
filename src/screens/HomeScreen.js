import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path } from 'react-native-svg';
import { useApp } from '../context/AppContext';

const MOOD_OPTIONS = [
  { emoji: '😌', label: 'Tenang', score: 5 },
  { emoji: '🙂', label: 'Biasa', score: 3 },
  { emoji: '😨', label: 'Cemas', score: 2 },
  { emoji: '🥱', label: 'Lelah', score: 1 },
];

const QUOTES = [
  {
    text: '"Tarik napas dalam-dalam. Setiap hembusan adalah kesempatan untuk melepaskan beban, dan setiap tarikan adalah ruang baru untuk ketenangan."',
    author: '— dr. Hening Swara, Sp.KJ',
  },
];

export default function HomeScreen({ navigation }) {
  const { user, biometric, hasStressAlert, syncWatchNow, addJournalEntry } = useApp();
  const [selectedMood, setSelectedMood] = useState(null);
  const [journalNote, setJournalNote] = useState('');
  const [savingJournal, setSavingJournal] = useState(false);

  const statusColor =
    biometric?.stress_status === 'Stres'
      ? '#EF4444'
      : biometric?.stress_status === 'Waspada'
      ? '#F59E0B'
      : '#5B4CE6';

  const statusSubtitle =
    biometric?.stress_status === 'Stres'
      ? 'Tingkat Tinggi'
      : biometric?.stress_status === 'Waspada'
      ? 'Perlu Jeda'
      : 'Tingkat Rendah';

  async function handleSaveJournal() {
    if (!selectedMood) {
      Alert.alert('Pilih Suasana Hati', 'Silakan pilih mood terlebih dahulu.');
      return;
    }
    setSavingJournal(true);
    try {
      await addJournalEntry({
        moodLabel: selectedMood.label,
        moodScore: selectedMood.score,
        note: journalNote.trim() || selectedMood.label,
      });
      setSelectedMood(null);
      setJournalNote('');
      Alert.alert('✓ Tersimpan', 'Jurnal suasana hati berhasil dicatat.');
    } finally {
      setSavingJournal(false);
    }
  }

  const bpm = biometric?.bpm ?? 68;
  const hrv = biometric?.hrv_sdnn ?? 48;
  const score = biometric?.stress_score ?? 18;
  const statusLabel = biometric?.stress_status ?? 'Rileks';
  const battery = user?.deviceBattery ?? 94;
  const connected = user?.connected ?? true;

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Ionicons name="leaf" size={20} color="#5B4CE6" />
          <Text style={styles.headerBrand}>SwaRasa</Text>
        </View>
        <TouchableOpacity
          style={styles.bellBtn}
          onPress={() => navigation.navigate('Intervention')}
        >
          <Ionicons name="notifications-outline" size={22} color="#1E1B4B" />
          {(hasStressAlert || statusLabel === 'Stres') && <View style={styles.bellDot} />}
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Greeting */}
        <View style={styles.greetingCard}>
          <View style={styles.greetingLeft}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{user?.name?.charAt(0) ?? 'D'}</Text>
            </View>
            <View>
              <Text style={styles.greetHi}>Halo, {user?.name ?? 'Devara'}!</Text>
              <Text style={styles.greetSub}>Kondisi jiwamu seimbang hari ini</Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.calibrateTag}
            onPress={() => navigation.navigate('Calibration')}
          >
            <Ionicons name="settings-outline" size={12} color="#5B4CE6" />
            <Text style={styles.calibrateTagText}>Kalibrasi</Text>
          </TouchableOpacity>
        </View>

        {/* Device pill */}
        <View style={styles.devicePill}>
          <View style={styles.deviceLeft}>
            <Ionicons name="radio" size={14} color="#10B981" />
            <Text style={styles.deviceText}>
              Aolon Watch • {connected ? 'Terhubung' : 'Terputus'}
            </Text>
          </View>
          <View style={styles.batteryRow}>
            <Ionicons name="battery-charging" size={14} color="#10B981" />
            <Text style={styles.batteryText}>{battery}%</Text>
          </View>
        </View>

        {/* Biometrik Card */}
        <View style={styles.bioCard}>
          <View style={styles.bioCardTop}>
            <View style={styles.bioTitleRow}>
              <View style={[styles.dot, { backgroundColor: statusColor }]} />
              <Text style={styles.bioTitle}>Biometrik Waktu Nyata</Text>
            </View>
            <View style={styles.accuracyBadge}>
              <Text style={styles.accuracyText}>Akurasi Medis 98%</Text>
            </View>
          </View>

          {/* Gauge ring */}
          <View style={styles.gaugeWrapper}>
            <View style={styles.gaugeOuter}>
              <Svg width={160} height={160} viewBox="0 0 160 160">
                <Path
                  d="M 80 20 A 60 60 0 1 1 79.9 20"
                  fill="none"
                  stroke="#ECEAF8"
                  strokeWidth={12}
                  strokeLinecap="round"
                />
                <Path
                  d="M 80 20 A 60 60 0 0 1 148 100"
                  fill="none"
                  stroke={statusColor}
                  strokeWidth={12}
                  strokeLinecap="round"
                />
              </Svg>
              <View style={styles.gaugeCenterAbs}>
                <Ionicons name="leaf" size={22} color={statusColor} />
                <Text style={styles.gaugeLabel}>{statusLabel}</Text>
                <Text style={styles.gaugeSub}>{statusSubtitle}</Text>
              </View>
            </View>
          </View>

          {/* HRV Wave */}
          <View style={styles.waveRow}>
            <Svg height="24" width="100%" viewBox="0 0 300 24">
              <Path
                d="M 5 12 Q 40 2, 75 12 T 145 12 T 215 12 T 295 10"
                fill="none"
                stroke="#8B80F9"
                strokeWidth={2}
                strokeDasharray="5 4"
              />
            </Svg>
          </View>

          {/* 3 metrics */}
          <View style={styles.metricsRow}>
            <View style={styles.metricBox}>
              <View style={styles.metricIconRow}>
                <Ionicons name="analytics-outline" size={13} color="#5B4CE6" />
                <Text style={styles.metricName}>HRV SDNN</Text>
              </View>
              <Text style={styles.metricVal}>{hrv} <Text style={styles.metricUnit}>ms</Text></Text>
              <Text style={[styles.metricStatus, { color: '#10B981' }]}>Optimal</Text>
            </View>
            <View style={styles.metricBox}>
              <View style={styles.metricIconRow}>
                <Ionicons name="heart" size={13} color="#EF4444" />
                <Text style={styles.metricName}>Nadi BPM</Text>
              </View>
              <Text style={styles.metricVal}>{bpm} <Text style={styles.metricUnit}>bpm</Text></Text>
              <Text style={[styles.metricStatus, { color: '#64748B' }]}>Normal</Text>
            </View>
            <View style={styles.metricBox}>
              <View style={styles.metricIconRow}>
                <Ionicons name="location-outline" size={13} color="#5B4CE6" />
                <Text style={styles.metricName}>Skor Stres</Text>
              </View>
              <Text style={styles.metricVal}>{score}<Text style={styles.metricUnit}>/100</Text></Text>
              <Text style={[styles.metricStatus, { color: '#5B4CE6' }]}>Sangat Tenang</Text>
            </View>
          </View>
        </View>

        {/* Aksi Cepat */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Aksi & Bantuan Cepat</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Napas')}>
            <Text style={styles.seeAll}>Lihat Semua</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.actionCard}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('Intervention')}
        >
          <View style={styles.actionIconBox}>
            <Ionicons name="wind" size={22} color="#5B4CE6" />
          </View>
          <View style={{ flex: 1 }}>
            <View style={styles.actionTitleRow}>
              <Text style={styles.actionTitle}>Latihan Napas 4–7–8</Text>
              <View style={styles.durationTag}>
                <Text style={styles.durationTagText}>5 Mnt</Text>
              </View>
            </View>
            <Text style={styles.actionSub}>Turunkan ketegangan saraf parasimpatis</Text>
          </View>
          <View style={styles.playBtn}>
            <Ionicons name="play" size={16} color="#FFFFFF" />
          </View>
        </TouchableOpacity>

        {/* Simulate spike */}
        <TouchableOpacity
          style={styles.simBtn}
          onPress={async () => {
            await syncWatchNow(true);
            navigation.navigate('Intervention');
          }}
        >
          <Ionicons name="pulse-outline" size={15} color="#EF4444" />
          <Text style={styles.simBtnText}>Simulasi Deteksi Lonjakan Stres</Text>
        </TouchableOpacity>

        {/* Jurnal Suasana Hati */}
        <View style={styles.journalCard}>
          <Text style={styles.journalTitle}>Jurnal Suasana Hati</Text>
          <Text style={styles.journalSub}>Bagaimana perasaan jiwamu saat ini?</Text>
          <View style={styles.moodRow}>
            {MOOD_OPTIONS.map((m) => {
              const sel = selectedMood?.label === m.label;
              return (
                <TouchableOpacity
                  key={m.label}
                  style={[styles.moodChip, sel && styles.moodChipSel]}
                  onPress={() => setSelectedMood(m)}
                >
                  <Text style={styles.moodEmoji}>{m.emoji}</Text>
                  <Text style={[styles.moodLabel, sel && styles.moodLabelSel]}>{m.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <TextInput
            style={styles.journalInput}
            placeholder="Tulis catatan singkat (opsional)..."
            placeholderTextColor="#CBD5E1"
            value={journalNote}
            onChangeText={setJournalNote}
            multiline
          />
          <TouchableOpacity
            style={[styles.saveJournalBtn, !selectedMood && { opacity: 0.5 }]}
            onPress={handleSaveJournal}
            disabled={savingJournal || !selectedMood}
          >
            <Text style={styles.saveJournalText}>
              {savingJournal ? 'Menyimpan...' : 'Simpan Jurnal'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Quote */}
        <View style={styles.quoteCard}>
          <Text style={styles.quoteNumber}>99</Text>
          <View style={{ flex: 1, gap: 6 }}>
            <Text style={styles.quoteText}>{QUOTES[0].text}</Text>
            <Text style={styles.quoteAuthor}>{QUOTES[0].author}</Text>
          </View>
        </View>

        {/* Lingkar Sebaya */}
        <View style={styles.peerCard}>
          <Text style={styles.peerTitle}>Lingkar Sebaya Aktif</Text>
          <Text style={styles.peerSub}>
            Terhubung anonim tanpa penghakiman dengan teman sebaya yang memahami lonjakan stresmu.
          </Text>
          <View style={styles.peerBottom}>
            <View style={styles.peerAvatarsRow}>
              {['AN', 'KL', 'RT'].map((code) => (
                <View key={code} style={styles.peerAvatar}>
                  <Text style={styles.peerAvatarText}>{code}</Text>
                </View>
              ))}
              <View style={[styles.peerAvatar, { backgroundColor: '#10B981' }]}>
                <Text style={styles.peerAvatarText}>+9</Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.peerCta}
              onPress={() => navigation.navigate('Dukungan')}
            >
              <Text style={styles.peerCtaText}>Masuk Ruang Aman →</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F7F6FC' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 54,
    paddingBottom: 10,
    backgroundColor: '#F7F6FC',
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerBrand: { fontSize: 20, fontWeight: '800', color: '#1E1B4B' },
  bellBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#EDEBF8' },
  bellDot: { position: 'absolute', top: 8, right: 9, width: 9, height: 9, borderRadius: 5, backgroundColor: '#EF4444', borderWidth: 2, borderColor: '#FFFFFF' },
  scroll: { paddingHorizontal: 18, paddingBottom: 30, gap: 14 },

  greetingCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#FFFFFF', borderRadius: 20, padding: 14, borderWidth: 1, borderColor: '#EDEBF8' },
  greetingLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 46, height: 46, borderRadius: 23, backgroundColor: '#EDE9FE', alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 18, fontWeight: '700', color: '#5B4CE6' },
  greetHi: { fontSize: 17, fontWeight: '700', color: '#1E1B4B' },
  greetSub: { fontSize: 12, color: '#64748B', marginTop: 2 },
  calibrateTag: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#F3F0FF', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  calibrateTagText: { fontSize: 11, fontWeight: '600', color: '#5B4CE6' },

  devicePill: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#FFFFFF', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10, borderWidth: 1, borderColor: '#EDEBF8' },
  deviceLeft: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  deviceText: { fontSize: 13, fontWeight: '600', color: '#334155' },
  batteryRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  batteryText: { fontSize: 13, fontWeight: '700', color: '#10B981' },

  bioCard: { backgroundColor: '#FFFFFF', borderRadius: 22, padding: 16, borderWidth: 1, borderColor: '#EDEBF8', gap: 10 },
  bioCardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  bioTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  bioTitle: { fontSize: 14, fontWeight: '700', color: '#1E1B4B' },
  accuracyBadge: { backgroundColor: '#DCFCE7', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  accuracyText: { fontSize: 11, fontWeight: '700', color: '#15803D' },
  gaugeWrapper: { alignItems: 'center', marginVertical: 4 },
  gaugeOuter: { width: 160, height: 160, alignItems: 'center', justifyContent: 'center' },
  gaugeCenterAbs: { position: 'absolute', alignItems: 'center', gap: 2 },
  gaugeLabel: { fontSize: 22, fontWeight: '800', color: '#1E1B4B' },
  gaugeSub: { fontSize: 12, color: '#64748B' },
  waveRow: { marginVertical: 2 },
  metricsRow: { flexDirection: 'row', gap: 8 },
  metricBox: { flex: 1, backgroundColor: '#F8F7FD', borderRadius: 14, padding: 10, alignItems: 'center', gap: 2 },
  metricIconRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metricName: { fontSize: 10, color: '#64748B', fontWeight: '600' },
  metricVal: { fontSize: 18, fontWeight: '800', color: '#1E1B4B' },
  metricUnit: { fontSize: 11, fontWeight: '500', color: '#64748B' },
  metricStatus: { fontSize: 10, fontWeight: '600' },

  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: '#1E1B4B' },
  seeAll: { fontSize: 13, fontWeight: '600', color: '#5B4CE6' },

  actionCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 18, padding: 14, borderWidth: 1, borderColor: '#EDEBF8', gap: 12 },
  actionIconBox: { width: 46, height: 46, borderRadius: 14, backgroundColor: '#F3F0FF', alignItems: 'center', justifyContent: 'center' },
  actionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  actionTitle: { fontSize: 14, fontWeight: '700', color: '#1E1B4B' },
  durationTag: { backgroundColor: '#E0F2FE', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 7 },
  durationTagText: { fontSize: 10, fontWeight: '700', color: '#0369A1' },
  actionSub: { fontSize: 12, color: '#64748B', marginTop: 2 },
  playBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#5B4CE6', alignItems: 'center', justifyContent: 'center' },

  simBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA', borderRadius: 14, paddingVertical: 10 },
  simBtnText: { fontSize: 12, fontWeight: '600', color: '#DC2626' },

  journalCard: { backgroundColor: '#FFFFFF', borderRadius: 22, padding: 16, borderWidth: 1, borderColor: '#EDEBF8', gap: 12 },
  journalTitle: { fontSize: 17, fontWeight: '700', color: '#1E1B4B' },
  journalSub: { fontSize: 12, color: '#64748B', marginTop: -6 },
  moodRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  moodChip: { flex: 1, alignItems: 'center', backgroundColor: '#F8F7FD', borderRadius: 14, paddingVertical: 10, gap: 4, borderWidth: 1.5, borderColor: 'transparent' },
  moodChipSel: { borderColor: '#5B4CE6', backgroundColor: '#F3F0FF' },
  moodEmoji: { fontSize: 22 },
  moodLabel: { fontSize: 11, fontWeight: '600', color: '#64748B' },
  moodLabelSel: { color: '#5B4CE6' },
  journalInput: { backgroundColor: '#F8F7FD', borderRadius: 14, padding: 12, fontSize: 13, color: '#1E1B4B', minHeight: 60, textAlignVertical: 'top' },
  saveJournalBtn: { backgroundColor: '#5B4CE6', borderRadius: 14, paddingVertical: 12, alignItems: 'center' },
  saveJournalText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },

  quoteCard: { flexDirection: 'row', backgroundColor: '#F3F0FF', borderRadius: 20, padding: 16, gap: 12, alignItems: 'flex-start' },
  quoteNumber: { fontSize: 36, fontWeight: '900', color: '#C4B5FD', lineHeight: 36 },
  quoteText: { fontSize: 13, color: '#4C1D95', fontStyle: 'italic', lineHeight: 20 },
  quoteAuthor: { fontSize: 11, color: '#7C3AED', fontWeight: '600' },

  peerCard: { backgroundColor: '#FFFFFF', borderRadius: 22, padding: 16, borderWidth: 1, borderColor: '#EDEBF8', gap: 10 },
  peerTitle: { fontSize: 17, fontWeight: '700', color: '#1E1B4B' },
  peerSub: { fontSize: 12, color: '#64748B', lineHeight: 18 },
  peerBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  peerAvatarsRow: { flexDirection: 'row', gap: -4 },
  peerAvatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#5B4CE6', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#FFFFFF' },
  peerAvatarText: { fontSize: 10, fontWeight: '700', color: '#FFFFFF' },
  peerCta: { backgroundColor: '#5B4CE6', paddingHorizontal: 14, paddingVertical: 9, borderRadius: 14 },
  peerCtaText: { fontSize: 12, fontWeight: '700', color: '#FFFFFF' },
});
