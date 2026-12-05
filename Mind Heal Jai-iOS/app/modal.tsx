import { ScrollView, View, Text, StyleSheet, Linking, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function ModalScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Logo & Brand */}
      <View style={styles.brandSection}>
        <View style={styles.logoCircle}>
          <Image
            source={require('../assets/images/logo.png')}
            style={styles.logoImage}
            resizeMode="contain"
          />
        </View>
        <Text style={styles.brandTitle}>Mind Heal JaI</Text>
        <Text style={styles.brandSubtitle}>Digital Biomarker Mental Health Companion</Text>
        <View style={styles.versionBadge}>
          <Text style={styles.versionText}>v1.0.0 · Production Edition</Text>
        </View>
      </View>

      {/* What is Mind Heal JaI */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>🧠 Mind Heal JaI คืออะไร?</Text>
        <Text style={styles.cardText}>
          Mind Heal JaI เป็นเครื่องมือสกรีนนิ่งสุขภาพจิตเบื้องต้น ที่ใช้ Digital Biomarkers จากพฤติกรรมการใช้โทรศัพท์มือถือ
          มาวิเคราะห์ความเสี่ยงด้านสุขภาพจิตผ่าน AI/ML Models
        </Text>
      </View>

      {/* 5 Dimensions */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>📊 5 มิติทางจิตวิทยาและอารมณ์</Text>
        {[
          { icon: 'warning', color: '#f43f5e', label: 'ความเครียดสะสม — ภาวะความเครียดสะสมต่อเนื่อง' },
          { icon: 'chatbubbles', color: '#8b5cf6', label: 'การถูกทำร้ายจิตใจ — การเผชิญคำพูดเชิงลบ' },
          { icon: 'thumbs-up', color: '#f59e0b', label: 'การถูกให้โดดเดียว — ความรู้สึกไม่ได้รับการยอมรับ' },
          { icon: 'people', color: '#00f2fe', label: 'การด้อยคุณค่าของตัวเอง — ความรู้สึกไม่ดีพอ' },
          { icon: 'moon', color: '#6366f1', label: 'การพักผ่อนและนอนไม่เพียงพอ — การนอนหลับไม่สนิท' },
        ].map((item, i) => (
          <View key={i} style={styles.dimensionRow}>
            <View style={[styles.dimIcon, { backgroundColor: item.color + '20' }]}>
              <Ionicons name={item.icon} size={18} color={item.color} />
            </View>
            <Text style={styles.dimText}>{item.label}</Text>
          </View>
        ))}
      </View>

      {/* Clinical Scales */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>🏥 Clinical Scales</Text>
        <Text style={styles.cardText}>
          • PHQ-9 (Patient Health Questionnaire) — ภาวะซึมเศร้า{'\n'}
          • ST-5 (Stress Test) — ระดับความเครียด{'\n'}
          • GAD-7 (Generalized Anxiety Disorder) — วิตกกังวล{'\n'}
          • Burnout Index — ภาวะหมดไฟ{'\n'}
          • Sleep Disruption — วงจรการนอนหลับ
        </Text>
      </View>

      {/* Privacy */}
      <View style={[styles.card, styles.privacyCard]}>
        <Ionicons name="shield-checkmark" size={28} color="#10b981" />
        <Text style={[styles.cardTitle, { marginTop: 8 }]}>🔒 Privacy-First Architecture</Text>
        <Text style={styles.cardText}>
          การวิเคราะห์ทั้งหมดดำเนินการอย่างปลอดภัย ไม่มีข้อมูลส่วนบุคคลถูกส่งออกจากเครื่อง
          เป็นไปตาม PDPA & HIPAA Guidelines
        </Text>
      </View>

      {/* Disclaimer */}
      <View style={[styles.card, styles.disclaimerCard]}>
        <Text style={styles.disclaimerTitle}>⚠️ ข้อจำกัดความรับผิดชอบ</Text>
        <Text style={styles.disclaimerText}>
          Mind Heal JaI เป็นเครื่องมือคัดกรองเบื้องต้นเท่านั้น ไม่ใช่เครื่องมือวินิจฉัยทางการแพทย์
          หากคุณรู้สึกว่าต้องการความช่วยเหลือ กรุณาปรึกษาแพทย์ หรือโทรสายด่วนสุขภาพจิต
        </Text>
        <TouchableOpacity
          style={styles.hotlineBtn}
          onPress={() => Linking.openURL('tel:1323')}
        >
          <Ionicons name="call" size={20} color="#fff" />
          <Text style={styles.hotlineBtnText}>โทร 1323 ทันที</Text>
        </TouchableOpacity>
      </View>

      {/* Credits */}
      <View style={styles.credits}>
        <Text style={styles.creditsText}>Mind Heal JaI Companion</Text>
        <Text style={styles.creditsText}>Powered by Random Forest & HistGradientBoosting</Text>
        <Text style={styles.creditsText}>R² ≈ 0.897 · Accuracy ≈ 90.93%</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#07090e',
  },
  content: {
    padding: 20,
    paddingBottom: 60,
  },
  brandSection: {
    alignItems: 'center',
    marginBottom: 28,
  },
  logoCircle: {
    width: 90,
    height: 90,
    borderRadius: 22,
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: 'rgba(0,242,254,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    overflow: 'hidden',
  },
  logoImage: {
    width: 80,
    height: 80,
  },
  brandTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#f8fafc',
    letterSpacing: -0.5,
  },
  brandSubtitle: {
    fontSize: 13,
    color: '#94a3b8',
    marginTop: 4,
  },
  versionBadge: {
    marginTop: 10,
    backgroundColor: 'rgba(0,242,254,0.1)',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(0,242,254,0.2)',
  },
  versionText: {
    color: '#00f2fe',
    fontSize: 12,
    fontWeight: '600',
  },
  card: {
    backgroundColor: '#0e121b',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    padding: 18,
    marginBottom: 14,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#f8fafc',
    marginBottom: 10,
  },
  cardText: {
    fontSize: 13,
    color: '#94a3b8',
    lineHeight: 20,
  },
  dimensionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },
  dimIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dimText: {
    fontSize: 13,
    color: '#cbd5e1',
    flex: 1,
  },
  privacyCard: {
    borderColor: 'rgba(16,185,129,0.3)',
    backgroundColor: 'rgba(16,185,129,0.05)',
  },
  disclaimerCard: {
    borderColor: 'rgba(244,63,94,0.3)',
    backgroundColor: 'rgba(244,63,94,0.05)',
  },
  disclaimerTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#f43f5e',
    marginBottom: 8,
  },
  disclaimerText: {
    fontSize: 12,
    color: '#94a3b8',
    lineHeight: 18,
    marginBottom: 14,
  },
  hotlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f43f5e',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  hotlineBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  credits: {
    alignItems: 'center',
    marginTop: 10,
    gap: 4,
  },
  creditsText: {
    fontSize: 11,
    color: '#64748b',
  },
});
