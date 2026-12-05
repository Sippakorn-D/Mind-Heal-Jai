import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, SafeAreaView, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { COLORS, DOMAIN_CONFIG } from '../../src/theme/colors';
import { analyzeTelemetry, analyzeTelemetryAsync } from '../../src/engine/MindPulseML';
import { getState, subscribe } from '../../src/store/globalState';

export default function DashboardScreen() {
  const router = useRouter();
  const [telemetry, setTelemetry] = useState(getState());
  const [analysisResult, setAnalysisResult] = useState(null);

  useEffect(() => {
    const unsubscribe = subscribe((newState) => {
      setTelemetry(newState);
      updateAnalysis(newState);
    });
    
    // Initial analysis
    updateAnalysis(getState());

    return unsubscribe;
  }, []);

  const updateAnalysis = async (data) => {
    try {
      // Immediate local prediction for fast UI response
      const localResult = analyzeTelemetry(data);
      setAnalysisResult(localResult);

      // Async live AI prediction from Python REST API
      const liveResult = await analyzeTelemetryAsync(data);
      if (liveResult) {
        setAnalysisResult(liveResult);
      }
    } catch (e) {
      console.warn("ML Engine error:", e);
    }
  };

  // Fallback defaults if analysisResult isn't loaded yet
  const riskTier = analysisResult?.risk_tier || 'Minimal';
  const riskScore = analysisResult?.overall_impact_percent !== undefined
    ? analysisResult.overall_impact_percent
    : (analysisResult?.percentages?.phq9_pct || 0);

  const getRiskColor = (tier) => {
    switch(tier?.toLowerCase()) {
      case 'severe': return COLORS?.rose || '#f43f5e';
      case 'moderate': return COLORS?.amber || '#f59e0b';
      case 'mild': return COLORS?.cyan || '#06b6d4';
      default: return COLORS?.emerald || '#10b981';
    }
  };
  const riskColor = getRiskColor(riskTier);

  const getStatusLabel = (score, max) => {
    const ratio = score / max;
    if (ratio >= 0.7) return 'รุนแรง';
    if (ratio >= 0.4) return 'ปานกลาง';
    if (ratio >= 0.2) return 'เล็กน้อย';
    return 'ปกติ';
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTitleRow}>
            <Image
              source={require('../../assets/images/logo.png')}
              style={styles.headerLogo}
              resizeMode="contain"
            />
            <Text style={styles.headerTitle}>Mind Heal JaI</Text>
          </View>
          <Text style={styles.headerSubtitle}>Digital Biomarker Companion</Text>
        </View>

        {/* Overall Risk Assessment */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>01 • Overall Risk Assessment</Text>
          <View style={styles.riskCard}>
            <View style={styles.riskHeaderRow}>
              <View style={[styles.tierBadge, { backgroundColor: riskColor + '20' }]}>
                <Text style={[styles.tierText, { color: riskColor }]}>{riskTier} Risk</Text>
              </View>
            </View>
            <Text style={[styles.impactScore, { color: COLORS?.cyan || '#06b6d4' }]}>
              {riskScore.toFixed(1)}%
            </Text>
            
            <View style={styles.progressBarContainer}>
              <View style={[styles.progressBarFill, { width: `${Math.min(100, Math.max(5, riskScore))}%`, backgroundColor: riskColor }]} />
            </View>
            <View style={styles.progressLabels}>
              <Text style={styles.progressLabelText}>0% สมบูรณ์</Text>
              <Text style={styles.progressLabelText}>100% วิกฤต</Text>
            </View>
          </View>
        </View>

        {/* 5 Domain Clinical Vital Signs */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>02 • 5 Domain Clinical Vital Signs</Text>
          {DOMAIN_CONFIG.map((domain) => {
            const rawScore = analysisResult?.scores?.[domain.key] || 0;
            const maxScore = domain.maxScore;
            const percent = domain.key === 'burnout' || domain.key === 'sleep'
              ? rawScore
              : (rawScore / maxScore) * 100;
            const statusLabel = getStatusLabel(rawScore, maxScore);

            return (
              <View key={domain.key} style={styles.domainCard}>
                <View style={styles.domainHeader}>
                  <View style={styles.domainTitleRow}>
                    <View style={[styles.iconCircle, { backgroundColor: domain.color + '20' }]}>
                      <Ionicons name={domain.icon} size={20} color={domain.color} />
                    </View>
                    <View>
                      <Text style={styles.domainLabelTH}>{domain.label_th}</Text>
                      <Text style={styles.domainLabelEN}>{domain.label_en}</Text>
                    </View>
                  </View>
                  <View style={styles.domainScoreBadge}>
                    <Text style={[styles.domainScoreText, { color: domain.color }]}>
                      {rawScore.toFixed(1)} <Text style={styles.domainMaxText}>/ {maxScore}</Text>
                    </Text>
                  </View>
                </View>

                <View style={styles.domainProgressBg}>
                  <View 
                    style={[
                      styles.domainProgressFill, 
                      { width: `${Math.min(100, Math.max(3, percent))}%`, backgroundColor: domain.color }
                    ]} 
                  />
                </View>

                <View style={styles.domainFooter}>
                  <Text style={styles.domainPercentText}>{percent.toFixed(1)}%</Text>
                  <View style={[styles.statusChip, { backgroundColor: domain.color + '15' }]}>
                    <Text style={[styles.statusChipText, { color: domain.color }]}>{statusLabel}</Text>
                  </View>
                </View>
              </View>
            );
          })}
        </View>

        {/* Navigate to Insights Screen Button */}
        <TouchableOpacity 
          style={styles.insightsButton}
          onPress={() => router.push('/insights')}
        >
          <Ionicons name="eye" size={22} color="#07090e" />
          <Text style={styles.insightsButtonText}>ดูผลการวิเคราะห์เชิงลึก (Insights) →</Text>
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
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerLogo: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#ffffff',
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS?.textPrimary || '#f8fafc',
    letterSpacing: -0.5,
  },
  hitBadge: {
    backgroundColor: 'rgba(0, 242, 254, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(0, 242, 254, 0.3)',
  },
  hitBadgeText: {
    color: COLORS?.cyan || '#06b6d4',
    fontSize: 11,
    fontWeight: '700',
  },
  headerSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  headerSubtitle: {
    fontSize: 13,
    color: COLORS?.textSecondary || '#94a3b8',
  },
  aiStatusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 5,
  },
  aiStatusBadgeLive: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  aiDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#64748b',
  },
  aiDotLive: {
    backgroundColor: '#10b981',
  },
  aiStatusText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#94a3b8',
  },
  section: {
    marginBottom: 22,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS?.textMuted || '#64748b',
    marginBottom: 10,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  riskCard: {
    backgroundColor: COLORS?.bgElevated || '#151a26',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS?.borderSubtle || 'rgba(255,255,255,0.08)',
  },
  riskHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  tierBadge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  tierText: {
    fontSize: 13,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  modelNameText: {
    fontSize: 10,
    color: '#64748b',
  },
  impactScore: {
    fontSize: 38,
    fontWeight: '900',
    marginBottom: 12,
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 6,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressLabelText: {
    fontSize: 11,
    color: COLORS?.textMuted || '#64748b',
  },
  domainCard: {
    backgroundColor: COLORS?.bgElevated || '#151a26',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS?.borderSubtle || 'rgba(255,255,255,0.08)',
  },
  domainHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  domainTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  domainLabelTH: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS?.textPrimary || '#f8fafc',
  },
  domainLabelEN: {
    fontSize: 11,
    color: COLORS?.textMuted || '#64748b',
  },
  domainScoreBadge: {
    alignItems: 'flex-end',
  },
  domainScoreText: {
    fontSize: 16,
    fontWeight: '800',
  },
  domainMaxText: {
    fontSize: 11,
    color: COLORS?.textMuted || '#64748b',
    fontWeight: '400',
  },
  domainProgressBg: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 8,
  },
  domainProgressFill: {
    height: '100%',
    borderRadius: 3,
  },
  domainFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  domainPercentText: {
    fontSize: 12,
    color: COLORS?.textSecondary || '#94a3b8',
    fontWeight: '600',
  },
  statusChip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  statusChipText: {
    fontSize: 11,
    fontWeight: '700',
  },
  insightsButton: {
    backgroundColor: COLORS?.cyan || '#06b6d4',
    borderRadius: 14,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 10,
  },
  insightsButtonText: {
    color: '#07090e',
    fontSize: 16,
    fontWeight: '800',
  },
});
