import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Platform, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

const PERMISSIONS = [
  {
    id: 'screentime',
    icon: 'time-outline',
    color: '#00f2fe',
    title: 'การใช้งานหน้าจอ',
    subtitle: 'Screen Time / Usage Access',
    description: 'เพื่อตรวจจับระยะเวลาการเล่นจอดึก\nและเวลาที่ใช้ในแอปโซเชียลมีเดีย',
  },
  {
    id: 'health',
    icon: 'fitness-outline',
    color: '#10b981',
    title: 'ข้อมูลสุขภาพ',
    subtitle: 'HealthKit / Health Connect',
    description: 'เพื่ออ่านข้อมูลคุณภาพการนอนหลับ\nและอัตราการเต้นของหัวใจ',
  },
  {
    id: 'notifications',
    icon: 'notifications-outline',
    color: '#f59e0b',
    title: 'การแจ้งเตือน',
    subtitle: 'Push Notifications',
    description: 'เพื่อส่งข้อความเตือนใจนุ่มนวล\nชวนทำ Check-in ประจำวัน',
  },
];

export default function PermissionsScreen() {
  const router = useRouter();
  const [granted, setGranted] = useState({});

  const handleGrant = async (permissionId) => {
    // In production, request real permissions here:
    // - HealthKit: expo-health (Apple HealthKit)
    // - Notifications: expo-notifications requestPermissionsAsync()
    // - Screen Time: requires native module / MDM profile
    
    // For demo, simulate permission grant
    if (Platform.OS === 'web') {
      // On web, just simulate
      setGranted(prev => ({ ...prev, [permissionId]: true }));
    } else {
      // On native, you would call real APIs here
      // For now, simulate
      setGranted(prev => ({ ...prev, [permissionId]: true }));
    }
  };

  const handleContinue = () => {
    router.push('/onboarding/BaselineScreen');
  };

  const grantedCount = Object.values(granted).filter(Boolean).length;
  const allGranted = grantedCount === PERMISSIONS.length;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.shieldCircle}>
            <Ionicons name="shield-checkmark" size={32} color="#10b981" />
          </View>
          <Text style={styles.title}>Privacy First</Text>
          <Text style={styles.subtitle}>ความเป็นส่วนตัวของคุณคือสิ่งสำคัญที่สุด</Text>
        </View>

        {/* Privacy Promise Card */}
        <View style={styles.promiseCard}>
          <View style={styles.promiseRow}>
            <Ionicons name="lock-closed" size={16} color="#00f2fe" />
            <Text style={styles.promiseText}>ข้อมูลทั้งหมดถูกประมวลผลอย่างปลอดภัยบนเครื่องของคุณ</Text>
          </View>
          <View style={styles.promiseRow}>
            <Ionicons name="eye-off" size={16} color="#00f2fe" />
            <Text style={styles.promiseText}>ไม่มีการอ่านข้อความแชตหรือส่งข้อมูลส่วนตัวออกนอกเครื่อง</Text>
          </View>
          <View style={styles.promiseRow}>
            <Ionicons name="trash-outline" size={16} color="#00f2fe" />
            <Text style={styles.promiseText}>คุณสามารถลบข้อมูลทั้งหมดได้ทุกเมื่อ</Text>
          </View>
        </View>

        {/* Permission Cards */}
        <View style={styles.permissionsList}>
          {PERMISSIONS.map((perm) => {
            const isGranted = granted[perm.id];
            return (
              <View key={perm.id} style={[styles.permCard, isGranted && styles.permCardGranted]}>
                <View style={styles.permCardLeft}>
                  <View style={[styles.permIconCircle, { backgroundColor: perm.color + '20' }]}>
                    <Ionicons name={perm.icon} size={22} color={perm.color} />
                  </View>
                  <View style={styles.permTextCol}>
                    <Text style={styles.permTitle}>{perm.title}</Text>
                    <Text style={styles.permSubtitle}>{perm.subtitle}</Text>
                    <Text style={styles.permDesc}>{perm.description}</Text>
                  </View>
                </View>
                <TouchableOpacity
                  style={[styles.grantButton, isGranted && styles.grantedButton]}
                  onPress={() => handleGrant(perm.id)}
                  disabled={isGranted}
                >
                  {isGranted ? (
                    <View style={styles.grantedBadge}>
                      <Ionicons name="checkmark-circle" size={18} color="#10b981" />
                      <Text style={styles.grantedBadgeText}>อนุญาตแล้ว</Text>
                    </View>
                  ) : (
                    <Text style={styles.grantButtonText}>อนุญาต</Text>
                  )}
                </TouchableOpacity>
              </View>
            );
          })}
        </View>

        {/* Continue Button */}
        <TouchableOpacity
          style={[styles.continueButton, !allGranted && styles.continueButtonDisabled]}
          onPress={handleContinue}
          disabled={!allGranted}
        >
          <Text style={[styles.continueText, !allGranted && styles.continueTextDisabled]}>
            {allGranted ? 'ดำเนินการต่อ' : `อนุญาตสิทธิ์ (${grantedCount}/${PERMISSIONS.length})`}
          </Text>
          <Ionicons name="arrow-forward" size={18} color={allGranted ? '#07090e' : '#475569'} />
        </TouchableOpacity>

        {!allGranted && (
          <Text style={styles.skipNote}>
            * กรุณากดอนุญาตสิทธิ์ให้ครบทั้ง 3 รายการเพื่อเข้าใช้งานแอปพลิเคชัน
          </Text>
        )}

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
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  shieldCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderWidth: 1.5,
    borderColor: 'rgba(16, 185, 129, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#f8fafc',
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 14,
    color: '#94a3b8',
    marginTop: 6,
  },
  promiseCard: {
    backgroundColor: 'rgba(0, 242, 254, 0.06)',
    borderColor: 'rgba(0, 242, 254, 0.15)',
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    gap: 10,
    marginBottom: 20,
  },
  promiseRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  promiseText: {
    color: '#cbd5e1',
    fontSize: 12,
    flex: 1,
    lineHeight: 18,
  },
  permissionsList: {
    gap: 12,
    flex: 1,
  },
  permCard: {
    backgroundColor: '#0e121b',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  permCardGranted: {
    borderColor: 'rgba(16, 185, 129, 0.3)',
    backgroundColor: 'rgba(16, 185, 129, 0.05)',
  },
  permCardLeft: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
    gap: 12,
  },
  permIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  permTextCol: {
    flex: 1,
  },
  permTitle: {
    color: '#f8fafc',
    fontSize: 14,
    fontWeight: '700',
  },
  permSubtitle: {
    color: '#94a3b8',
    fontSize: 11,
    marginTop: 1,
  },
  permDesc: {
    color: '#64748b',
    fontSize: 11,
    marginTop: 4,
    lineHeight: 16,
  },
  grantButton: {
    backgroundColor: 'rgba(0, 242, 254, 0.15)',
    borderColor: 'rgba(0, 242, 254, 0.4)',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginLeft: 8,
  },
  grantedButton: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  grantButtonText: {
    color: '#00f2fe',
    fontSize: 12,
    fontWeight: '700',
  },
  grantedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  grantedBadgeText: {
    color: '#10b981',
    fontSize: 12,
    fontWeight: '700',
  },
  continueButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#00f2fe',
    borderRadius: 14,
    paddingVertical: 15,
    marginTop: 16,
    marginBottom: 8,
  },
  continueButtonDisabled: {
    backgroundColor: '#1e293b',
    opacity: 0.7,
  },
  continueText: {
    color: '#07090e',
    fontSize: 16,
    fontWeight: '800',
  },
  continueTextDisabled: {
    color: '#64748b',
  },
  skipNote: {
    color: '#f43f5e',
    fontSize: 11,
    textAlign: 'center',
    marginBottom: 20,
    fontWeight: '500',
  },
});
