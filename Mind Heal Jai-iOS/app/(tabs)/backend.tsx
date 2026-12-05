import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { useRouter } from 'expo-router';
import { COLORS } from '../../src/theme/colors';
import { getState, setState, subscribe, PRESETS } from '../../src/store/globalState';

export default function BackendScreen() {
  const router = useRouter();
  const [telemetry, setLocalTelemetry] = useState(getState());

  useEffect(() => {
    const unsubscribe = subscribe((newState) => {
      setLocalTelemetry(newState);
    });
    return unsubscribe;
  }, []);

  const handleUpdate = (key, value) => {
    setState({ [key]: value });
  };

  const applyPreset = (presetKey) => {
    if (PRESETS[presetKey]) {
      setState(PRESETS[presetKey].values);
    }
  };

  const renderSliderGroup = (label, value, min, max, step, key, unit) => (
    <View style={styles.sliderGroup}>
      <View style={styles.sliderHeader}>
        <Text style={styles.sliderLabel}>{label}</Text>
        <Text style={styles.sliderValue}>{typeof value === 'number' ? value.toFixed(step < 1 ? 2 : 0) : value}{unit}</Text>
      </View>
      <Slider
        style={styles.slider}
        minimumValue={min}
        maximumValue={max}
        step={step}
        value={value}
        onValueChange={(val) => handleUpdate(key, val)}
        minimumTrackTintColor={COLORS?.cyan || '#06b6d4'}
        maximumTrackTintColor="rgba(255,255,255,0.1)"
        thumbTintColor={COLORS?.cyan || '#06b6d4'}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <Ionicons name="hardware-chip" size={26} color={COLORS?.cyan || '#06b6d4'} />
            <Text style={styles.headerTitle}>Backend Engine & Telemetry Sliders</Text>
          </View>
          <Text style={styles.headerSubtitle}>เลือกสถานการณ์จำลองพฤติกรรม (Presets) และปรับแต่งตัวแปร Sliders ทั้ง 5 มิติ</Text>
        </View>

        {/* 1. Presets Scenarios (เลือกแบบรูปพฤติกรรม) */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>01 • Presets Scenarios (เลือกแบบรูปพฤติกรรม)</Text>
          <View style={styles.presetsList}>
            {Object.keys(PRESETS).map((key) => (
              <TouchableOpacity 
                key={key} 
                style={styles.presetCard}
                onPress={() => applyPreset(key)}
              >
                <Ionicons name="flash-outline" size={20} color={COLORS?.cyan || '#06b6d4'} />
                <View style={styles.presetTextCol}>
                  <Text style={styles.presetName}>{PRESETS[key].name}</Text>
                  <Text style={styles.presetSub}>คลิกเพื่อโหลดชุดตัวแปรจำลองเข้า Sliders</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={COLORS?.textMuted || '#64748b'} />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <Text style={styles.sectionTitle}>02 • Behavioral Sliders (ปรับแต่งตัวแปรเชิงลึก 5 มิติ)</Text>

        {/* Dimension 1: Information Overload */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={[styles.iconCircle, { backgroundColor: (COLORS?.rose || '#f43f5e') + '20' }]}>
              <Ionicons name="warning" size={20} color={COLORS?.rose || '#f43f5e'} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>ภาวะรับรู้เรื่องตึงเครียด (Information Overload)</Text>
              <Text style={styles.cardSubtitle}>ระยะเวลาและระดับความเข้มข้นของเรื่องราวตึงเครียด</Text>
            </View>
          </View>
          {renderSliderGroup('ระยะเวลาที่รับเรื่องเครียด', telemetry.doomscroll_mins, 0, 360, 5, 'doomscroll_mins', ' นาที')}
          {renderSliderGroup('สัดส่วนเรื่องสะเทือนอารมณ์', telemetry.doomscroll_neg_ratio, 0, 1, 0.05, 'doomscroll_neg_ratio', '')}
        </View>

        {/* Dimension 2: Interpersonal Conflict */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={[styles.iconCircle, { backgroundColor: (COLORS?.purple || '#a855f7') + '20' }]}>
              <Ionicons name="chatbubbles" size={20} color={COLORS?.purple || '#a855f7'} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>ความขัดแย้งและคำพูดทำร้ายจิตใจ (Interpersonal Conflict)</Text>
              <Text style={styles.cardSubtitle}>การเผชิญถ้อยคำคุกคามและการถูกมองข้าม</Text>
            </View>
          </View>
          {renderSliderGroup('ระดับความรุนแรงของคำทำร้ายจิตใจ', telemetry.cyberbullying_toxicity, 0, 100, 1, 'cyberbullying_toxicity', '')}
          {renderSliderGroup('จำนวนครั้งที่เผชิญการคุกคาม', telemetry.hostile_cnt, 0, 20, 1, 'hostile_cnt', ' ครั้ง')}
        </View>

        {/* Dimension 3: Approval Seeking */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={[styles.iconCircle, { backgroundColor: (COLORS?.amber || '#f59e0b') + '20' }]}>
              <Ionicons name="thumbs-up" size={20} color={COLORS?.amber || '#f59e0b'} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>ความต้องการได้รับการยอมรับ (Approval Seeking)</Text>
              <Text style={styles.cardSubtitle}>ความพะวงต่อทัศนคติของผู้อื่นและการกลัวถูกปฏิเสธ</Text>
            </View>
          </View>
          {renderSliderGroup('ความถี่ในการกังวลผลตอบรับ', telemetry.validation_check_freq, 0, 60, 1, 'validation_check_freq', ' ครั้ง/วัน')}
          {renderSliderGroup('อัตราการถอนตัวเมื่อไม่ได้รับการยอมรับ', telemetry.del_rate, 0, 1, 0.05, 'del_rate', '')}
        </View>

        {/* Dimension 4: Insecurity & Self-Doubt */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={[styles.iconCircle, { backgroundColor: (COLORS?.cyan || '#06b6d4') + '20' }]}>
              <Ionicons name="people" size={20} color={COLORS?.cyan || '#06b6d4'} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>ความรู้สึกไม่ดีพอเมื่อเทียบกับผู้อื่น (Self-Doubt & Insecurity)</Text>
              <Text style={styles.cardSubtitle}>การเปรียบเทียบตนเองกับความสำเร็จของผู้อื่น</Text>
            </View>
          </View>
          {renderSliderGroup('เวลาที่เฝ้ามองความสำเร็จผู้อื่น', telemetry.influencer_mins, 0, 300, 5, 'influencer_mins', ' นาที')}
          {renderSliderGroup('ระดับความรู้สึกด้อยค่าในตนเอง', telemetry.upward_score, 0, 1, 0.05, 'upward_score', '')}
        </View>

        {/* Dimension 5: Rest & Sleep Balance */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={[styles.iconCircle, { backgroundColor: (COLORS?.indigo || '#6366f1') + '20' }]}>
              <Ionicons name="moon" size={20} color={COLORS?.indigo || '#6366f1'} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>นาฬิกาชีวิตและการพักผ่อน (Rest & Sleep Balance)</Text>
              <Text style={styles.cardSubtitle}>ภาวะพักผ่อนไม่เพียงพอและสมองไม่ผ่อนคลายก่อนนอน</Text>
            </View>
          </View>
          {renderSliderGroup('เวลาก่อนนอนที่สมองไม่ผ่อนคลาย', telemetry.night_screen_mins, 0, 240, 5, 'night_screen_mins', ' นาที')}
          {renderSliderGroup('เวลาที่ใช้ในการพยายามนอนหลับ', telemetry.sleep_latency_mins, 0, 180, 5, 'sleep_latency_mins', ' นาที')}
        </View>

        {/* Navigation Action Button */}
        <TouchableOpacity 
          style={styles.primaryButton}
          onPress={() => router.push('/')}
        >
          <Text style={styles.primaryButtonText}>ดูสรุปผลใน Summary →</Text>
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
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS?.textPrimary || '#f8fafc',
  },
  headerSubtitle: {
    fontSize: 12,
    color: COLORS?.textSecondary || '#94a3b8',
    marginTop: 4,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS?.textMuted || '#64748b',
    marginBottom: 12,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  presetsList: {
    gap: 10,
  },
  presetCard: {
    backgroundColor: COLORS?.bgElevated || '#151a26',
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: COLORS?.borderSubtle || 'rgba(255,255,255,0.08)',
  },
  presetTextCol: {
    flex: 1,
  },
  presetName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS?.textPrimary || '#f8fafc',
  },
  presetSub: {
    fontSize: 11,
    color: COLORS?.textMuted || '#64748b',
    marginTop: 1,
  },
  card: {
    backgroundColor: COLORS?.bgElevated || '#151a26',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS?.borderSubtle || 'rgba(255,255,255,0.08)',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS?.textPrimary || '#f8fafc',
  },
  cardSubtitle: {
    fontSize: 11,
    color: COLORS?.textMuted || '#64748b',
    marginTop: 1,
  },
  sliderGroup: {
    marginBottom: 12,
  },
  sliderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  sliderLabel: {
    fontSize: 12,
    color: COLORS?.textSecondary || '#94a3b8',
  },
  sliderValue: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS?.cyan || '#06b6d4',
  },
  slider: {
    width: '100%',
    height: 30,
  },
  primaryButton: {
    backgroundColor: COLORS?.cyan || '#06b6d4',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 10,
  },
  primaryButtonText: {
    color: '#07090e',
    fontSize: 15,
    fontWeight: '800',
  },
});
