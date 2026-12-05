import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Animated, Linking, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { getState, subscribe } from '../../src/store/globalState';
import { analyzeTelemetry, analyzeTelemetryAsync } from '../../src/engine/MindPulseML';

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

// ─── Clinical Threshold Definitions ───
const DOMAIN_DEFS = [
  {
    key: 'phq9', scoreKey: 'phq9', label: 'ภาวะซึมเศร้า', labelEn: 'Depression',
    icon: 'fitness', color: COLORS.cyan, maxScore: 27,
    thresholds: [5, 10, 15], // mild, moderate, severe cut-offs
  },
  {
    key: 'st5', scoreKey: 'st5', label: 'ความเครียด', labelEn: 'Stress',
    icon: 'flash', color: COLORS.amber, maxScore: 15,
    thresholds: [5, 8, 12],
  },
  {
    key: 'gad7', scoreKey: 'gad7', label: 'วิตกกังวล', labelEn: 'Anxiety',
    icon: 'shield-half', color: COLORS.purple, maxScore: 21,
    thresholds: [5, 10, 15],
  },
  {
    key: 'burnout', scoreKey: 'burnout', label: 'ภาวะหมดไฟ', labelEn: 'Burnout',
    icon: 'flame', color: COLORS.rose, maxScore: 100,
    thresholds: [25, 50, 75],
  },
  {
    key: 'sleep', scoreKey: 'sleep_disruption', label: 'วงจรการนอน', labelEn: 'Sleep Disruption',
    icon: 'moon', color: COLORS.indigo, maxScore: 100,
    thresholds: [25, 50, 75],
  },
];

