import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { getState, subscribe } from '../../src/store/globalState';
import { analyzeTelemetry, analyzeTelemetryAsync } from '../../src/engine/MindPulseML';

// Theme Colors
const COLORS = {
  bgBase: '#07090e',
  bgSurface: '#0e121b',
  bgElevated: '#151a26',
  cyan: '#00f2fe',
  emerald: '#10b981',
  purple: '#8b5cf6',
  amber: '#f59e0b',
  rose: '#f43f5e',
  indigo: '#6366f1',
  textPrimary: '#f8fafc',
  textSecondary: '#94a3b8',
  textMuted: '#64748b',
  borderSubtle: 'rgba(255,255,255,0.08)'
};

const CULPRIT_DESCRIPTIONS = {
  doomscroll: 'ภาวะความเครียดที่สะสมต่อเนื่องจากการรับรู้ข้อมูลหรือเรื่องกดดัน จนส่งผลกระทบต่อสภาวะอารมณ์และจิตใจ',
  cyberbullying: 'การเผชิญกับคำพูด การกระทำ หรือข้อความเชิงลบที่ทำร้ายจิตใจ บั่นทอนความรู้สึกปลอดภัยและสุขภาวะทางอารมณ์',
  validation: 'ความรู้สึกถูกตัดขาด ถูกทอดทิ้ง หรือไม่ได้รับการยอมรับจากคนรอบข้าง ทำให้รู้สึกโดดเดี่ยวและเคว้งคว้าง',
  social_comp: 'ความรู้สึกว่าตนเองไม่มีคุณค่า ไม่ดีพอ หรือมองข้ามข้อดีและความสำเร็จของตนเอง จนบั่นทอนความมั่นใจ',
  sleep: 'การนอนหลับไม่สนิท พักผ่อนไม่เพียงพอ หรือเข้านอนดึกเป็นประจำ ส่งผลให้ร่างกายและสมองอ่อนล้าสะสม'
};

const CULPRIT_COLORS = {
  doomscroll: COLORS.rose,
  cyberbullying: COLORS.purple,
  validation: COLORS.amber,
  social_comp: COLORS.cyan,
  sleep: COLORS.indigo,
};

