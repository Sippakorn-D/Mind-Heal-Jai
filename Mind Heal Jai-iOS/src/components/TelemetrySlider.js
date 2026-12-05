import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';

const TelemetrySlider = ({ icon, iconColor, label, unit, value, min, max, step, onValueChange }) => {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.labelContainer}>
          <Ionicons name={icon} size={20} color={iconColor} style={styles.icon} />
          <Text style={styles.label}>{label}</Text>
        </View>
        <Text style={styles.valueText}>
          {value} <Text style={styles.unit}>{unit}</Text>
        </Text>
      </View>
      
      <Slider
        style={styles.slider}
        minimumValue={min}
        maximumValue={max}
        step={step}
        value={value}
        onValueChange={onValueChange}
        minimumTrackTintColor="#00f2fe"
        maximumTrackTintColor="rgba(255,255,255,0.1)"
        thumbTintColor="#00f2fe"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#0e121b',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    marginRight: 8,
  },
  label: {
    fontSize: 15,
    fontWeight: '500',
    color: '#f8fafc',
  },
  valueText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#00f2fe',
  },
  unit: {
    fontSize: 12,
    fontWeight: 'normal',
    color: '#64748b',
  },
  slider: {
    width: '100%',
    height: 40,
  },
});

export default TelemetrySlider;
