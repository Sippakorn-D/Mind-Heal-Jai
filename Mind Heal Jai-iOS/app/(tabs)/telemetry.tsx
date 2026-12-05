import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, SafeAreaView, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { COLORS } from '../../src/theme/colors';
import { getState, setState, subscribe } from '../../src/store/globalState';

const CHECK_IN_CARDS = [
  { id: 'great', emoji: '🌿', label: 'สดชื่น', sub: 'Great', mod: '-0.20' },
  { id: 'neutral', emoji: '⚖️', label: 'ทรงตัว', sub: 'Neutral', mod: '0.00' },
  { id: 'tired', emoji: '🥱', label: 'อ่อนล้า', sub: 'Tired', mod: '+0.20' },
  { id: 'overwhelmed', emoji: '🌪️', label: 'ตึงเครียด', sub: 'Overwhelmed', mod: '+0.45' },
];

export default function TelemetryScreen() {
  const router = useRouter();
  const [telemetry, setLocalTelemetry] = useState(getState());

  useEffect(() => {
    const unsubscribe = subscribe((newState) => {
      setLocalTelemetry(newState);
    });
    return unsubscribe;
  }, []);

  const handleCheckIn = (sentimentId) => {
    setState({ checkin_sentiment: sentimentId });
  };

  const sentiment = telemetry.checkin_sentiment || 'neutral';

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <Image
              source={require('../../assets/images/logo.png')}
              style={styles.headerLogo}
              resizeMode="contain"
            />
            <Text style={styles.headerTitle}>Telemetry Simulator</Text>
          </View>
          <Text style={styles.headerSubtitle}>ประเมินสภาวะอารมณ์และความรู้สึกรายวัน (1-Tap Check-in)</Text>
        </View>

        {/* 1-Tap Daily Check-in Grid */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>01 • 1-Tap Daily Check-in (ประเมินความรู้สึกรายวัน)</Text>
          <View style={styles.checkInGrid}>
            {CHECK_IN_CARDS.map((card) => {
              const isActive = sentiment === card.id;
              return (
                <TouchableOpacity
                  key={card.id}
                  style={[
                    styles.checkInCard,
                    isActive && styles.checkInCardActive
                  ]}
                  onPress={() => handleCheckIn(card.id)}
                >
                  <Text style={styles.emojiText}>{card.emoji}</Text>
                  <Text style={styles.checkInLabel}>{card.label}</Text>
                  <Text style={styles.checkInSub}>{card.sub}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Sync Notice Card */}
        <View style={styles.syncNoticeCard}>
          <Ionicons name="sync-circle" size={24} color={COLORS?.emerald || '#10b981'} />
          <View style={{ flex: 1 }}>
            <Text style={styles.syncNoticeTitle}>Real-time Synced with Backend</Text>
            <Text style={styles.syncNoticeText}>
              เมื่อคุณเลือก 1-Tap Check-in ค่าการประเมินอารมณ์จะส่งตรงไปคำนวณร่วมกับตัวแปรพฤติกรรมในหน้า Backend โดยอัตโนมัติ
            </Text>
          </View>
        </View>

        {/* Action Buttons */}
        <TouchableOpacity 
          style={styles.backendButton}
          onPress={() => router.push('/backend')}
        >
          <Ionicons name="hardware-chip-outline" size={20} color="#fff" />
          <Text style={styles.backendButtonText}>เปิดหน้า Backend (Sliders & Presets) →</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.insightsButton}
          onPress={() => router.push('/')}
        >
          <Ionicons name="pulse-outline" size={20} color={COLORS?.cyan || '#06b6d4'} />
          <Text style={styles.insightsButtonText}>ดูสรุปผลใน Summary →</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS?.bgBase || '#07090e',
  },
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 110,
  },
  header: {
    marginBottom: 20,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerLogo: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: '#ffffff',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS?.textPrimary || '#f8fafc',
  },
  headerSubtitle: {
    fontSize: 13,
    color: COLORS?.textSecondary || '#94a3b8',
    marginTop: 2,
  },
  section: {
    marginBottom: 22,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS?.textMuted || '#64748b',
    marginBottom: 12,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  checkInGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  checkInCard: {
    width: '48%',
    backgroundColor: COLORS?.bgElevated || '#151a26',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS?.borderSubtle || 'rgba(255,255,255,0.08)',
  },
  checkInCardActive: {
    borderColor: COLORS?.cyan || '#06b6d4',
    backgroundColor: 'rgba(0, 242, 254, 0.08)',
  },
  emojiText: {
    fontSize: 32,
    marginBottom: 8,
  },
  checkInLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS?.textPrimary || '#f8fafc',
  },
  checkInSub: {
    fontSize: 12,
    color: COLORS?.textMuted || '#64748b',
    marginTop: 2,
  },
  syncNoticeCard: {
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
    borderColor: 'rgba(16, 185, 129, 0.2)',
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  syncNoticeTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS?.emerald || '#10b981',
  },
  syncNoticeText: {
    fontSize: 11,
    color: COLORS?.textSecondary || '#94a3b8',
    lineHeight: 16,
    marginTop: 2,
  },
  backendButton: {
    backgroundColor: COLORS?.indigo || '#6366f1',
    borderRadius: 14,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 10,
  },
  backendButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '800',
  },
  insightsButton: {
    backgroundColor: 'rgba(0, 242, 254, 0.1)',
    borderColor: 'rgba(0, 242, 254, 0.3)',
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  insightsButtonText: {
    color: COLORS?.cyan || '#06b6d4',
    fontSize: 15,
    fontWeight: '800',
  },
});