export default function InsightsScreen() {
  const router = useRouter();
  const [analysis, setAnalysis] = useState(null);

  const updateInsights = async (state) => {
    // Fast local inference
    setAnalysis(analyzeTelemetry(state));

    // Live AI inference from Python server
    const liveResult = await analyzeTelemetryAsync(state);
    if (liveResult) {
      setAnalysis(liveResult);
    }
  };

  useEffect(() => {
    updateInsights(getState());
    const unsubscribe = subscribe((state) => {
      updateInsights(state);
    });
    return () => unsubscribe();
  }, []);

  const indices = analysis?.indices || {
    index_doomscroll: 0.3,
    index_cyberbullying: 0.1,
    index_validation: 0.2,
    index_social_comp: 0.25,
    index_sleep: 0.15,
  };

  // 5 Equalizer Metric Bars derived from AI biomarker indices (0 - 100%)
  const metrics = [
    { key: 'doomscroll', name: 'ความเครียดสะสม', emoji: '🌪️', value: Math.min(100, Math.round((indices.index_doomscroll / 1.2) * 100)), color: COLORS.rose },
    { key: 'cyberbullying', name: 'การถูกทำร้ายจิตใจ', emoji: '💔', value: Math.min(100, Math.round((indices.index_cyberbullying / 1.2) * 100)), color: COLORS.purple },
    { key: 'validation', name: 'การถูกให้โดดเดียว', emoji: '🤝', value: Math.min(100, Math.round((indices.index_validation / 1.2) * 100)), color: COLORS.amber },
    { key: 'social_comp', name: 'การด้อยคุณค่าตัวเอง', emoji: '⚖️', value: Math.min(100, Math.round((indices.index_social_comp / 1.2) * 100)), color: COLORS.cyan },
    { key: 'sleep', name: 'พักผ่อนไม่เพียงพอ', emoji: '🌙', value: Math.min(100, Math.round((indices.index_sleep / 1.2) * 100)), color: COLORS.indigo },
  ];

  // Dynamic Root Cause from AI analysis
  const primaryCulprit = analysis?.root_cause?.primary || {
    key: 'social_comp',
    desc_th: 'การด้อยคุณค่าของตัวเอง',
    percentage: 45.0,
  };

  const breakdownList = analysis?.root_cause?.breakdown || [
    { key: 'social_comp', desc_th: 'การด้อยคุณค่าของตัวเอง', percentage: 45.0 },
    { key: 'doomscroll', desc_th: 'ความเครียดสะสม', percentage: 25.0 },
    { key: 'validation', desc_th: 'การถูกให้โดดเดียว', percentage: 15.0 },
    { key: 'sleep', desc_th: 'การพักผ่อนและนอนไม่เพียงพอ', percentage: 10.0 },
    { key: 'cyberbullying', desc_th: 'การถูกทำร้ายจิตใจ', percentage: 5.0 },
  ];

  const primaryColor = CULPRIT_COLORS[primaryCulprit.key] || COLORS.rose;
  const primaryNarrative = CULPRIT_DESCRIPTIONS[primaryCulprit.key] || 'พฤติกรรมนี้ส่งผลกระทบหลักต่อสมดุลทางอารมณ์ของคุณในขณะนี้';

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        
        {/* Header */}
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.headerTitle}>📊 สภาวะจิตใจเชิงลึก</Text>
            <Text style={styles.headerSubtitle}>การวิเคราะห์ Biomarkers โดยระบบ AI</Text>
          </View>
        </View>
        
        {/* 5 Vertical Metric Bars (Equalizer) */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionSubtitle}>5 DIGITAL BIOMARKER DIMENSIONS</Text>
        </View>
        <View style={styles.metricsContainer}>
          {metrics.map((m, idx) => (
            <View key={idx} style={styles.barCol}>
              <Text style={[styles.barValueText, { color: m.color }]}>{m.value}%</Text>
              <View style={styles.barTrack}>
                <View 
                  style={[
                    styles.barFill, 
                    { height: `${Math.max(5, m.value)}%`, backgroundColor: m.color }
                  ]} 
                />
              </View>
              <Text style={styles.barEmoji}>{m.emoji}</Text>
              <Text style={styles.barName} numberOfLines={1}>{m.name}</Text>
            </View>
          ))}
        </View>

        {/* Root-Cause Diagnostic Spotlight */}
        <View style={styles.diagnosticSection}>
          <View style={[styles.primaryCulpritCard, { borderColor: primaryColor + '40', backgroundColor: primaryColor + '10' }]}>
            <View style={styles.badgeRow}>
              <View style={[styles.badge, { backgroundColor: primaryColor }]}>
                <Text style={styles.badgeText}>#1 Primary Culprit</Text>
              </View>
              <Text style={[styles.culpritPct, { color: primaryColor }]}>
                {typeof primaryCulprit.percentage === 'number' ? primaryCulprit.percentage.toFixed(1) : primaryCulprit.percentage}% Impact
              </Text>
            </View>
            <Text style={styles.culpritName}>{primaryCulprit.desc_th}</Text>
            <Text style={styles.culpritDesc}>{primaryNarrative}</Text>
          </View>

          {/* Attribution Breakdown */}
          <Text style={styles.breakdownTitle}>สัดส่วนสาเหตุการส่งผลกระทบ (Attribution Breakdown)</Text>
          <View style={styles.attributionList}>
            {breakdownList.map((item, idx) => {
              const itemColor = CULPRIT_COLORS[item.key] || COLORS.cyan;
              const pct = typeof item.percentage === 'number' ? item.percentage.toFixed(1) : item.percentage;
              return (
                <View key={idx} style={styles.attributionItem}>
                  <View style={styles.attrRow}>
                    <Text style={styles.attrName}>{item.desc_th}</Text>
                    <Text style={[styles.attrPct, { color: itemColor }]}>{pct}%</Text>
                  </View>
                  <View style={styles.attrTrack}>
                    <View style={[styles.attrFill, { width: `${Math.max(2, parseFloat(pct))}%`, backgroundColor: itemColor }]} />
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* Action Button: Go to Self-Care Screen */}
        <TouchableOpacity 
          style={styles.careButton}
          onPress={() => router.push('/care')}
        >
          <Ionicons name="leaf-outline" size={20} color="#07090e" />
          <Text style={styles.careButtonText}>ดูแนวทางดูแลตนเอง (Self-Care) →</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bgBase,
  },
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 110,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  headerSubtitle: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  aiChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 5,
  },
  aiChipLive: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  aiDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.textMuted,
  },
  aiDotLive: {
    backgroundColor: COLORS.emerald,
  },
  aiChipText: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  sectionHeaderRow: {
    marginBottom: 10,
  },
  sectionSubtitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
    letterSpacing: 0.5,
  },
  metricsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    backgroundColor: COLORS.bgSurface,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: 24,
    height: 250,
  },
  barCol: {
    alignItems: 'center',
    width: 55,
  },
  barValueText: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
  },
  barTrack: {
    width: 28,
    height: 140,
    backgroundColor: COLORS.bgElevated,
    borderRadius: 14,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    marginBottom: 8,
  },
  barFill: {
    width: '100%',
    borderRadius: 14,
  },
  barEmoji: {
    fontSize: 16,
    marginBottom: 2,
  },
  barName: {
    color: COLORS.textSecondary,
    fontSize: 10,
    textAlign: 'center',
    fontWeight: '600',
  },
  diagnosticSection: {
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 14,
  },
  primaryCulpritCard: {
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    marginBottom: 20,
  },
  badgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  culpritPct: {
    fontSize: 14,
    fontWeight: '800',
  },
  culpritName: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  culpritDesc: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  breakdownTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginBottom: 10,
  },
  attributionList: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  attributionItem: {
    marginBottom: 14,
  },
  attrRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  attrName: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '600',
  },
  attrPct: {
    fontSize: 13,
    fontWeight: '700',
  },
  attrTrack: {
    height: 6,
    backgroundColor: COLORS.bgElevated,
    borderRadius: 3,
    overflow: 'hidden',
  },
  attrFill: {
    height: '100%',
    borderRadius: 3,
  },
  careButton: {
    backgroundColor: COLORS.emerald,
    borderRadius: 14,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 16,
    marginBottom: 10,
  },
  careButtonText: {
    color: '#07090e',
    fontSize: 16,
    fontWeight: '800',
  },
});