// ─── Care Plan Content: 5 domains × 3 severity levels ───
const CARE_PLANS = {
  phq9: {
    mild: {
      title: 'แผนกระตุ้นอารมณ์เชิงบวก',
      description: 'คุณมีสัญญาณของอารมณ์ซึมเศร้าเล็กน้อย แต่ยังอยู่ในระดับที่ดูแลตัวเองได้ ลองทำกิจกรรมเล็กๆ เหล่านี้เพื่อเติมพลังให้จิตใจนะคะ',
      tips: [
        '🌿 ออกไปเดินเล่นรับแดดอ่อนๆ สัก 15 นาที เพื่อกระตุ้นการหลั่ง Serotonin',
        '📝 เขียน "สิ่งดีๆ 3 อย่าง" ที่เกิดขึ้นวันนี้ก่อนนอน',
        '🎵 ฟังเพลงที่ชอบหรือเพลงที่ช่วยให้รู้สึกดีขึ้น',
        '👋 พูดคุยกับคนที่ไว้ใจ อย่างน้อยวันละ 1 ครั้ง',
      ],
    },
    moderate: {
      title: 'แผนฟื้นฟูจิตใจแบบ CBT สำหรับภาวะซึมเศร้า',
      description: 'คะแนนภาวะซึมเศร้าของคุณอยู่ในระดับปานกลาง การฝึก Cognitive Behavioral Therapy (CBT) จะช่วยปรับเปลี่ยนรูปแบบความคิดลบที่อาจเกิดขึ้นซ้ำๆ ได้',
      tips: [
        '🧠 ฝึกสังเกตความคิดลบอัตโนมัติ (Automatic Negative Thoughts) และจดบันทึกไว้',
        '📋 ทำ Thought Record: เขียนสถานการณ์ → ความคิดลบ → หลักฐานสนับสนุน/คัดค้าน → ความคิดทางเลือก',
        '🏃 ตั้งเป้ากิจกรรมเล็กๆ ที่ทำได้สำเร็จทุกวัน (Behavioral Activation)',
        '🧘 ฝึกหายใจ 4-7-8 เพื่อช่วยผ่อนคลายความตึงเครียดทางอารมณ์',
      ],
      showCBT: true,
      showBreathing: true,
      cbtCase: {
        neg: '"ทุกอย่างมันไร้ความหมาย ไม่มีอะไรดีขึ้นได้เลย"',
        pos: '"ความรู้สึกนี้เป็นเพียงชั่วคราว ไม่ใช่ความจริงทั้งหมด เราเคยผ่านช่วงเวลายากลำบากมาได้ และครั้งนี้ก็จะผ่านไปเช่นกัน"',
      },
    },
    severe: {
      title: 'คำแนะนำเร่งด่วน: ภาวะซึมเศร้าระดับรุนแรง',
      description: 'คะแนนบ่งชี้ว่าคุณอาจกำลังเผชิญกับภาวะซึมเศร้าในระดับที่ต้องการความช่วยเหลือจากผู้เชี่ยวชาญ กรุณาอย่าเก็บไว้คนเดียวนะคะ',
      tips: [
        '🏥 นัดพบจิตแพทย์หรือนักจิตวิทยาคลินิกโดยเร็วที่สุด',
        '📞 โทรสายด่วนสุขภาพจิต 1323 ได้ตลอด 24 ชั่วโมง (ฟรี)',
        '🤝 บอกคนที่ไว้ใจให้รู้ถึงสิ่งที่คุณรู้สึก อย่าแบกรับคนเดียว',
        '⚠️ หลีกเลี่ยงการตัดสินใจสำคัญในช่วงที่อารมณ์ไม่มั่นคง',
      ],
      showHotline: true,
    },
  },
  st5: {
    mild: {
      title: 'แผนคลายเครียดในชีวิตประจำวัน',
      description: 'คุณมีความเครียดสะสมเล็กน้อย ลองปรับจังหวะชีวิตด้วยเทคนิคง่ายๆ เหล่านี้ดูนะคะ',
      tips: [
        '☕ หยุดพักจากสิ่งที่ทำอยู่สัก 5 นาที สูดหายใจลึกๆ 3 ครั้ง',
        '📱 ลดเวลาการรับข่าวสารที่ทำให้เครียด ตั้งขอบเขตวันละ 30 นาที',
        '🌳 ใช้เวลาอยู่กับธรรมชาติหรือพื้นที่เงียบสงบอย่างน้อยวันละ 15 นาที',
        '✍️ เขียนรายการสิ่งที่ต้องทำ แล้วจัดลำดับความสำคัญ 3 อันดับแรก',
      ],
    },
    moderate: {
      title: 'แผนจัดการความเครียดแบบ Progressive Relaxation',
      description: 'ความเครียดของคุณอยู่ในระดับปานกลาง การฝึก Progressive Muscle Relaxation ร่วมกับ CBT จะช่วยลดความตึงเครียดทั้งทางกายและจิตใจ',
      tips: [
        '💪 ฝึก Progressive Muscle Relaxation: เกร็ง-คลายกล้ามเนื้อทีละส่วน เริ่มจากเท้าขึ้นไปหัว',
        '🧠 ฝึกท้าทาย Catastrophizing: ถามตัวเองว่า "สถานการณ์เลวร้ายที่สุดที่เป็นไปได้จริงๆ คืออะไร?"',
        '📅 วางแผน "เวลาพัก" ลงในตารางเหมือนนัดสำคัญ',
        '🧘 ฝึกหายใจ 4-7-8 ทุกวัน เช้า-กลางวัน-ก่อนนอน',
      ],
      showCBT: true,
      showBreathing: true,
      cbtCase: {
        neg: '"งานเยอะขนาดนี้ ทำยังไงก็ไม่ทันหรอก ชีวิตจะพังแน่ๆ"',
        pos: '"เราไม่จำเป็นต้องทำทุกอย่างพร้อมกัน เลือกสิ่งสำคัญที่สุดก่อน แล้วค่อยๆ ทำทีละขั้น ทุกก้าวเล็กๆ ก็คือความก้าวหน้า"',
      },
    },
    severe: {
      title: 'คำแนะนำเร่งด่วน: ความเครียดระดับรุนแรง',
      description: 'ระดับความเครียดของคุณสูงมากจนอาจส่งผลกระทบต่อสุขภาพกายและจิตใจอย่างมาก กรุณาขอความช่วยเหลือจากผู้เชี่ยวชาญ',
      tips: [
        '🏥 นัดพบแพทย์เพื่อประเมินอาการทางร่างกายที่เกิดจากความเครียด',
        '📞 โทรสายด่วนสุขภาพจิต 1323 เพื่อปรึกษาผู้เชี่ยวชาญ',
        '🛑 พิจารณาหยุดพักหรือลดภาระงานชั่วคราว',
        '🤝 ขอความช่วยเหลือจากคนรอบข้าง อย่าพยายามแบกทุกอย่างไว้คนเดียว',
      ],
      showHotline: true,
    },
  },
  gad7: {
    mild: {
      title: 'แผนจัดระเบียบความกังวล',
      description: 'คุณมีอาการวิตกกังวลเล็กน้อย ลองใช้เทคนิคจัดการความกังวลเหล่านี้เพื่อป้องกันไม่ให้สะสมนะคะ',
      tips: [
        '📝 เขียนสิ่งที่กังวลลงกระดาษ แล้วแยกว่า "ควบคุมได้" กับ "ควบคุมไม่ได้"',
        '⏰ กำหนด "เวลากังวล" ไว้ 15 นาทีต่อวัน แล้วปล่อยวางนอกเวลานั้น',
        '🌿 ฝึกอยู่กับปัจจุบัน: สังเกตสิ่งรอบตัว 5 อย่างที่มองเห็นได้ตอนนี้',
        '🏃 ออกกำลังกายเบาๆ เช่น เดิน โยคะ หรือยืดกล้ามเนื้อ',
      ],
    },
    moderate: {
      title: 'แผน Grounding & CBT สำหรับวิตกกังวล',
      description: 'อาการวิตกกังวลของคุณอยู่ในระดับปานกลาง เทคนิค Grounding (5-4-3-2-1) จะช่วยดึงความสนใจกลับมาที่ปัจจุบัน และ CBT จะช่วยหยุด Worry Loop',
      tips: [
        '🖐️ Grounding 5-4-3-2-1: มองเห็น 5 อย่าง, สัมผัส 4 อย่าง, ได้ยิน 3 อย่าง, ได้กลิ่น 2 อย่าง, ลิ้มรส 1 อย่าง',
        '🧠 หยุด Worry Loop: ถามตัวเองว่า "ความกังวลนี้มีหลักฐานสนับสนุนจริงหรือไม่?"',
        '📋 สร้าง Action Plan: เปลี่ยนความกังวลเป็นขั้นตอนที่ลงมือทำได้จริง',
        '🧘 ฝึกหายใจ 4-7-8 เมื่อรู้สึกว่าความกังวลกำลังท่วมท้น',
      ],
      showCBT: true,
      showBreathing: true,
      cbtCase: {
        neg: '"ถ้าทำผิดพลาดขึ้นมา ทุกอย่างจะพังหมดเลย ไม่มีทางแก้ไขได้"',
        pos: '"ความผิดพลาดเป็นส่วนหนึ่งของการเรียนรู้ ไม่มีใครสมบูรณ์แบบ ถ้ามีปัญหาเกิดขึ้น เราจะหาทางแก้ไขได้ทีละขั้นตอน"',
      },
    },
    severe: {
      title: 'คำแนะนำเร่งด่วน: วิตกกังวลระดับรุนแรง',
      description: 'อาการวิตกกังวลของคุณอยู่ในระดับที่อาจส่งผลกระทบรุนแรงต่อการใช้ชีวิตประจำวัน การพบผู้เชี่ยวชาญจะช่วยให้คุณได้รับการดูแลที่เหมาะสม',
      tips: [
        '🏥 นัดพบจิตแพทย์หรือนักจิตวิทยาเพื่อประเมินและวางแผนการรักษา',
        '📞 โทรสายด่วนสุขภาพจิต 1323 ได้ทุกเวลา',
        '⚠️ หากมีอาการตื่นตระหนก (Panic Attack) ให้นั่งลง หายใจช้าๆ และบอกตัวเองว่า "นี่จะผ่านไป"',
        '🤝 แจ้งคนใกล้ชิดให้รับทราบ เพื่อช่วยสังเกตอาการและให้กำลังใจ',
      ],
      showHotline: true,
    },
  },
  burnout: {
    mild: {
      title: 'แผนเติมพลังป้องกันหมดไฟ',
      description: 'คุณเริ่มมีสัญญาณของภาวะหมดไฟเล็กน้อย ลองปรับสมดุลชีวิตด้วยวิธีเหล่านี้ ก่อนที่จะสะสมมากขึ้นนะคะ',
      tips: [
        '⏸️ กำหนดเวลาพักระหว่างวัน อย่างน้อย 10 นาทีทุก 2 ชั่วโมง',
        '🎨 ทำกิจกรรมที่ชอบและสนุก อย่างน้อยวันละ 20 นาที',
        '🚫 ฝึกพูดว่า "ไม่" กับสิ่งที่ไม่จำเป็น โดยไม่ต้องรู้สึกผิด',
        '📊 ทบทวนภาระงาน: สิ่งไหนมอบหมายได้ ให้มอบหมาย',
      ],
    },
    moderate: {
      title: 'แผนฟื้นฟูพลังใจ: Boundary Setting & Self-Compassion',
      description: 'ภาวะหมดไฟของคุณอยู่ในระดับปานกลาง จำเป็นต้องวางขอบเขตที่ชัดเจนและฝึก Self-Compassion เพื่อฟื้นฟูพลังใจ',
      tips: [
        '🛡️ Boundary Setting: กำหนดเวลาเลิกงานที่แน่นอน และไม่ตอบงานนอกเวลา',
        '💚 Self-Compassion: พูดกับตัวเองอย่างที่จะพูดกับเพื่อนสนิท — "เราทำดีที่สุดแล้ว"',
        '📅 วาง Micro-break ทุก 90 นาที: ลุกเดิน ยืดตัว หรือมองออกไปข้างนอก',
        '🧘 ฝึกหายใจ 4-7-8 เพื่อรีเซ็ตความเหนื่อยล้าทางจิตใจ',
      ],
      showCBT: true,
      showBreathing: true,
      cbtCase: {
        neg: '"ถ้าเราหยุดพัก งานก็จะพังหมด ไม่มีใครทำแทนได้"',
        pos: '"การพักผ่อนไม่ได้หมายความว่าเราขี้เกียจ แต่เป็นการเติมพลังเพื่อให้ทำงานได้ดีขึ้นในระยะยาว ร่างกายและจิตใจต้องการเวลาฟื้นตัว"',
      },
    },
    severe: {
      title: 'คำแนะนำเร่งด่วน: ภาวะหมดไฟระดับรุนแรง',
      description: 'คุณกำลังเผชิญกับภาวะหมดไฟในระดับรุนแรงที่อาจส่งผลกระทบต่อสุขภาพกายและจิตใจอย่างมาก กรุณาดูแลตัวเองเป็นอันดับแรก',
      tips: [
        '🏥 ปรึกษาแพทย์หรือนักจิตวิทยาเพื่อวางแผนการฟื้นฟู',
        '📞 โทรสายด่วนสุขภาพจิต 1323 หากรู้สึกสิ้นหวัง',
        '🛑 พิจารณาลาพักผ่อนเพื่อฟื้นฟูร่างกายและจิตใจอย่างจริงจัง',
        '🤝 เปิดใจคุยกับหัวหน้างานหรือ HR เกี่ยวกับภาระงานที่มากเกินไป',
      ],
      showHotline: true,
    },
  },
  sleep: {
    mild: {
      title: 'แผนปรับสุขอนามัยการนอน',
      description: 'วงจรการนอนของคุณเริ่มมีปัญหาเล็กน้อย ลองปรับพฤติกรรมก่อนนอนด้วยเทคนิคเหล่านี้นะคะ',
      tips: [
        '📵 วางอุปกรณ์อิเล็กทรอนิกส์ก่อนนอนอย่างน้อย 30 นาที',
        '🌙 สร้างกิจวัตรก่อนนอนที่สม่ำเสมอ: อ่านหนังสือ, ฟังเพลงเบาๆ, หรืออาบน้ำอุ่น',
        '⏰ ตั้งเวลาเข้านอนและตื่นนอนให้ตรงเวลาทุกวัน รวมถึงวันหยุด',
        '☕ หลีกเลี่ยงคาเฟอีนหลังบ่าย 2 โมง',
      ],
    },
    moderate: {
      title: 'แผน Sleep Hygiene Protocol + CBT-I',
      description: 'ปัญหาการนอนของคุณอยู่ในระดับปานกลาง การใช้เทคนิค CBT สำหรับนอนไม่หลับ (CBT-I) ร่วมกับ Sleep Hygiene จะช่วยปรับวงจรการนอนได้',
      tips: [
        '🛏️ CBT-I: ใช้เตียงสำหรับนอนหลับเท่านั้น ถ้านอนไม่หลับภายใน 20 นาที ให้ลุกไปทำกิจกรรมเบาๆ',
        '🌡️ ปรับอุณหภูมิห้องให้เย็นสบาย (18-22°C) และมืดสนิท',
        '📝 Worry Dump: เขียนสิ่งที่กังวลลงกระดาษก่อนนอน เพื่อให้สมองปล่อยวาง',
        '🧘 ฝึกหายใจ 4-7-8 บนเตียง เพื่อช่วยร่างกายเข้าสู่ Parasympathetic Mode',
      ],
      showCBT: true,
      showBreathing: true,
      cbtCase: {
        neg: '"คืนนี้คงนอนไม่หลับอีกแล้ว พรุ่งนี้ต้องเหนื่อยตายแน่ๆ"',
        pos: '"การนอนนิ่งๆ พักสายตาก็ช่วยให้ร่างกายได้พักผ่อนในระดับหนึ่ง ไม่ต้องกดดันตัวเองว่าต้องหลับทันที หายใจช้าๆ แล้วร่างกายจะค่อยๆ ผ่อนคลายเอง"',
      },
    },
    severe: {
      title: 'คำแนะนำเร่งด่วน: ปัญหาการนอนระดับรุนแรง',
      description: 'ปัญหาการนอนของคุณรุนแรงจนอาจส่งผลต่อสุขภาพจิตและร่างกายอย่างมาก การพบแพทย์เฉพาะทางด้านการนอนหลับจะช่วยได้',
      tips: [
        '🏥 นัดพบแพทย์เฉพาะทางด้านการนอนหลับ (Sleep Medicine)',
        '📞 โทรสายด่วนสุขภาพจิต 1323 หากภาวะนอนไม่หลับส่งผลให้รู้สึกสิ้นหวัง',
        '⚠️ หลีกเลี่ยงการใช้ยานอนหลับโดยไม่ปรึกษาแพทย์',
        '📋 จดบันทึก Sleep Diary (เวลานอน, เวลาตื่น, คุณภาพ) เพื่อให้แพทย์วินิจฉัย',
      ],
      showHotline: true,
    },
  },
};

