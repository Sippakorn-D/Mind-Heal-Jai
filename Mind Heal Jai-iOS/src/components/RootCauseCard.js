import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const RootCauseCard = ({ culprit, breakdown }) => {
  return (
    <View style={styles.card}>
      <View style={styles.topSection}>
        <View style={styles.badgeRow}>
          <View style={styles.primaryBadge}>
            <Text style={styles.primaryBadgeText}>#1 Primary Culprit</Text>
          </View>
          <View style={styles.percentTag}>
            <Text style={styles.percentTagText}>{culprit.percent}%</Text>
          </View>
        </View>
        
        <Text style={styles.culpritTitle}>{culprit.name_th}</Text>
        <Text style={styles.narrative}>{culprit.narrative_th}</Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.bottomSection}>
        <Text style={styles.breakdownHeader}>Attribution Breakdown</Text>
        {breakdown.map((item, index) => (
          <View key={index} style={styles.breakdownItem}>
            <View style={styles.breakdownHeaderRow}>
              <Text style={styles.breakdownName}>{item.name_th}</Text>
              <Text style={styles.breakdownPercent}>{item.percent}%</Text>
            </View>
            <View style={styles.track}>
              <View 
                style={[
                  styles.fill, 
                  { width: `${item.percent}%`, backgroundColor: item.color || '#00f2fe' }
                ]} 
              />
            </View>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#151a26',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
  },
  topSection: {
    padding: 20,
    backgroundColor: '#0e121b',
  },
  badgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  primaryBadge: {
    backgroundColor: 'rgba(244, 63, 94, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(244, 63, 94, 0.3)',
  },
  primaryBadgeText: {
    color: '#f43f5e',
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  percentTag: {
    backgroundColor: '#151a26',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  percentTagText: {
    color: '#f8fafc',
    fontSize: 14,
    fontWeight: 'bold',
  },
  culpritTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#f8fafc',
    marginBottom: 8,
  },
  narrative: {
    fontSize: 14,
    color: '#94a3b8',
    lineHeight: 20,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  bottomSection: {
    padding: 20,
  },
  breakdownHeader: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748b',
    marginBottom: 16,
    textTransform: 'uppercase',
  },
  breakdownItem: {
    marginBottom: 12,
  },
  breakdownHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  breakdownName: {
    fontSize: 14,
    color: '#e2e8f0',
    fontWeight: '500',
  },
  breakdownPercent: {
    fontSize: 14,
    color: '#94a3b8',
  },
  track: {
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 2,
  },
});

export default RootCauseCard;
