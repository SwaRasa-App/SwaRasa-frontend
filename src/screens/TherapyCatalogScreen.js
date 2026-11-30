import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../context/AppContext';

const FILTERS = ['Semua', 'Pernapasan', 'Audio Alam'];

const BREATH_LIST = [
  { id: 'int-478', icon: 'moon-outline', iconBg: '#E0F2FE', iconColor: '#0284C7', title: 'Pernapasan 4–7–8', sub: 'Inhale 4d, tahan 7d, exhale 8d', duration: '5 Menit', phases: [{label:'Tarik',seconds:4},{label:'Tahan',seconds:7},{label:'Hembuskan',seconds:8}] },
  { id: 'int-box', icon: 'scan-outline', iconBg: '#EDE9FE', iconColor: '#5B4CE6', title: 'Box Breathing (4–4–4–4)', sub: 'Ritme kotak stabil penenang mental', duration: '4 Menit', phases: [{label:'Tarik',seconds:4},{label:'Tahan',seconds:4},{label:'Hembuskan',seconds:4},{label:'Tahan',seconds:4}] },
  { id: 'int-prana', icon: 'leaf-outline', iconBg: '#DCFCE7', iconColor: '#10B981', title: 'Pranayama Relaksasi', sub: 'Pernafasan Diafragma berirama lembut', duration: '7 Menit', phases: [{label:'Tarik',seconds:5},{label:'Tahan',seconds:3},{label:'Hembuskan',seconds:6}] },
];

const AUDIO_LIST = [
  { id: 'aud-rain', icon: 'rainy-outline', iconBg: '#E0F2FE', iconColor: '#0284C7', title: 'Hujan Hutan Tropis 432Hz', sub: 'Penstabilan gelombang Alfa otak', duration: '15 Menit' },
  { id: 'aud-ocean', icon: 'water-outline', iconBg: '#E8FFFE', iconColor: '#0D9488', title: 'Ombak Laut Menenangkan', sub: 'Ritme delta untuk desensitisasi cemas', duration: '20 Menit' },
  { id: 'aud-mount', icon: 'partly-sunny-outline', iconBg: '#F0FDF4', iconColor: '#15803D', title: 'Suara Malam Pegunungan', sub: 'Derau putih alami penenang pikiran bising', duration: '30 Menit' },
];

const BODY_SYMPTOMS = ['Jantung Berdebar', 'Napas Pendek', 'Otot Bahu Kaku', 'Pusing Ringan'];

