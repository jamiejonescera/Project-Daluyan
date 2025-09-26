import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fetchCurrentMeralcoRate, saveRateToStorage, loadRateFromStorage } from '@/utils/rateService';
import { fetchCommonAppliances } from '@/utils/applianceDatabase';

export default function HomeScreen() {
  const [activeSessions, setActiveSessions] = useState({});
  const [usageHistory, setUsageHistory] = useState([]);
  const [monthlyBudget, setMonthlyBudget] = useState(3000);
  const [appliances, setAppliances] = useState([]);
  const [currentRate, setCurrentRate] = useState({
    rate: 0,
    source: "Loading...",
    isLive: false,
    status: 'loading'
  });

  // Load all data on app start
  useEffect(() => {
    loadUsageHistory();
    fetchElectricityRate();
    loadAppliances();
  }, []);

  // Multi-timer effect
  useEffect(() => {
    const intervals = {};
    
    Object.keys(activeSessions).forEach(applianceId => {
      if (activeSessions[applianceId].isRunning) {
        intervals[applianceId] = setInterval(() => {
          setActiveSessions(prev => ({
            ...prev,
            [applianceId]: {
              ...prev[applianceId],
              elapsedTime: Date.now() - prev[applianceId].startTime
            }
          }));
        }, 1000);
      }
    });

    return () => {
      Object.values(intervals).forEach(interval => clearInterval(interval));
    };
  }, [activeSessions]);

  const loadAppliances = async () => {
    const fetchedAppliances = await fetchCommonAppliances();
    setAppliances(fetchedAppliances);
  };

  const fetchElectricityRate = async () => {
    const cached = await loadRateFromStorage();
    if (cached) {
      setCurrentRate(cached);
    }
    
    const freshRate = await fetchCurrentMeralcoRate();
    setCurrentRate(freshRate);
    
    if (freshRate.status === 'success') {
      await saveRateToStorage(freshRate);
    }
  };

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

  const startAppliance = (applianceId) => {
    const appliance = appliances.find(a => a.id === applianceId);
    setActiveSessions(prev => ({
      ...prev,
      [applianceId]: {
        isRunning: true,
        startTime: Date.now(),
        elapsedTime: 0,
        appliance: appliance
      }
    }));
  };

  const stopAppliance = (applianceId) => {
    const session = activeSessions[applianceId];
    if (session && session.elapsedTime > 0) {
      saveSession(session);
    }
    
    setActiveSessions(prev => {
      const newSessions = { ...prev };
      delete newSessions[applianceId];
      return newSessions;
    });
  };

  const saveSession = (session) => {
    const minutesElapsed = Math.floor(session.elapsedTime / (1000 * 60));
    const hoursElapsed = session.elapsedTime / (1000 * 60 * 60);
    const cost = hoursElapsed * (session.appliance.wattage / 1000) * currentRate.rate;
    
    const sessionData = {
      id: Date.now() + Math.random(),
      appliance: session.appliance.name,
      wattage: session.appliance.wattage,
      duration: minutesElapsed,
      cost: parseFloat(cost.toFixed(2)),
      timestamp: new Date().toLocaleString(),
    };
    
    const newHistory = [sessionData, ...usageHistory];
    setUsageHistory(newHistory);
    saveUsageToStorage(newHistory);
  };

  const totalSpentThisMonth = usageHistory.reduce((sum, session) => sum + session.cost, 0);
  const budgetProgress = (totalSpentThisMonth / monthlyBudget) * 100;
  const remainingBudget = monthlyBudget - totalSpentThisMonth;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>⚡ Daluyan</Text>
        <Text style={styles.subtitle}>Smart Electricity Cost Estimation</Text>
        
        <View style={styles.rateDisplay}>
          <Text style={styles.rateText}>
            Current Rate: ₱{currentRate.rate}/kWh
            {currentRate.isLive && <Text style={styles.liveIndicator}> • LIVE</Text>}
          </Text>
          <Text style={styles.rateSource}>
            {currentRate.source} • Updated {currentRate.lastUpdated}
          </Text>
        </View>

        {Object.keys(activeSessions).length > 0 && (
          <View style={styles.totalCostDisplay}>
            <Text style={styles.totalCostLabel}>Currently Running:</Text>
            <Text style={styles.totalCostAmount}>
              ₱{Object.values(activeSessions).reduce((total, session) => {
                const hoursElapsed = session.elapsedTime / (1000 * 60 * 60);
                const cost = hoursElapsed * (session.appliance.wattage / 1000) * currentRate.rate;
                return total + cost;
              }, 0).toFixed(2)}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.calculator}>
        <Text style={styles.sectionTitle}>Track Appliances</Text>

        {appliances.map((appliance) => {
          const session = activeSessions[appliance.id];
          const isRunning = session?.isRunning || false;
          const elapsedTime = session?.elapsedTime || 0;
          const minutesElapsed = Math.floor(elapsedTime / (1000 * 60));
          const hoursElapsed = elapsedTime / (1000 * 60 * 60);
          const liveCost = hoursElapsed * (appliance.wattage / 1000) * currentRate.rate;

          return (
            <View key={appliance.id} style={styles.applianceCard}>
              <View style={styles.applianceHeader}>
                <View style={styles.applianceInfo}>
                  <Text style={styles.applianceName}>{appliance.name}</Text>
                  <Text style={styles.applianceWattage}>{appliance.wattage}W</Text>
                </View>
                
                <View style={styles.buttonContainer}>
                  <TouchableOpacity 
                    style={[styles.runButton, isRunning && styles.runButtonActive]}
                    onPress={() => startAppliance(appliance.id)}
                    disabled={isRunning}
                  >
                    <Text style={[styles.buttonText, isRunning && styles.buttonTextActive]}>
                      Run
                    </Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={[styles.stopButton, !isRunning && styles.stopButtonDisabled]}
                    onPress={() => stopAppliance(appliance.id)}
                    disabled={!isRunning}
                  >
                    <Text style={[styles.buttonText, !isRunning && styles.buttonTextDisabled]}>
                      Stop
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              {isRunning && (
                <View style={styles.runningStatus}>
                  <Text style={styles.statusText}>Running: {minutesElapsed} min</Text>
                  <Text style={styles.statusCost}>Cost: ₱{liveCost.toFixed(2)}</Text>
                </View>
              )}
            </View>
          );
        })}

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
  rateDisplay: {
    marginTop: 10,
    padding: 8,
    backgroundColor: '#f0f9ff',
    borderRadius: 6,
    alignItems: 'center',
  },
  rateText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1f2937',
  },
  liveIndicator: {
    color: '#10b981',
    fontSize: 12,
  },
  rateSource: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  totalCostDisplay: {
    marginTop: 10,
    padding: 12,
    backgroundColor: '#fef2f2',
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalCostLabel: {
    fontSize: 14,
    color: '#991b1b',
    fontWeight: '500',
  },
  totalCostAmount: {
    fontSize: 18,
    color: '#dc2626',
    fontWeight: 'bold',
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
    color: '#1f2937',
  },
  applianceCard: {
    marginBottom: 12,
    padding: 16,
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  applianceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  applianceInfo: {
    flex: 1,
  },
  applianceName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  applianceWattage: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 2,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  runButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#10b981',
    borderRadius: 20,
    minWidth: 60,
    alignItems: 'center',
  },
  runButtonActive: {
    backgroundColor: '#059669',
  },
  stopButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#dc2626',
    borderRadius: 20,
    minWidth: 60,
    alignItems: 'center',
  },
  stopButtonDisabled: {
    backgroundColor: '#d1d5db',
  },
  buttonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  buttonTextActive: {
    color: 'white',
  },
  buttonTextDisabled: {
    color: '#9ca3af',
  },
  runningStatus: {
    marginTop: 12,
    padding: 8,
    backgroundColor: '#eff6ff',
    borderRadius: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statusText: {
    color: '#2563eb',
    fontSize: 14,
    fontWeight: '500',
  },
  statusCost: {
    color: '#dc2626',
    fontSize: 14,
    fontWeight: 'bold',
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
});