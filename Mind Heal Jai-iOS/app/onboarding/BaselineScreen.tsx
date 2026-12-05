import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { completeOnboarding, saveBaselineAnswers, resetAppTour } from '../../src/store/onboardingStore';

const QUESTIONS = [
  {
    id: 'stress_level',
    question: 'ช่วงนี้คุณรู้สึกเครียดในระดับไหน?',
    sub: null,
    icon: 'thunderstorm-outline',
    iconColor: '#f43f5e',
    isMultiSelect: false,
    options: [
      { label: '🌿 เล็กน้อย', value: 'low', sub: 'รู้สึกโอเค ยังจัดการได้' },
      { label: '⚡ ปานกลาง', value: 'medium', sub: 'มีเรื่องกังวลบ้าง' },
      { label: '🔥 มาก', value: 'high', sub: 'รู้สึกหนักใจ ทำอะไรไม่ค่อยถูก' },
      { label: '🌪️ มากที่สุด', value: 'severe', sub: 'แทบรับไม่ไหว ต้องการความช่วยเหลือ' },
    ],
  },
  {
    id: 'sleep_quality',
    question: 'คุณภาพการนอนหลับช่วง 1 สัปดาห์ที่ผ่านมา\nเป็นอย่างไร?',
    sub: null,
    icon: 'moon-outline',
    iconColor: '#6366f1',
    isMultiSelect: false,
    options: [
      { label: '😴 ดีมาก', value: 'great', sub: 'หลับสนิท ตื่นมาสดชื่น' },
      { label: '🙂 พอใช้', value: 'ok', sub: 'นอนหลับได้ แต่ไม่สดชื่นนัก' },
      { label: '😕 ไม่ค่อยดี', value: 'poor', sub: 'นอนไม่ค่อยหลับ ตื่นกลางดึกบ่อย' },
      { label: '😰 แย่มาก', value: 'terrible', sub: 'แทบไม่ได้นอน หรือนอนหลับยากมาก' },
    ],
  },
  {
    id: 'goal',
    question: 'เป้าหมายสุขภาพจิตที่คุณอยากบรรลุ\nคืออะไร?',
    sub: '(สามารถเลือกได้มากกว่า 1 ข้อ)',
    icon: 'flag-outline',
    iconColor: '#10b981',
    isMultiSelect: true,
    options: [
      { label: '🧘 ลดความเครียด', value: 'reduce_stress', sub: 'อยากจัดการความเครียดให้ดีขึ้น' },
      { label: '🌙 นอนหลับให้ดีขึ้น', value: 'better_sleep', sub: 'อยากปรับปรุงวงจรการนอน' },
      { label: '🧠 รู้เท่าทันอารมณ์', value: 'emotional_awareness', sub: 'อยากเข้าใจอารมณ์ของตัวเองมากขึ้น' },
    ],
  },
];

