import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { MOCK_ANALYTICS } from '../data/mockData';
import { useApp } from '../context/AppContext';

const RANGES = ['Harian', 'Mingguan', 'Bulanan'];

const BAR_ICONS = {
  Rileks: 'happy-outline',
  Waspada: 'refresh-outline',
  Stres: 'warning-outline',
};

export default function AnalyticsScreen({ navigation }) {
  const { hasStressAlert } = useApp();
  const [activeRange, setActiveRange] = useState('Harian');
  const bars = MOCK_ANALYTICS[activeRange.toLowerCase()] || MOCK_ANALYTICS.harian;

  function barColor(status) {
    return status === 'Stres' ? '#EF4444' : status === 'Waspada' ? '#F59E0B' : '#10B981';
  }

  return (
    <View style={styles.screen}>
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
          {hasStressAlert && <View style={styles.bellDot} />}
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Title row */}
        <View style={styles.titleRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.pageTitle}>Dashboard Analitik</Text>
            <Text style={styles.pageSub}>Pemantauan tren stres biometrik terkoneksi</Text>
          </View>
          <View style={styles.iconActions}>
            <TouchableOpacity style={styles.iconBtn}>
              <Ionicons name="calendar-outline" size={18} color="#5B4CE6" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn}>
              <Ionicons name="share-outline" size={18} color="#5B4CE6" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Range tabs */}
        <View style={styles.tabs}>
          {RANGES.map((r) => {
            const active = r === activeRange;
            return (
              <TouchableOpacity
                key={r}
                style={[styles.tab, active && styles.tabActive]}
                onPress={() => setActiveRange(r)}
              >
                <Text style={[styles.tabText, active && styles.tabTextActive]}>{r}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Chart card */}
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Fluktuasi Stres & HRV</Text>
          <Text style={styles.chartSub}>Denyut & Interval Waktu Nyata</Text>

          <View style={styles.legendRow}>
            {[{ label: 'Zona Rileks', color: '#10B981' }, { label: 'Waspada', color: '#F59E0B' }, { label: 'Puncak Stres', color: '#EF4444' }].map((l) => (
              <View key={l.label} style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: l.color }]} />
                <Text style={styles.legendText}>{l.label}</Text>
              </View>
            ))}
          </View>

          <View style={styles.barsArea}>
            {bars.map((bar, idx) => {
              const color = barColor(bar.status);
              return (
                <View key={idx} style={styles.barCol}>
                  <Text style={[styles.barValue, { color }]}>{bar.value} ms</Text>
                  <View style={styles.barTrack}>
                    <LinearGradient
                      colors={
                        bar.status === 'Stres'
                          ? ['#EF4444', '#DC2626']
                          : bar.status === 'Waspada'
                          ? ['#FBBF24', '#F59E0B']
                          : ['#34D399', '#10B981']
                      }
                      style={[styles.barFill, { height: `${bar.heightPct}%` }]}
                    >
                      <Ionicons name={BAR_ICONS[bar.status] || 'happy-outline'} size={14} color="#FFFFFF" />
                    </LinearGradient>
                  </View>
                  <Text style={styles.barLabel}>{bar.label}</Text>
                  <Text style={styles.barTime}>{bar.time}</Text>
                </View>
              );
            })}
          </View>

          <View style={styles.alertBanner}>
            <View style={styles.alertBannerIcon}>
              <Ionicons name="alert-circle" size={18} color="#EF4444" />
            </View>
            <Text style={styles.alertBannerText}>
              Lonjakan terdeteksi pukul{' '}
              <Text style={{ color: '#EF4444', fontWeight: '700' }}>17:15</Text>{' '}
              saat rapat kerja (HRV 29 ms).
            </Text>
          </View>
        </View>

        {/* Summary 4-cards */}
        <View style={styles.summaryGrid}>
          {[
            { icon: 'heart-outline', iconBg: '#EDE9FE', iconColor: '#5B4CE6', label: 'Rata-rata HRV', value: '52 ms', desc: 'Rentang normal-tinggi sehat' },
            { icon: 'leaf-outline', iconBg: '#DCFCE7', iconColor: '#10B981', label: 'Tingkat Rileks', value: '75%', desc: '18 jam dalam zona tenang' },
            { icon: 'settings-outline', iconBg: '#E0F2FE', iconColor: '#0284C7', label: 'Akurasi Deteksi KNN', value: '92%', desc: 'Tervalidasi respons tubuh' },
            { icon: 'repeat-outline', iconBg: '#FEF3C7', iconColor: '#D97706', label: 'Total Intervensi', value: '4x', desc: '3x napas, 1x peer chat' },
          ].map((s) => (
            <View key={s.label} style={styles.summaryCard}>
              <View style={[styles.summaryIcon, { backgroundColor: s.iconBg }]}>
                <Ionicons name={s.icon} size={18} color={s.iconColor} />
              </View>
              <Text style={styles.summaryLabel}>{s.label}</Text>
              <Text style={styles.summaryValue}>{s.value}</Text>
              <Text style={styles.summaryDesc}>{s.desc}</Text>
            </View>
          ))}
        </View>

        {/* AI Recommendation */}
        <View style={styles.aiCard}>
          <View style={styles.aiHeader}>
            <LinearGradient colors={['#5B4CE6', '#7C3AED']} style={styles.aiIconBox}>
              <Ionicons name="sparkles" size={18} color="#FFFFFF" />
            </LinearGradient>
            <Text style={styles.aiTitle}>Rekomendasi TenangAI</Text>
          </View>
          <Text style={styles.aiText}>
            Waktu paling rentan stres Anda adalah sore hari. Jadwalkan pengingat jeda napas pukul{' '}
            <Text style={{ color: '#5B4CE6', fontWeight: '700' }}>16:30</Text> untuk menstabilkan irama jantung sebelum jam sibuk.
          </Text>
          <View style={styles.aiActions}>
            <TouchableOpacity style={styles.aiBtn}>
              <Ionicons name="alarm-outline" size={14} color="#FFFFFF" />
              <Text style={styles.aiBtnText}>Pasang Pengingat 16:30</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.aiSkipBtn}>
              <Text style={styles.aiSkipText}>Nanti</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Quick action */}
        <TouchableOpacity
          style={styles.quickJeda}
          onPress={() => navigation.navigate('Intervention')}
        >
          <View style={styles.quickJedaLeft}>
            <View style={styles.quickJedaIcon}>
              <Ionicons name="wind" size={20} color="#5B4CE6" />
            </View>
            <View>
              <Text style={styles.quickJedaTitle}>Butuh jeda singkat sekarang?</Text>
              <Text style={styles.quickJedaSub}>Panduan ritme 4-7-8 untuk menenangkan saraf</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
        </TouchableOpacity>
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
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  pageTitle: { fontSize: 24, fontWeight: '800', color: '#1E1B4B' },
  pageSub: { fontSize: 12, color: '#64748B', marginTop: 2 },
  iconActions: { flexDirection: 'row', gap: 8 },
  iconBtn: { width: 36, height: 36, borderRadius: 12, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#EDEBF8' },
  tabs: { flexDirection: 'row', backgroundColor: '#ECEAF8', borderRadius: 16, padding: 4 },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center' },
  tabActive: { backgroundColor: '#5B4CE6' },
  tabText: { fontSize: 13, fontWeight: '600', color: '#475569' },
  tabTextActive: { color: '#FFFFFF' },
  chartCard: { backgroundColor: '#FFFFFF', borderRadius: 22, padding: 18, borderWidth: 1, borderColor: '#EDEBF8', gap: 12 },
  chartTitle: { fontSize: 18, fontWeight: '700', color: '#1E1B4B' },
  chartSub: { fontSize: 12, color: '#64748B', marginTop: -6 },
  legendRow: { flexDirection: 'row', justifyContent: 'space-between' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: 11, color: '#475569', fontWeight: '600' },
  barsArea: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'flex-end', height: 190, paddingVertical: 8 },
  barCol: { alignItems: 'center', width: 62 },
  barValue: { fontSize: 11, fontWeight: '700', marginBottom: 6 },
  barTrack: { width: 36, height: 128, justifyContent: 'flex-end', alignItems: 'center' },
  barFill: { width: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', paddingVertical: 8 },
  barLabel: { fontSize: 12, fontWeight: '700', color: '#1E1B4B', marginTop: 8 },
  barTime: { fontSize: 10, color: '#94A3B8' },
  alertBanner: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#FEF2F2', borderRadius: 14, padding: 12 },
  alertBannerIcon: { width: 32, height: 32, borderRadius: 10, backgroundColor: '#FEE2E2', alignItems: 'center', justifyContent: 'center' },
  alertBannerText: { flex: 1, fontSize: 12, color: '#334155', lineHeight: 17 },
  summaryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  summaryCard: { width: '47%', backgroundColor: '#FFFFFF', borderRadius: 20, padding: 14, borderWidth: 1, borderColor: '#EDEBF8', gap: 4 },
  summaryIcon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  summaryLabel: { fontSize: 11, color: '#64748B', fontWeight: '600' },
  summaryValue: { fontSize: 22, fontWeight: '800', color: '#1E1B4B' },
  summaryDesc: { fontSize: 11, color: '#94A3B8' },
  aiCard: { backgroundColor: '#FFFFFF', borderRadius: 22, padding: 16, borderWidth: 1, borderColor: '#EDEBF8', gap: 10 },
  aiHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  aiIconBox: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  aiTitle: { fontSize: 16, fontWeight: '700', color: '#5B4CE6' },
  aiText: { fontSize: 13, color: '#334155', lineHeight: 19 },
  aiActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  aiBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#5B4CE6', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 14 },
  aiBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  aiSkipBtn: { paddingHorizontal: 10 },
  aiSkipText: { fontSize: 13, color: '#64748B', fontWeight: '600' },
  quickJeda: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 18, padding: 14, borderWidth: 1, borderColor: '#EDEBF8', gap: 12 },
  quickJedaLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  quickJedaIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: '#F3F0FF', alignItems: 'center', justifyContent: 'center' },
  quickJedaTitle: { fontSize: 13, fontWeight: '700', color: '#1E1B4B' },
  quickJedaSub: { fontSize: 11, color: '#64748B', marginTop: 2 },
});
