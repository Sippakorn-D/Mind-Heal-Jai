import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Platform, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { COLORS } from '../../src/theme/colors';

export default function WelcomeScreen() {
  const router = useRouter();

  const handleSignIn = (method) => {
    // In a production app, this would trigger real OAuth flows
    // For now, proceed to next onboarding step
    router.push('/onboarding/PermissionsScreen');
  };

  const handleSkip = () => {
    router.push('/onboarding/PermissionsScreen');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>

        {/* Ambient Glow */}
        <View style={styles.glowCyan} />
        <View style={styles.glowPurple} />

        {/* Logo & Brand */}
        <View style={styles.logoSection}>
          <View style={styles.logoCircle}>
            <Image
              source={require('../../assets/images/logo.png')}
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.appName}>Mind Heal JaI</Text>
          <Text style={styles.tagline}>Digital Biomarker Companion</Text>
          <Text style={styles.subtitle}>
            เครื่องมือ AI ที่ช่วยวิเคราะห์พฤติกรรมดิจิทัล{'\n'}
            เพื่อดูแลสุขภาพจิตของคุณอย่างตรงจุด
          </Text>
        </View>

        {/* Sign-in Buttons */}
        <View style={styles.buttonSection}>
          {/* Apple Sign-in */}
          <TouchableOpacity
            style={[styles.signInButton, styles.appleButton]}
            onPress={() => handleSignIn('apple')}
          >
            <Ionicons name="logo-apple" size={20} color="#fff" />
            <Text style={styles.signInText}>เข้าสู่ระบบด้วย Apple</Text>
          </TouchableOpacity>

          {/* Google Sign-in */}
          <TouchableOpacity
            style={[styles.signInButton, styles.googleButton]}
            onPress={() => handleSignIn('google')}
          >
            <Ionicons name="logo-google" size={20} color="#fff" />
            <Text style={styles.signInText}>เข้าสู่ระบบด้วย Google</Text>
          </TouchableOpacity>

          {/* Email Sign-in */}
          <TouchableOpacity
            style={[styles.signInButton, styles.emailButton]}
            onPress={() => handleSignIn('email')}
          >
            <Ionicons name="mail-outline" size={20} color="#00f2fe" />
            <Text style={[styles.signInText, { color: '#00f2fe' }]}>เข้าใช้งานด้วย Email</Text>
          </TouchableOpacity>
        </View>

        {/* Skip Link */}
        <TouchableOpacity style={styles.skipLink} onPress={handleSkip}>
          <Text style={styles.skipText}>ข้ามการลงทะเบียน (ใช้งานแบบไม่ระบุตัวตน)</Text>
        </TouchableOpacity>

        {/* Footer */}
        <Text style={styles.footer}>
          การเข้าสู่ระบบหมายความว่าคุณยอมรับ{'\n'}
          <Text style={styles.footerLink}>เงื่อนไขการใช้งาน</Text> และ <Text style={styles.footerLink}>นโยบายความเป็นส่วนตัว</Text>
        </Text>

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
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    position: 'relative',
    overflow: 'hidden',
  },
  glowCyan: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(0, 242, 254, 0.08)',
    top: -50,
    right: -80,
    ...(Platform.OS === 'web' ? { filter: 'blur(60px)' } : {}),
  },
  glowPurple: {
    position: 'absolute',
    width: 400,
    height: 400,
    borderRadius: 200,
    backgroundColor: 'rgba(139, 92, 246, 0.06)',
    bottom: -100,
    left: -120,
    ...(Platform.OS === 'web' ? { filter: 'blur(80px)' } : {}),
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: 48,
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 24,
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: 'rgba(0, 242, 254, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    overflow: 'hidden',
    shadowColor: '#00f2fe',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
  },
  logoImage: {
    width: 90,
    height: 90,
  },
  appName: {
    fontSize: 36,
    fontWeight: '800',
    color: '#f8fafc',
    letterSpacing: 1,
  },
  awardBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    borderColor: 'rgba(245, 158, 11, 0.3)',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginTop: 8,
  },
  awardText: {
    color: '#f59e0b',
    fontSize: 11,
    fontWeight: '700',
  },
  tagline: {
    fontSize: 14,
    color: '#94a3b8',
    marginTop: 12,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 13,
    color: '#64748b',
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 20,
  },
  buttonSection: {
    width: '100%',
    gap: 12,
    marginBottom: 20,
  },
  signInButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 15,
    borderRadius: 14,
    width: '100%',
  },
  appleButton: {
    backgroundColor: '#1c1c1e',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  googleButton: {
    backgroundColor: '#1a3a5c',
    borderWidth: 1,
    borderColor: 'rgba(66, 133, 244, 0.3)',
  },
  emailButton: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: 'rgba(0, 242, 254, 0.4)',
  },
  signInText: {
    color: '#f8fafc',
    fontSize: 15,
    fontWeight: '700',
  },
  skipLink: {
    paddingVertical: 12,
    marginBottom: 16,
  },
  skipText: {
    color: '#64748b',
    fontSize: 13,
    textDecorationLine: 'underline',
  },
  footer: {
    color: '#475569',
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 17,
  },
  footerLink: {
    color: '#00f2fe',
    textDecorationLine: 'underline',
  },
});
