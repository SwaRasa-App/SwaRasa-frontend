import React, { useState } from 'react';
import { Alert, Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';

const ACTIVE_CIRCLES = [
  { code: 'AN', label: '#JiwaTenteram', sub: 'Siap Mendengarkan', time: 'Baru Saja' },
  { code: 'LT', label: '#LenteraTeduh', sub: 'Butuh Teman Dengar', time: '2 mnt lalu' },
];

export default function PeerSupportScreen({ navigation }) {
  const { peerMatch, hasStressAlert, findNewPeerMatch } = useApp();
  const [matching, setMatching] = useState(false);

  async function handleStartChat() {
    setMatching(true);
    try {
      const res = await findNewPeerMatch([]);
      navigation.navigate('PeerChat', {
        sessionId: res.session?.id || `demo-${peerMatch.id}`,
        peer: res.match || peerMatch,
      });
    } finally {
      setMatching(false);
    }
  }

  async function handleFindAnother() {
    setMatching(true);
    try {
      await findNewPeerMatch([peerMatch.id]);
    } finally {
      setMatching(false);
    }
  }

  function handleSOS() {
    Alert.alert(
      'Hubungi Hotline SOS',
      'Anda akan diarahkan ke layanan konseling darurat 24/7.',
      [
        { text: 'Batal', style: 'cancel' },
        { text: 'Hubungi Sekarang', style: 'destructive', onPress: () => Linking.openURL('tel:119ext8') },
      ]
    );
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
          {hasStressAlert && <View style={styles.bellDotRed} />}
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.pageTitle}>Dukungan Sebaya Anonim</Text>
        <Text style={styles.pageSub}>
          Terhubung dengan teman cerita yang memiliki kondisi psikologis serupa secara aman, rahasia, dan tanpa stigma.
        </Text>

        {/* KNN loading pill */}
        <View style={styles.knnPill}>
          <View style={styles.knnDot} />
          <Text style={styles.knnText}>
            <Text style={{ fontWeight: '700', color: '#1E1B4B' }}>Algoritma KNN</Text>
            {' '}sedang mencocokkan tingkat stres & preferensi topik...
          </Text>
        </View>

        {/* Match card */}
        <View style={styles.matchCard}>
          <View style={styles.matchTopRow}>
            <View style={styles.matchBadge}>
              <Text style={styles.matchBadgeText}>PASANGAN COCOK</Text>
            </View>
            <Text style={styles.simScore}>Skor Kesamaan {peerMatch.similarityScore}%</Text>
          </View>

          <View style={styles.peerRow}>
            <View style={styles.peerAvatarWrap}>
              <View style={styles.peerAvatar}>
                <Text style={styles.peerAvatarText}>{peerMatch.alias?.charAt(0) ?? 'H'}</Text>
              </View>
              <View style={styles.verifiedBadge}>
                <Ionicons name="checkmark" size={10} color="#FFFFFF" />
              </View>
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.nameRow}>
                <Text style={styles.peerName}>{peerMatch.alias}</Text>
                <View style={styles.onlineDot} />
              </View>
              <Text style={styles.peerBreath}>
                Ritme Napas Tenang ({peerMatch.breathRateRpm} rpm)
              </Text>
            </View>
          </View>

          <View style={styles.topicBox}>
            <Ionicons name="options-outline" size={18} color="#5B4CE6" />
            <View>
              <Text style={styles.topicTitle}>
                Tingkat Stres Serupa ({peerMatch.stressLevel})
              </Text>
              <Text style={styles.topicSub}>Topik: {peerMatch.topic}</Text>
            </View>
          </View>

          <Text style={styles.interestLabel}>KESAMAAN MINAT</Text>
          <View style={styles.interestRow}>
            {(peerMatch.sharedInterests || []).map((tag) => (
              <View key={tag} style={styles.interestChip}>
                <Text style={styles.interestText}>{tag}</Text>
              </View>
            ))}
          </View>

          <TouchableOpacity
            style={styles.chatBtn}
            onPress={handleStartChat}
            disabled={matching}
          >
            <Ionicons name="chatbubble-ellipses" size={18} color="#FFFFFF" />
            <Text style={styles.chatBtnText}>
              {matching ? 'Menghubungkan...' : 'Mulai Chat Anonim'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.otherBtn}
            onPress={handleFindAnother}
            disabled={matching}
          >
            <Ionicons name="shuffle-outline" size={18} color="#1E1B4B" />
            <Text style={styles.otherBtnText}>Cari Pasangan Lain</Text>
          </TouchableOpacity>
        </View>

        {/* Ruang Aman disclaimer */}
        <View style={styles.safeCard}>
          <Ionicons name="shield-outline" size={16} color="#5B4CE6" />
          <Text style={styles.safeText}>
            <Text style={{ fontWeight: '700' }}>Ruang Aman:</Text> Harap saling menghargai dan menjaga kerahasiaan identitas teman bicara.
          </Text>
        </View>

        {/* Lingkar Sebaya Aktif */}
        <View style={styles.circlesHeader}>
          <Text style={styles.sectionTitle}>Lingkar Sebaya Aktif</Text>
          <Text style={styles.seeAll}>Lihat Semua (12)</Text>
        </View>

        <View style={styles.circlesRow}>
          {ACTIVE_CIRCLES.map((c) => (
            <View key={c.code} style={styles.circleCard}>
              <View style={styles.circleIndicatorRow}>
                <View style={styles.onlineDot} />
                <Text style={styles.circleTime}>{c.time}</Text>
              </View>
              <Text style={styles.circleLabel}>{c.label}</Text>
              <Text style={styles.circleSub}>{c.sub}</Text>
              <TouchableOpacity style={styles.circleBtn}>
                <Text style={styles.circleBtnText}>Ajak Bicara</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* SOS Card */}
        <View style={styles.sosCard}>
          <View style={styles.sosIconBox}>
            <Ionicons name="medical" size={22} color="#EF4444" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.sosTitle}>Butuh Bantuan Krisis Mental / Darurat Segera?</Text>
            <Text style={styles.sosSub}>
              Layanan konseling 24/7 dan hotline pencegahan krisis tersedia tanpa biaya.
            </Text>
          </View>
        </View>
        <TouchableOpacity style={styles.sosBtn} onPress={handleSOS}>
          <Ionicons name="call" size={18} color="#FFFFFF" />
          <Text style={styles.sosBtnText}>Hubungi Hotline SOS</Text>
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
  bellDotRed: { position: 'absolute', top: 8, right: 9, width: 9, height: 9, borderRadius: 5, backgroundColor: '#EF4444', borderWidth: 2, borderColor: '#FFFFFF' },
  scroll: { paddingHorizontal: 18, paddingBottom: 30, gap: 14 },
  pageTitle: { fontSize: 24, fontWeight: '800', color: '#1E1B4B' },
  pageSub: { fontSize: 13, color: '#64748B', lineHeight: 20, marginTop: -6 },
  knnPill: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#FFFFFF', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: '#EDEBF8' },
  knnDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#38BDF8', borderWidth: 3, borderColor: '#E0F2FE' },
  knnText: { flex: 1, fontSize: 13, color: '#475569', lineHeight: 18 },
  matchCard: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 18, borderWidth: 1, borderColor: '#EDEBF8', gap: 14 },
  matchTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  matchBadge: { backgroundColor: '#F3F0FF', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  matchBadgeText: { fontSize: 10, fontWeight: '700', color: '#5B4CE6' },
  simScore: { fontSize: 12, fontWeight: '600', color: '#64748B' },
  peerRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  peerAvatarWrap: { position: 'relative' },
  peerAvatar: { width: 60, height: 60, borderRadius: 20, backgroundColor: '#EDE9FE', alignItems: 'center', justifyContent: 'center' },
  peerAvatarText: { fontSize: 24, fontWeight: '800', color: '#5B4CE6' },
  verifiedBadge: { position: 'absolute', bottom: -3, right: -3, width: 20, height: 20, borderRadius: 10, backgroundColor: '#10B981', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#FFFFFF' },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  peerName: { fontSize: 20, fontWeight: '700', color: '#1E1B4B' },
  onlineDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#10B981' },
  peerBreath: { fontSize: 13, color: '#64748B', marginTop: 2 },
  topicBox: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#F3F0FF', borderRadius: 16, padding: 12 },
  topicTitle: { fontSize: 13, fontWeight: '700', color: '#5B4CE6' },
  topicSub: { fontSize: 12, color: '#475569', marginTop: 2 },
  interestLabel: { fontSize: 11, fontWeight: '700', color: '#94A3B8', letterSpacing: 0.6 },
  interestRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: -4 },
  interestChip: { backgroundColor: '#F1F5F9', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  interestText: { fontSize: 12, fontWeight: '600', color: '#334155' },
  chatBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#5B4CE6', borderRadius: 18, paddingVertical: 14 },
  chatBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  otherBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#F8F7FD', borderRadius: 18, paddingVertical: 13, borderWidth: 1, borderColor: '#E2E8F0' },
  otherBtnText: { color: '#1E1B4B', fontSize: 14, fontWeight: '600' },
  safeCard: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, backgroundColor: '#F3F0FF', borderRadius: 16, padding: 12, borderWidth: 1, borderColor: '#DDD6FE' },
  safeText: { flex: 1, fontSize: 12, color: '#475569', lineHeight: 18 },
  circlesHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: '#1E1B4B' },
  seeAll: { fontSize: 13, fontWeight: '600', color: '#5B4CE6' },
  circlesRow: { flexDirection: 'row', gap: 10 },
  circleCard: { flex: 1, backgroundColor: '#FFFFFF', borderRadius: 18, padding: 14, borderWidth: 1, borderColor: '#EDEBF8', gap: 4 },
  circleIndicatorRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  circleTime: { fontSize: 10, color: '#94A3B8', fontWeight: '500' },
  circleLabel: { fontSize: 14, fontWeight: '700', color: '#1E1B4B' },
  circleSub: { fontSize: 12, color: '#64748B' },
  circleBtn: { backgroundColor: '#F3F0FF', borderRadius: 10, paddingVertical: 7, alignItems: 'center', marginTop: 4 },
  circleBtnText: { fontSize: 12, fontWeight: '700', color: '#5B4CE6' },
  sosCard: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, backgroundColor: '#FEF2F2', borderRadius: 20, padding: 16, borderWidth: 1, borderColor: '#FECACA' },
  sosIconBox: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#FEE2E2', alignItems: 'center', justifyContent: 'center' },
  sosTitle: { fontSize: 15, fontWeight: '700', color: '#B91C1C', lineHeight: 20 },
  sosSub: { fontSize: 12, color: '#7F1D1D', lineHeight: 17, marginTop: 4 },
  sosBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#DC2626', borderRadius: 18, paddingVertical: 14 },
  sosBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
});
