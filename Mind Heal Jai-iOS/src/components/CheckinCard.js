import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

const CheckinCard = ({ emoji, label, sublabel, modifier, isActive, onPress }) => {
  return (
    <TouchableOpacity 
      style={[styles.card, isActive && styles.cardActive]} 
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={styles.emoji}>{emoji}</Text>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.sublabel}>{sublabel}</Text>
      {modifier && (
        <View style={styles.modifierBadge}>
          <Text style={styles.modifierText}>{modifier}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#0e121b',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  cardActive: {
    backgroundColor: 'rgba(0, 242, 254, 0.1)',
    borderColor: '#00f2fe',
    shadowColor: '#00f2fe',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  emoji: {
    fontSize: 40,
    marginBottom: 8,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#f8fafc',
    marginBottom: 4,
    textAlign: 'center',
  },
  sublabel: {
    fontSize: 12,
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 8,
  },
  modifierBadge: {
    backgroundColor: '#151a26',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  modifierText: {
    fontSize: 10,
    color: '#94a3b8',
    fontWeight: '500',
  },
});

export default CheckinCard;
