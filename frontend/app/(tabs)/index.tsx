import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { calculateCost } from '@/utils/costCalculator';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function HomeScreen() {
  const [selectedAppliance, setSelectedAppliance] = useState('aircon_1hp');
  const [hours, setHours] = useState(8);
  const [isRunning, setIsRunning] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [usageHistory, setUsageHistory] = useState([]);
  const [monthlyBudget, setMonthlyBudget] = useState(3000);

  const appliances = {
    aircon_1hp: { name: 'Air Conditioner 1HP', wattage: 1200 },
    aircon_2hp: { name: 'Air Conditioner 2HP', wattage: 2400 },
    refrigerator: { name: 'Refrigerator', wattage: 150 },
    electric_fan: { name: 'Electric Fan', wattage: 75 },
    washing_machine: { name: 'Washing Machine', wattage: 800 },
    microwave: { name: 'Microwave Oven', wattage: 1000 },
    rice_cooker: { name: 'Rice Cooker', wattage: 300 },
    tv_32inch: { name: '32" LED TV', wattage: 60 },
    water_heater: { name: 'Water Heater', wattage: 2500 },
    desktop_pc: { name: 'Desktop Computer', wattage: 200 },
  };

  // Timer effect
  useEffect(() => {
    let interval = null;
    if (isRunning && startTime) {
      interval = setInterval(() => {
        setElapsedTime(Date.now() - startTime);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, startTime]);

  // Load data on app start
  useEffect(() => {
    loadUsageHistory();
  }, []);

  const calculation = calculateCost(appliances[selectedAppliance].wattage, hours);

  const minutesElapsed = Math.floor(elapsedTime / (1000 * 60));
  const hoursElapsed = elapsedTime / (1000 * 60 * 60);
  const liveCost = hoursElapsed * (appliances[selectedAppliance].wattage / 1000) * 12.50;
  const totalSpentThisMonth = usageHistory.reduce((sum, session) => sum + session.cost, 0);
  const budgetProgress = (totalSpentThisMonth / monthlyBudget) * 100;
  const remainingBudget = monthlyBudget - totalSpentThisMonth;

  // Storage functions
  const loadUsageHistory = async () => {
    try {
      const stored = await AsyncStorage.getItem('usageHistory');
      if (stored) {
        setUsageHistory(JSON.parse(stored));
      }
    } catch (error) {
      console.log('Error loading usage history:', error);
    }
  };
  
  const saveUsageToStorage = async (newHistory) => {
    try {
      await AsyncStorage.setItem('usageHistory', JSON.stringify(newHistory));
    } catch (error) {
      console.log('Error saving usage history:', error);
    }
  };

  // Timer functions
  const startTimer = () => {
    setStartTime(Date.now());
    setIsRunning(true);
    setElapsedTime(0);
  };

  const stopTimer = () => {
    setIsRunning(false);
    saveSession();
  };

  const resetTimer = () => {
    setIsRunning(false);
    setStartTime(null);
    setElapsedTime(0);
  };

  const saveSession = () => {
    if (elapsedTime > 0) {
      const session = {
        id: Date.now(),
        appliance: appliances[selectedAppliance].name,
        wattage: appliances[selectedAppliance].wattage,
        duration: minutesElapsed,
        cost: parseFloat(liveCost.toFixed(2)),
        timestamp: new Date().toLocaleString(),
      };
      const newHistory = [session, ...usageHistory];
      setUsageHistory(newHistory);
      saveUsageToStorage(newHistory);
    }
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
        <View style={styles.timerSection}>
          <TouchableOpacity 
            style={[styles.timerButton, isRunning && styles.stopButton]} 
            onPress={isRunning ? stopTimer : startTimer}
          >
            <Text style={styles.timerButtonText}>
              {isRunning ? 'STOP' : 'START'} Timer
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.resetButton} onPress={resetTimer}>
            <Text style={styles.resetButtonText}>Reset</Text>
          </TouchableOpacity>
        </View>

        {isRunning && (
          <View style={styles.liveTimer}>
            <Text style={styles.timerStatus}>
              Running: {minutesElapsed} minutes
            </Text>
            <Text style={styles.liveCostText}>
              Live Cost: ₱{liveCost.toFixed(2)}
            </Text>
          </View>
        )}

        <View style={styles.result}>
          <Text style={styles.costText}>₱{calculation.cost}</Text>
          <Text style={styles.details}>
            {calculation.kwhConsumed} kWh × ₱12.50 = ₱{calculation.cost}
          </Text>
          <Text style={styles.details}>Estimated for {hours} hours</Text>
        </View>

        <View style={styles.budgetSection}>
          <Text style={styles.sectionTitle}>Monthly Budget</Text>
          <View style={styles.budgetProgress}>
            <Text style={styles.budgetText}>
              ₱{totalSpentThisMonth.toFixed(2)} / ₱{monthlyBudget}
            </Text>
            <Text style={styles.budgetPercentage}>
              {budgetProgress.toFixed(1)}% used
            </Text>
          </View>
          <Text style={styles.remainingBudget}>
            ₱{remainingBudget.toFixed(2)} remaining
          </Text>
        </View>

        {usageHistory.length > 0 && (
          <View style={styles.historySection}>
            <Text style={styles.sectionTitle}>Recent Usage</Text>
            {usageHistory.slice(0, 3).map((session) => (
              <View key={session.id} style={styles.historyItem}>
                <Text style={styles.historyAppliance}>{session.appliance}</Text>
                <Text style={styles.historyDetails}>
                  {session.duration} min • ₱{session.cost}
                </Text>
                <Text style={styles.historyTime}>{session.timestamp}</Text>
              </View>
            ))}
          </View>
        )}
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
  timerSection: {
    flexDirection: 'row',
    gap: 10,
    marginVertical: 10,
  },
  timerButton: {
    flex: 1,
    backgroundColor: '#10b981',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  stopButton: {
    backgroundColor: '#dc2626',
  },
  timerButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  resetButton: {
    backgroundColor: '#6b7280',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    minWidth: 80,
  },
  resetButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  liveTimer: {
    backgroundColor: '#eff6ff',
    padding: 12,
    borderRadius: 8,
    marginVertical: 10,
    alignItems: 'center',
  },
  timerStatus: {
    color: '#10b981',
    fontWeight: '500',
  },
  liveCostText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#dc2626',
    marginTop: 5,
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
  budgetSection: {
    marginTop: 20,
    padding: 15,
    backgroundColor: '#f0f9ff',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#2563eb',
  },
  budgetProgress: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 5,
  },
  budgetText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  budgetPercentage: {
    fontSize: 14,
    color: '#2563eb',
    fontWeight: '500',
  },
  remainingBudget: {
    fontSize: 14,
    color: '#059669',
    marginTop: 5,
  },
  historySection: {
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  historyItem: {
    backgroundColor: '#f8fafc',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  historyAppliance: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1f2937',
  },
  historyDetails: {
    fontSize: 14,
    color: '#dc2626',
    fontWeight: '500',
    marginTop: 2,
  },
  historyTime: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
});