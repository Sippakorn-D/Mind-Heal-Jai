import React from 'react';
import { View, Text, StyleSheet, Platform, useWindowDimensions, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface WebFrameWrapperProps {
  children: React.ReactNode;
}

export default function WebFrameWrapper({ children }: WebFrameWrapperProps) {
  const { width, height } = useWindowDimensions();
  const isDesktopWeb = Platform.OS === 'web' && width > 768;

  if (!isDesktopWeb) {
    return <>{children}</>;
  }

  return (
    <View style={styles.webOuterContainer}>
      {/* Ambient Neon Background Orbs */}
      <View style={styles.glowCyan} />
      <View style={styles.glowPurple} />

      {/* Top Header Badge */}
      <View style={styles.topBadgeRow}>
        <View style={styles.badgePulse}>
          <Image
            source={require('../../assets/images/logo.png')}
            style={{ width: 18, height: 18, borderRadius: 5 }}
            resizeMode="contain"
          />
          <Text style={styles.badgeText}>Mind Heal JaI • Desktop Showcase Mode</Text>
        </View>
      </View>

      {/* Phone Frame Container */}
      <View style={[styles.phoneFrame, { height: Math.min(860, height * 0.92) }]}>
        
        {/* Phone Top Notch / Dynamic Island */}
        <View style={styles.notchContainer}>
          <View style={styles.dynamicIsland}>
            <View style={styles.cameraDot} />
            <View style={styles.speakerLine} />
          </View>
        </View>

        {/* Inner App Screen Viewport */}
        <View style={styles.innerAppViewport}>
          {children}
        </View>

        {/* Home Indicator Bar */}
        <View style={styles.homeIndicatorRow}>
          <View style={styles.homeIndicator} />
        </View>
      </View>

      {/* Bottom Subtitle Badge */}
      <Text style={styles.bottomFooterText}>
        Interactive Digital Biomarker & Mental Health Companion
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  webOuterContainer: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#030508',
    alignItems: 'center',
    justify: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  glowCyan: {
    position: 'absolute',
    width: 500,
    height: 500,
    borderRadius: 250,
    backgroundColor: 'rgba(0, 242, 254, 0.06)',
    top: -100,
    left: '15%',
    filter: 'blur(80px)' as any,
  },
  glowPurple: {
    position: 'absolute',
    width: 600,
    height: 600,
    borderRadius: 300,
    backgroundColor: 'rgba(139, 92, 246, 0.05)',
    bottom: -150,
    right: '15%',
    filter: 'blur(100px)' as any,
  },
  topBadgeRow: {
    marginBottom: 12,
    alignItems: 'center',
    zIndex: 10,
  },
  badgePulse: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(14, 18, 27, 0.85)',
    borderColor: 'rgba(0, 242, 254, 0.3)',
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
  },
  badgeText: {
    color: '#f8fafc',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  phoneFrame: {
    width: 420,
    backgroundColor: '#07090e',
    borderRadius: 44,
    borderColor: 'rgba(0, 242, 254, 0.25)',
    borderWidth: 2,
    boxShadow: '0 25px 60px -10px rgba(0, 0, 0, 0.9), 0 0 35px rgba(0, 242, 254, 0.12)',
    position: 'relative',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    zIndex: 5,
  },
  notchContainer: {
    width: '100%',
    height: 34,
    backgroundColor: '#07090e',
    alignItems: 'center',
    justify: 'center',
    zIndex: 100,
  },
  dynamicIsland: {
    width: 120,
    height: 24,
    backgroundColor: '#000',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justify: 'space-between',
    paddingHorizontal: 12,
  },
  cameraDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#1a1a2e',
  },
  speakerLine: {
    width: 40,
    height: 3,
    borderRadius: 2,
    backgroundColor: '#1a1a2e',
  },
  innerAppViewport: {
    flex: 1,
    width: '100%',
    backgroundColor: '#07090e',
    position: 'relative',
  },
  homeIndicatorRow: {
    height: 18,
    backgroundColor: '#07090e',
    alignItems: 'center',
    justify: 'center',
    zIndex: 100,
  },
  homeIndicator: {
    width: 130,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  bottomFooterText: {
    color: '#64748b',
    fontSize: 12,
    marginTop: 12,
    fontWeight: '500',
    zIndex: 10,
  },
});
