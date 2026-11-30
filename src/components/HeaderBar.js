import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function HeaderBar({ hasAlert = false, onBellPress, onLogoPress }) {
  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.brandRow} onPress={onLogoPress} activeOpacity={0.75}>
        <View style={styles.watchBadge}>
          <Ionicons name="watch-outline" size={20} color="#5B4CE6" />
        </View>
        <Text style={styles.brandText}>SwaRasa</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.bellBtn} onPress={onBellPress} activeOpacity={0.75}>
        <Ionicons name="notifications-outline" size={22} color="#1E1B4B" />
        {hasAlert ? <View style={styles.alertDot} /> : null}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 12,
    backgroundColor: '#F7F6FC',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  watchBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#EDE9FE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandText: {
    fontSize: 19,
    fontWeight: '700',
    color: '#1E1B4B',
    letterSpacing: -0.3,
  },
  bellBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#EDEBF8',
  },
  alertDot: {
    position: 'absolute',
    top: 8,
    right: 9,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#EF4444',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
});
