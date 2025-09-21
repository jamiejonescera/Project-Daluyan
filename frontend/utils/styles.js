import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { calculateCost } from '@/utils/costCalculator';

export default function HomeScreen() {
  const [selectedAppliance, setSelectedAppliance] = useState('aircon_1hp');
  const [hours, setHours] = useState(8);
  const [isRunning, setIsRunning] = useState(false);

  const appliances = {
    aircon_1hp: { name: 'Air Conditioner 1HP', wattage: 1200 },
    refrigerator: { name: 'Refrigerator', wattage: 150 },
    electric_fan: { name: 'Electric Fan', wattage: 75 },
  };

  const calculation = calculateCost(appliances[selectedAppliance].wattage, hours);

  const startTimer = () => {
    setIsRunning(true);
  };

  const stopTimer = () => {
    setIsRunning(false);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>⚡ Daluyan</Text>
        <Text style={styles.subtitle}>Smart Electricity Cost Estimation</Text>
      </View>

      <View style={styles.calculator}>
        <Text style={styles.sectionTitle}>Calculate Cost</Text>
        
        <Text style={styles.label}>Selected Appliance:</Text>
        {Object.entries(appliances).map(([key, appliance]) => (
          <TouchableOpacity
            key={key}
            style={[
              styles.applianceOption,
              selectedAppliance === key && styles.selectedOption
            ]}
            onPress={() => setSelectedAppliance(key)}
          >
            <Text style={styles.applianceName}>{appliance.name}</Text>
            <Text style={styles.applianceWattage}>{appliance.wattage}W</Text>
          </TouchableOpacity>
        ))}

        <Text style={styles.label}>Hours: {hours}</Text>
        <View style={styles.hourSelector}>
          {[1, 2, 4, 6, 8, 12, 24].map((hour) => (
            <TouchableOpacity
              key={hour}
              style={[
                styles.hourButton,
                hours === hour && styles.selectedHour
              ]}
              onPress={() => setHours(hour)}
            >
              <Text style={styles.hourText}>{hour}h</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Live Tracking:</Text>
        <TouchableOpacity 
          style={[styles.timerButton, isRunning && styles.stopButton]} 
          onPress={isRunning ? stopTimer : startTimer}
        >
          <Text style={styles.timerButtonText}>
            {isRunning ? 'STOP' : 'START'} Timer
          </Text>
        </TouchableOpacity>

        {isRunning && (
          <Text style={styles.timerStatus}>Timer is running!</Text>
        )}

        <View style={styles.result}>
          <Text style={styles.costText}>₱{calculation.cost}</Text>
          <Text style={styles.details}>
            {calculation.kwhConsumed} kWh × ₱12.50 = ₱{calculation.cost}
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'white',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2563eb',
  },
  subtitle: {
    fontSize: 16,
    color: '#64748b',
    marginTop: 5,
  },
  calculator: {
    margin: 20,
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 15,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    marginTop: 15,
    marginBottom: 10,
  },
  applianceOption: {
    padding: 12,
    marginVertical: 5,
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedOption: {
    borderColor: '#2563eb',
    backgroundColor: '#eff6ff',
  },
  applianceName: {
    fontSize: 16,
    fontWeight: '500',
  },
  applianceWattage: {
    fontSize: 14,
    color: '#64748b',
  },
  hourSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  hourButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#f8fafc',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  selectedHour: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  hourText: {
    fontSize: 14,
    fontWeight: '500',
  },
  timerButton: {
    backgroundColor: '#10b981',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginVertical: 10,
  },
  stopButton: {
    backgroundColor: '#dc2626',
  },
  timerButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  timerStatus: {
    color: '#10b981',
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: 10,
  },
  result: {
    marginTop: 20,
    padding: 15,
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    alignItems: 'center',
  },
  costText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#dc2626',
  },
  details: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 5,
  },
});