export default function BaselineScreen() {
  const router = useRouter();
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState({});

  const question = QUESTIONS[currentQ];
  const isLast = currentQ === QUESTIONS.length - 1;
  const selectedValue = answers[question.id];

  const hasSelection = question.isMultiSelect
    ? (Array.isArray(selectedValue) && selectedValue.length > 0)
    : Boolean(selectedValue);

  const handleSelect = (value) => {
    if (question.isMultiSelect) {
      const currentList = Array.isArray(answers[question.id]) ? answers[question.id] : [];
      if (currentList.includes(value)) {
        setAnswers(prev => ({
          ...prev,
          [question.id]: currentList.filter(v => v !== value)
        }));
      } else {
        setAnswers(prev => ({
          ...prev,
          [question.id]: [...currentList, value]
        }));
      }
    } else {
      setAnswers(prev => ({ ...prev, [question.id]: value }));
    }
  };

  const handleNext = async () => {
    if (!hasSelection) return;

    if (isLast) {
      // Save answers and mark onboarding complete
      await saveBaselineAnswers(answers);
      await completeOnboarding();
      await resetAppTour();
      // Navigate to Telemetry tab in main app
      router.replace('/telemetry');
    } else {
      setCurrentQ(prev => prev + 1);
    }
  };

  const progress = (currentQ + 1) / QUESTIONS.length;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>

        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
          </View>
          <Text style={styles.progressText}>คำถาม {currentQ + 1} / {QUESTIONS.length}</Text>
        </View>

        {/* Question Icon */}
        <View style={[styles.questionIconCircle, { backgroundColor: question.iconColor + '18' }]}>
          <Ionicons name={question.icon} size={36} color={question.iconColor} />
        </View>

        {/* Question Text */}
        <Text style={styles.questionText}>{question.question}</Text>
        {question.sub && (
          <Text style={styles.questionSubHint}>{question.sub}</Text>
        )}

        {/* Options */}
        <ScrollView style={styles.optionsList} contentContainerStyle={styles.optionsContent}>
          {question.options.map((opt) => {
            const isSelected = question.isMultiSelect
              ? (Array.isArray(selectedValue) && selectedValue.includes(opt.value))
              : selectedValue === opt.value;

            return (
              <TouchableOpacity
                key={opt.value}
                style={[styles.optionCard, isSelected && styles.optionCardSelected]}
                onPress={() => handleSelect(opt.value)}
                activeOpacity={0.7}
              >
                <View style={styles.optionLeft}>
                  <Text style={styles.optionLabel}>{opt.label}</Text>
                  <Text style={styles.optionSub}>{opt.sub}</Text>
                </View>
                <View style={[
                  styles.radioCircle,
                  isSelected && styles.radioCircleSelected,
                  question.isMultiSelect && styles.checkboxSquare
                ]}>
                  {isSelected && (
                    question.isMultiSelect ? (
                      <Ionicons name="checkmark" size={14} color="#00f2fe" />
                    ) : (
                      <View style={styles.radioDot} />
                    )
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Next Button */}
        <TouchableOpacity
          style={[styles.nextButton, !hasSelection && styles.nextButtonDisabled]}
          onPress={handleNext}
          disabled={!hasSelection}
        >
          <Text style={styles.nextButtonText}>
            {isLast ? 'เริ่มต้นใช้งาน Mind Heal JaI' : 'ถัดไป'}
          </Text>
          <Ionicons name={isLast ? 'rocket' : 'arrow-forward'} size={18} color={hasSelection ? '#07090e' : '#475569'} />
        </TouchableOpacity>

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#07090e',
  },
  container: {
    flex: 1,
    backgroundColor: '#07090e',
    paddingHorizontal: 24,
    paddingTop: 20,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 30,
  },
  progressBar: {
    flex: 1,
    height: 6,
    backgroundColor: '#151a26',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#00f2fe',
    borderRadius: 3,
  },
  progressText: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: '600',
  },
  questionIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 20,
  },
  questionText: {
    color: '#f8fafc',
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 30,
    marginBottom: 6,
  },
  questionSubHint: {
    color: '#00f2fe',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 22,
  },
  optionsList: {
    flex: 1,
  },
  optionsContent: {
    gap: 12,
    paddingBottom: 16,
  },
  optionCard: {
    backgroundColor: '#0e121b',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.08)',
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  optionCardSelected: {
    borderColor: 'rgba(0, 242, 254, 0.5)',
    backgroundColor: 'rgba(0, 242, 254, 0.06)',
  },
  optionLeft: {
    flex: 1,
  },
  optionLabel: {
    color: '#f8fafc',
    fontSize: 16,
    fontWeight: '700',
  },
  optionSub: {
    color: '#94a3b8',
    fontSize: 12,
    marginTop: 3,
  },
  radioCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#475569',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  checkboxSquare: {
    borderRadius: 6,
  },
  radioCircleSelected: {
    borderColor: '#00f2fe',
  },
  radioDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#00f2fe',
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#00f2fe',
    borderRadius: 14,
    paddingVertical: 15,
    marginTop: 8,
    marginBottom: 24,
  },
  nextButtonDisabled: {
    backgroundColor: '#1e293b',
  },
  nextButtonText: {
    color: '#07090e',
    fontSize: 16,
    fontWeight: '800',
  },
});