// ─── Helper: classify score into severity level ───
function classifySeverity(score, thresholds) {
  if (score >= thresholds[2]) return 'severe';
  if (score >= thresholds[1]) return 'moderate';
  if (score >= thresholds[0]) return 'mild';
  return 'normal';
}

const SEVERITY_LABELS = {
  normal: { text: 'ปกติ', color: COLORS.emerald, icon: 'checkmark-circle' },
  mild: { text: 'เล็กน้อย', color: COLORS.cyan, icon: 'alert-circle' },
  moderate: { text: 'ปานกลาง', color: COLORS.amber, icon: 'warning' },
  severe: { text: 'รุนแรง', color: COLORS.rose, icon: 'close-circle' },
};

// ─── Component ───
const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export default function CareScreen() {
  const router = useRouter();
  const [analysis, setAnalysis] = useState(null);

  // Breathing State
  const [breathPhase, setBreathPhase] = useState('พร้อมเริ่ม');
  const [breathTime, setBreathTime] = useState(0);
  const [isBreathingActive, setIsBreathingActive] = useState(false);
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const activeRef = useRef(false);

  const updateCare = async (state) => {
    const local = analyzeTelemetry(state);
    setAnalysis(local);
    try {
      const live = await analyzeTelemetryAsync(state);
      if (live) setAnalysis(live);
    } catch (e) {}
  };

  useEffect(() => {
    updateCare(getState());
    const unsub = subscribe((s) => updateCare(s));
    return unsub;
  }, []);

  // Breathing functions
  const startBreathing = async () => {
    setIsBreathingActive(true);
    activeRef.current = true;
    for (let cycle = 0; cycle < 4 && activeRef.current; cycle++) {
      setBreathPhase('สูดเข้า (4 วินาที)');
      Animated.timing(scaleAnim, { toValue: 1.5, duration: 4000, useNativeDriver: false }).start();
      for (let i = 4; i > 0 && activeRef.current; i--) { setBreathTime(i); await wait(1000); }

      setBreathPhase('กลั้นหายใจ (7 วินาที)');
      for (let i = 7; i > 0 && activeRef.current; i--) { setBreathTime(i); await wait(1000); }

      setBreathPhase('ผ่อนออก (8 วินาที)');
      Animated.timing(scaleAnim, { toValue: 1, duration: 8000, useNativeDriver: false }).start();
      for (let i = 8; i > 0 && activeRef.current; i--) { setBreathTime(i); await wait(1000); }
    }
    if (activeRef.current) { setBreathPhase('เสร็จสิ้น ✓'); setBreathTime(0); setIsBreathingActive(false); activeRef.current = false; }
  };

  const stopBreathing = () => {
    activeRef.current = false;
    setIsBreathingActive(false);
    setBreathPhase('พร้อมเริ่ม');
    setBreathTime(0);
    scaleAnim.setValue(1);
  };

  // Build sorted domain list
  const scores = analysis?.scores || { phq9: 0, st5: 0, gad7: 0, burnout: 0, sleep_disruption: 0 };
  const domainResults = DOMAIN_DEFS.map((d) => {
    const rawScore = scores[d.scoreKey] || 0;
    const severity = classifySeverity(rawScore, d.thresholds);
    const pct = (rawScore / d.maxScore) * 100;
    const plan = CARE_PLANS[d.key]?.[severity] || null;
    return { ...d, rawScore, severity, pct, plan };
  }).sort((a, b) => b.pct - a.pct); // sort by risk highest first

  return (
    <SafeAreaView style={styles.safeArea}>
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      
      {/* Header */}
      <View style={styles.header}>
        <Ionicons name="heart" size={28} color={COLORS.rose} />
        <Text style={styles.headerTitle}>แผนการดูแลจิตใจส่วนบุคคล</Text>
      </View>
      <Text style={styles.headerSub}>
        ระบบวิเคราะห์คะแนนจาก 5 มิติทางคลินิก แล้วจัดทำแผนการดูแลเฉพาะบุคคลตามระดับความเสี่ยงของคุณ เรียงจากปัจจัยที่ต้องดูแลมากที่สุดเป็นลำดับแรก
      </Text>

      {/* Domain Care Plan Cards */}
      {domainResults.map((domain, idx) => {
        const sevInfo = SEVERITY_LABELS[domain.severity];
        const plan = domain.plan;

        return (
          <View key={domain.key} style={[styles.domainCard, { borderColor: domain.color + '30' }]}>
            
            {/* Card Header */}
            <View style={styles.domainHeaderRow}>
              <View style={[styles.domainIcon, { backgroundColor: domain.color + '18' }]}>
                <Ionicons name={domain.icon} size={22} color={domain.color} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.domainLabel}>{domain.label}</Text>
                <Text style={styles.domainLabelEn}>{domain.labelEn}</Text>
              </View>
              <View style={[styles.severityBadge, { backgroundColor: sevInfo.color + '20' }]}>
                <Ionicons name={sevInfo.icon} size={14} color={sevInfo.color} />
                <Text style={[styles.severityText, { color: sevInfo.color }]}>{sevInfo.text}</Text>
              </View>
            </View>

            {/* Score Bar */}
            <View style={styles.scoreRow}>
              <Text style={styles.scoreText}>
                {domain.rawScore.toFixed(1)} <Text style={styles.scoreMax}>/ {domain.maxScore}</Text>
              </Text>
              <Text style={[styles.scorePct, { color: domain.color }]}>{domain.pct.toFixed(1)}%</Text>
            </View>
            <View style={styles.progressBg}>
              <View style={[styles.progressFill, { width: `${Math.min(100, Math.max(3, domain.pct))}%`, backgroundColor: domain.color }]} />
            </View>

            {/* Care Plan Content */}
            {plan ? (
              <View style={styles.planContent}>
                <Text style={styles.planTitle}>{plan.title}</Text>
                <Text style={styles.planDesc}>{plan.description}</Text>
                
                {plan.tips.map((tip, i) => (
                  <Text key={i} style={styles.tipItem}>{tip}</Text>
                ))}

                {/* CBT Reframing Module (Moderate only) */}
                {plan.showCBT && plan.cbtCase && (
                  <View style={styles.cbtSection}>
                    <Text style={styles.cbtHeader}>🧠 แบบฝึกหัดปรับเปลี่ยนความคิด (CBT)</Text>
                    <Text style={styles.cbtNeg}>{plan.cbtCase.neg}</Text>
                    <Ionicons name="arrow-down" size={20} color={COLORS.textMuted} style={{ alignSelf: 'center', marginVertical: 6 }} />
                    <Text style={styles.cbtPos}>{plan.cbtCase.pos}</Text>
                  </View>
                )}

                {/* Breathing Module (Moderate only) */}
                {plan.showBreathing && (
                  <View style={styles.breathingSection}>
                    <Text style={styles.breathingHeader}>🧘 ฝึกหายใจ 4-7-8 Somatic Breathing</Text>
                    <View style={styles.breathingCircleContainer}>
                      <Animated.View style={[styles.breathingCircle, { transform: [{ scale: scaleAnim }] }]}>
                        <Text style={styles.breathingPhaseText}>{breathPhase}</Text>
                        {breathTime > 0 && <Text style={styles.breathingTimer}>{breathTime}</Text>}
                      </Animated.View>
                    </View>
                    {!isBreathingActive ? (
                      <TouchableOpacity style={styles.btnBreathStart} onPress={startBreathing}>
                        <Text style={styles.btnBreathStartText}>เริ่มฝึกหายใจ</Text>
                      </TouchableOpacity>
                    ) : (
                      <TouchableOpacity style={styles.btnBreathStop} onPress={stopBreathing}>
                        <Text style={styles.btnBreathStopText}>หยุด / รีเซ็ต</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}

                {/* Hotline Module (Severe only) */}
                {plan.showHotline && (
                  <View style={styles.hotlineSection}>
                    <Text style={styles.hotlineTitle}>📞 สายด่วนสุขภาพจิต</Text>
                    <Text style={styles.hotlineNumber}>1323</Text>
                    <Text style={styles.hotlineSub}>กรมสุขภาพจิต โทรฟรี 24 ชม.</Text>
                    <TouchableOpacity style={styles.hotlineBtn} onPress={() => Linking.openURL('tel:1323')}>
                      <Text style={styles.hotlineBtnText}>โทร 1323 ทันที</Text>
                    </TouchableOpacity>
                    <Text style={styles.hotlineFooter}>คุณไม่ได้อยู่คนเดียว ❤️</Text>
                  </View>
                )}
              </View>
            ) : (
              <View style={styles.normalNotice}>
                <Ionicons name="checkmark-circle" size={20} color={COLORS.emerald} />
                <Text style={styles.normalNoticeText}>คะแนนอยู่ในเกณฑ์ปกติ ยอดเยี่ยมมาก! ดูแลตัวเองต่อไปนะคะ 🌟</Text>
              </View>
            )}
          </View>
        );
      })}

      {/* Navigation Button */}
      <TouchableOpacity style={styles.telemetryBtn} onPress={() => router.push('/telemetry')}>
        <Ionicons name="analytics-outline" size={20} color={COLORS.cyan} />
        <Text style={styles.telemetryBtnText}>กลับไปหน้า Telemetry Simulator ↺</Text>
      </TouchableOpacity>

    </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles ───
const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.bgBase },
  container: { flex: 1, backgroundColor: COLORS.bgBase },
  content: { padding: 16, paddingBottom: 110 },

  header: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4 },
  headerTitle: { fontSize: 22, fontWeight: '800', color: COLORS.textPrimary },
  headerSub: { fontSize: 12, color: COLORS.textSecondary, lineHeight: 18, marginBottom: 20 },

  domainCard: {
    backgroundColor: COLORS.bgElevated,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  domainHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  domainIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  domainLabel: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  domainLabelEn: { fontSize: 11, color: COLORS.textMuted },
  severityBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  severityText: { fontSize: 12, fontWeight: '700' },

  scoreRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  scoreText: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  scoreMax: { fontSize: 11, fontWeight: '400', color: COLORS.textMuted },
  scorePct: { fontSize: 14, fontWeight: '800' },

  progressBg: { height: 6, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 3, overflow: 'hidden', marginBottom: 14 },
  progressFill: { height: '100%', borderRadius: 3 },

  planContent: { marginTop: 4 },
  planTitle: { fontSize: 15, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 6 },
  planDesc: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 20, marginBottom: 12 },
  tipItem: { fontSize: 13, color: COLORS.textPrimary, lineHeight: 22, marginBottom: 4, paddingLeft: 4 },

  normalNotice: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8, backgroundColor: 'rgba(16,185,129,0.08)', padding: 12, borderRadius: 10 },
  normalNoticeText: { fontSize: 13, color: COLORS.emerald, flex: 1, lineHeight: 20 },

  // CBT Section
  cbtSection: { marginTop: 16, backgroundColor: COLORS.bgSurface, borderRadius: 12, padding: 14 },
  cbtHeader: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 10 },
  cbtNeg: { fontSize: 13, color: COLORS.rose, fontStyle: 'italic', lineHeight: 20 },
  cbtPos: { fontSize: 13, color: COLORS.emerald, fontStyle: 'italic', lineHeight: 20 },

  // Breathing Section
  breathingSection: { marginTop: 16, backgroundColor: COLORS.bgSurface, borderRadius: 12, padding: 14, alignItems: 'center' },
  breathingHeader: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 16, alignSelf: 'flex-start' },
  breathingCircleContainer: { width: 140, height: 140, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  breathingCircle: {
    width: 120, height: 120, borderRadius: 60,
    backgroundColor: 'rgba(0, 242, 254, 0.1)',
    borderWidth: 2, borderColor: COLORS.cyan,
    alignItems: 'center', justifyContent: 'center',
  },
  breathingPhaseText: { fontSize: 11, color: COLORS.cyan, fontWeight: '600', textAlign: 'center' },
  breathingTimer: { fontSize: 28, fontWeight: '900', color: COLORS.textPrimary, marginTop: 2 },
  btnBreathStart: { backgroundColor: COLORS.cyan, borderRadius: 12, paddingVertical: 12, paddingHorizontal: 24 },
  btnBreathStartText: { color: '#07090e', fontSize: 14, fontWeight: '800' },
  btnBreathStop: { backgroundColor: COLORS.rose, borderRadius: 12, paddingVertical: 12, paddingHorizontal: 24 },
  btnBreathStopText: { color: '#fff', fontSize: 14, fontWeight: '800' },

  // Hotline Section
  hotlineSection: { marginTop: 16, backgroundColor: 'rgba(244, 63, 94, 0.08)', borderRadius: 12, padding: 16, alignItems: 'center' },
  hotlineTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 8 },
  hotlineNumber: { fontSize: 36, fontWeight: '900', color: COLORS.rose, marginBottom: 4 },
  hotlineSub: { fontSize: 13, color: COLORS.textSecondary, marginBottom: 16 },
  hotlineBtn: { backgroundColor: COLORS.rose, paddingVertical: 14, paddingHorizontal: 32, borderRadius: 30, width: '100%', alignItems: 'center', marginBottom: 10 },
  hotlineBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  hotlineFooter: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '500' },

  // Navigation Button
  telemetryBtn: {
    backgroundColor: 'rgba(0, 242, 254, 0.08)',
    borderColor: 'rgba(0, 242, 254, 0.3)',
    borderWidth: 1, borderRadius: 14, paddingVertical: 16,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    marginTop: 8, marginBottom: 10,
  },
  telemetryBtnText: { color: COLORS.cyan, fontSize: 16, fontWeight: '800' },
});
