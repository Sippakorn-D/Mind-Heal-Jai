import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Dimensions, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { isAppTourComplete, completeAppTour } from '../store/onboardingStore';

const TOUR_STEPS = [
  {
    icon: 'analytics',
    color: '#00f2fe',
    title: 'Telemetry',
    description: '📊 ที่สำหรับเช็กอินอารมณ์ประจำวัน\nระบบจะติดตามพฤติกรรมดิจิทัลของคุณ',
    tabIndex: 0,
  },
  {
    icon: 'pulse',
    color: '#10b981',
    title: 'Summary',
    description: '📈 สรุปผลสุขภาพจิต 5 ด้าน\n(ซึมเศร้า, เครียด, วิตกกังวล, หมดไฟ, การนอน)',
    tabIndex: 1,
  },
  {
    icon: 'eye',
    color: '#8b5cf6',
    title: 'Insights',
    description: '🎯 ดูสาเหตุหลักที่ทำร้ายจิตใจ\nAI จะชี้เป้าพฤติกรรมที่เป็นปัญหา',
    tabIndex: 2,
  },
  {
    icon: 'leaf',
    color: '#f59e0b',
    title: 'Self-Care',
    description: '🌿 แผนดูแลจิตใจเฉพาะคุณ\nแบบฝึกหัด CBT และการฝึกหายใจผ่อนคลาย',
    tabIndex: 3,
  },
];

export default function AppTourOverlay() {
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);
  const [fadeAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    checkTourStatus();
  }, []);

  const checkTourStatus = async () => {
    const complete = await isAppTourComplete();
    if (!complete) {
      setVisible(true);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }).start();
    }
  };

  const handleNext = () => {
    if (step < TOUR_STEPS.length - 1) {
      setStep(step + 1);
    } else {
      handleFinish();
    }
  };

  const handleFinish = async () => {
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setVisible(false);
      completeAppTour();
    });
  };

  if (!visible) return null;

  const current = TOUR_STEPS[step];
  const isLast = step === TOUR_STEPS.length - 1;

  return (
    <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
      <View style={styles.backdrop} />
      
      <View style={styles.contentContainer}>
        {/* Step indicator */}
        <View style={styles.dotsRow}>
          {TOUR_STEPS.map((_, i) => (
            <View key={i} style={[styles.dot, i === step && styles.dotActive]} />
          ))}
        </View>

        {/* Tour Card */}
        <View style={styles.tourCard}>
          <View style={styles.tourBrandRow}>
            <Image
              source={require('../../assets/images/logo.png')}
              style={styles.tourLogo}
              resizeMode="contain"
            />
            <Text style={styles.tourBrandText}>Mind Heal JaI Guide</Text>
          </View>
          <View style={[styles.tourIconCircle, { backgroundColor: current.color + '20' }]}>
            <Ionicons name={current.icon} size={32} color={current.color} />
          </View>
          <Text style={styles.tourTitle}>{current.title}</Text>
          <Text style={styles.tourDesc}>{current.description}</Text>

          {/* Pointer showing which tab */}
          <View style={styles.pointerRow}>
            <Ionicons name="arrow-down" size={16} color={current.color} />
            <Text style={[styles.pointerText, { color: current.color }]}>
              แท็บที่ {step + 1} จากซ้าย
            </Text>
          </View>
        </View>

        {/* Buttons */}
        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.skipButton} onPress={handleFinish}>
            <Text style={styles.skipButtonText}>ข้ามทั้งหมด</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
            <Text style={styles.nextButtonText}>{isLast ? 'เข้าใจแล้ว!' : 'ถัดไป'}</Text>
            <Ionicons name={isLast ? 'checkmark-circle' : 'arrow-forward'} size={16} color="#07090e" />
          </TouchableOpacity>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 9999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(3, 5, 8, 0.88)',
  },
  contentContainer: {
    width: '85%',
    maxWidth: 360,
    alignItems: 'center',
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#334155',
  },
  dotActive: {
    backgroundColor: '#00f2fe',
    width: 24,
    borderRadius: 4,
  },
  tourCard: {
    backgroundColor: '#0e121b',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(0, 242, 254, 0.2)',
    padding: 28,
    alignItems: 'center',
    width: '100%',
    marginBottom: 24,
  },
  tourBrandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tourLogo: {
    width: 16,
    height: 16,
    borderRadius: 4,
  },
  tourBrandText: {
    color: '#00f2fe',
    fontSize: 11,
    fontWeight: '700',
  },
  tourIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  tourTitle: {
    color: '#f8fafc',
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 10,
  },
  tourDesc: {
    color: '#94a3b8',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 16,
  },
  pointerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pointerText: {
    fontSize: 12,
    fontWeight: '700',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  skipButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipButtonText: {
    color: '#64748b',
    fontSize: 14,
    fontWeight: '600',
  },
  nextButton: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#00f2fe',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextButtonText: {
    color: '#07090e',
    fontSize: 14,
    fontWeight: '800',
  },
});