export default function TherapyCatalogScreen({ navigation }) {
  const { interventions, hasStressAlert, addJournalEntry } = useApp();
  const [filter, setFilter] = useState('Semua');
  const [selectedSymptoms, setSelectedSymptoms] = useState(['Napas Pendek']);
  const [journalNote, setJournalNote] = useState('');

  function toggleSymptom(s) {
    setSelectedSymptoms((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
    );
  }

  async function handleSaveJournal() {
    await addJournalEntry({ moodLabel: 'Fisik', moodScore: 2, note: `Gejala: ${selectedSymptoms.join(', ')}. ${journalNote}` });
    Alert.alert('✓ Tersimpan', 'Jurnal emosi & gejala disimpan untuk kalibrasi algoritma.');
  }

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Ionicons name="leaf" size={20} color="#5B4CE6" />
          <Text style={styles.headerBrand}>SwaRasa</Text>
        </View>
        <TouchableOpacity style={styles.bellBtn} onPress={() => navigation.navigate('Intervention')}>
          <Ionicons name="notifications-outline" size={22} color="#1E1B4B" />
          {hasStressAlert && <View style={styles.bellDot} />}
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.pageTitle}>Katalog Terapi Stres</Text>
        <Text style={styles.pageSub}>Penanganan berbasis deteksi sensor jam pintar Anda</Text>

        {/* Filter chips */}
        <View style={styles.filterRow}>
          {FILTERS.map((f) => {
            const active = f === filter;
            const icon = f === 'Pernapasan' ? 'wind' : f === 'Audio Alam' ? 'volume-high-outline' : null;
            return (
              <TouchableOpacity
                key={f}
                style={[styles.filterChip, active && styles.filterChipActive]}
                onPress={() => setFilter(f)}
              >
                {icon && <Ionicons name={icon} size={13} color={active ? '#FFFFFF' : '#475569'} />}
                <Text style={[styles.filterText, active && styles.filterTextActive]}>{f}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Featured Hero */}
        {(filter === 'Semua' || filter === 'Pernapasan') && (
          <LinearGradient colors={['#5B4CE6', '#4834D4']} style={styles.heroCard}>
            <View style={styles.heroBadgeRow}>
              <View style={styles.heroBadge}>
                <Ionicons name="heart" size={11} color="#E0E7FF" />
                <Text style={styles.heroBadgeText}>HRV Rendah • 92 BPM</Text>
              </View>
            </View>
            <Text style={styles.heroEyebrow}>INTERVENSI AKUT TERPILIH</Text>
            <Text style={styles.heroTitle}>Latihan Box Breathing</Text>
            <Text style={styles.heroDesc}>
              Stres akut terindikasi tinggi. Redakan sistem saraf simpatik dengan siklus napas 4 fase seimbang.
            </Text>
            <View style={styles.heroFooter}>
              <View style={styles.heroMetas}>
                <View style={styles.heroMetaItem}>
                  <Ionicons name="time-outline" size={12} color="#E0E7FF" />
                  <Text style={styles.heroMeta}>3 Menit</Text>
                </View>
                <View style={styles.heroMetaItem}>
                  <Ionicons name="checkmark-circle-outline" size={12} color="#E0E7FF" />
                  <Text style={styles.heroMeta}>Presisi 94.2%</Text>
                </View>
              </View>
              <TouchableOpacity
                style={styles.heroBtn}
                onPress={() =>
                  navigation.navigate('Intervention', {
                    therapy: { id: 'int-box-breathing', title: 'Latihan Box Breathing', duration_minutes: 3, phases: [{label:'Tarik',seconds:4},{label:'Tahan',seconds:4},{label:'Hembuskan',seconds:4},{label:'Tahan',seconds:4}] },
                  })
                }
              >
                <Text style={styles.heroBtnText}>Mulai Sekarang ▶</Text>
              </TouchableOpacity>
            </View>
          </LinearGradient>
        )}

        {/* Breathing list */}
        {(filter === 'Semua' || filter === 'Pernapasan') && (
          <>
            <Text style={styles.sectionTitle}>Latihan Pernapasan Terpandu</Text>
            {BREATH_LIST.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.listItem}
                activeOpacity={0.85}
                onPress={() => navigation.navigate('Intervention', { therapy: item })}
              >
                <View style={[styles.listIcon, { backgroundColor: item.iconBg }]}>
                  <Ionicons name={item.icon} size={20} color={item.iconColor} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.listTitle}>{item.title}</Text>
                  <Text style={styles.listSub}>{item.sub}</Text>
                  <View style={styles.listDurationRow}>
                    <Ionicons name="time-outline" size={12} color="#94A3B8" />
                    <Text style={styles.listDuration}>{item.duration}</Text>
                  </View>
                </View>
                <View style={styles.playBtn}>
                  <Ionicons name="play" size={14} color="#FFFFFF" />
                </View>
              </TouchableOpacity>
            ))}
          </>
        )}

        {/* Audio list */}
        {(filter === 'Semua' || filter === 'Audio Alam') && (
          <>
            <Text style={styles.sectionTitle}>Audio Alam & Binaural Beats</Text>
            {AUDIO_LIST.map((item) => (
              <View key={item.id} style={styles.audioCard}>
                <View style={styles.audioTop}>
                  <View style={[styles.listIcon, { backgroundColor: item.iconBg }]}>
                    <Ionicons name={item.icon} size={20} color={item.iconColor} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.listTitle}>{item.title}</Text>
                    <Text style={styles.listSub}>{item.sub}</Text>
                  </View>
                  <View style={styles.durationTag}>
                    <Text style={styles.durationTagText}>{item.duration}</Text>
                  </View>
                </View>
                <View style={styles.audioPlayer}>
                  <TouchableOpacity style={styles.audioPlayBtn}>
                    <Ionicons name="play" size={16} color="#FFFFFF" />
                  </TouchableOpacity>
                  <View style={styles.audioWave}>
                    {[14, 22, 18, 26, 20, 14, 22, 18, 24, 16].map((h, i) => (
                      <View key={i} style={[styles.audioBar, { height: h }]} />
                    ))}
                  </View>
                  <Text style={styles.audioPreviewText}>Preview 30s</Text>
                </View>
              </View>
            ))}
          </>
        )}

        {/* Jurnal Emosi Cepat */}
        {(filter === 'Semua') && (
          <View style={styles.journalCard}>
            <Text style={styles.sectionTitle}>Jurnal Emosi Cepat</Text>
            <Text style={styles.pageSub}>
              Catat perasaan & gejala fisik saat ini untuk membantu algoritma mencocokkan pola stres biometrik jam tangan Anda.
            </Text>
            <Text style={styles.journalGroupLabel}>Gejala Tubuh Terasa:</Text>
            <View style={styles.symptomsRow}>
              {BODY_SYMPTOMS.map((s) => {
                const sel = selectedSymptoms.includes(s);
                return (
                  <TouchableOpacity
                    key={s}
                    style={[styles.symptomChip, sel && styles.symptomChipSel]}
                    onPress={() => toggleSymptom(s)}
                  >
                    <Text style={[styles.symptomText, sel && styles.symptomTextSel]}>{s}</Text>
                    {sel && <Ionicons name="checkmark" size={12} color="#5B4CE6" />}
                  </TouchableOpacity>
                );
              })}
            </View>
            <Text style={styles.journalGroupLabel}>Catatan Perasaan Singkat:</Text>
            <View style={styles.journalInputBox}>
              <Text style={styles.journalPlaceholder}>
                Contoh: Merasa kewalahan menjelang tenggat presentasi...
              </Text>
            </View>
            <TouchableOpacity style={styles.saveBtn} onPress={handleSaveJournal}>
              <Ionicons name="checkmark-circle-outline" size={16} color="#FFFFFF" />
              <Text style={styles.saveBtnText}>Simpan & Sesuaikan Algoritma</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F7F6FC' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 54, paddingBottom: 10, backgroundColor: '#F7F6FC' },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerBrand: { fontSize: 20, fontWeight: '800', color: '#1E1B4B' },
  bellBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#EDEBF8' },
  bellDot: { position: 'absolute', top: 8, right: 9, width: 9, height: 9, borderRadius: 5, backgroundColor: '#EF4444', borderWidth: 2, borderColor: '#FFFFFF' },
  scroll: { paddingHorizontal: 18, paddingBottom: 30, gap: 14 },
  pageTitle: { fontSize: 24, fontWeight: '800', color: '#1E1B4B' },
  pageSub: { fontSize: 12, color: '#64748B', lineHeight: 18, marginTop: -6 },
  filterRow: { flexDirection: 'row', gap: 8 },
  filterChip: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#FFFFFF', paddingHorizontal: 14, paddingVertical: 9, borderRadius: 14, borderWidth: 1, borderColor: '#EDEBF8' },
  filterChipActive: { backgroundColor: '#5B4CE6', borderColor: '#5B4CE6' },
  filterText: { fontSize: 13, fontWeight: '600', color: '#475569' },
  filterTextActive: { color: '#FFFFFF' },
  heroCard: { borderRadius: 22, padding: 18, gap: 8 },
  heroBadgeRow: { alignItems: 'flex-start' },
  heroBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(255,255,255,0.18)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  heroBadgeText: { fontSize: 11, fontWeight: '600', color: '#FFFFFF' },
  heroEyebrow: { fontSize: 10, fontWeight: '700', color: '#C4B5FD', letterSpacing: 0.5 },
  heroTitle: { fontSize: 22, fontWeight: '800', color: '#FFFFFF' },
  heroDesc: { fontSize: 12, color: '#E0E7FF', lineHeight: 18 },
  heroFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  heroMetas: { gap: 4 },
  heroMetaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  heroMeta: { fontSize: 11, color: '#E0E7FF', fontWeight: '600' },
  heroBtn: { backgroundColor: '#FFFFFF', paddingHorizontal: 14, paddingVertical: 9, borderRadius: 14 },
  heroBtnText: { fontSize: 12, fontWeight: '700', color: '#4834D4' },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: '#1E1B4B' },
  listItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 18, padding: 14, borderWidth: 1, borderColor: '#EDEBF8', gap: 12 },
  listIcon: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  listTitle: { fontSize: 14, fontWeight: '700', color: '#1E1B4B' },
  listSub: { fontSize: 12, color: '#64748B', marginTop: 2 },
  listDurationRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  listDuration: { fontSize: 11, color: '#94A3B8', fontWeight: '500' },
  playBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#5B4CE6', alignItems: 'center', justifyContent: 'center' },
  audioCard: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 14, borderWidth: 1, borderColor: '#EDEBF8', gap: 10 },
  audioTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  durationTag: { backgroundColor: '#EDE9FE', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  durationTagText: { fontSize: 11, fontWeight: '700', color: '#5B4CE6' },
  audioPlayer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1E293B', borderRadius: 14, padding: 10, gap: 10 },
  audioPlayBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#5B4CE6', alignItems: 'center', justifyContent: 'center' },
  audioWave: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 3 },
  audioBar: { width: 3, borderRadius: 2, backgroundColor: '#7DD3FC' },
  audioPreviewText: { fontSize: 11, color: '#94A3B8', fontWeight: '500' },
  journalCard: { backgroundColor: '#FFFFFF', borderRadius: 22, padding: 16, borderWidth: 1, borderColor: '#EDEBF8', gap: 10 },
  journalGroupLabel: { fontSize: 13, fontWeight: '700', color: '#1E1B4B' },
  symptomsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  symptomChip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#F1F5F9', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 12 },
  symptomChipSel: { backgroundColor: '#EDE9FE', borderWidth: 1, borderColor: '#5B4CE6' },
  symptomText: { fontSize: 12, fontWeight: '600', color: '#475569' },
  symptomTextSel: { color: '#5B4CE6' },
  journalInputBox: { backgroundColor: '#F8F7FD', borderRadius: 14, padding: 12, minHeight: 52 },
  journalPlaceholder: { fontSize: 13, color: '#CBD5E1' },
  saveBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#5B4CE6', borderRadius: 16, paddingVertical: 13 },
  saveBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
});
