import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { LineChart, BarChart } from 'react-native-chart-kit';
import AsyncStorage from '@react-native-async-storage/async-storage';

const screenWidth = Dimensions.get("window").width;

export default function AnalyticsScreen() {
  const [usageHistory, setUsageHistory] = useState([]);
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    loadUsageData();
  }, []);

  const loadUsageData = async () => {
    try {
      const stored = await AsyncStorage.getItem('usageHistory');
      if (stored) {
        const history = JSON.parse(stored);
        setUsageHistory(history);
        generateAnalytics(history);
      }
    } catch (error) {
      console.log('Error loading analytics data:', error);
    }
  };

  const generateAnalytics = (history) => {
    if (history.length === 0) return;

    // Top 3 most expensive appliances
    const applianceCosts = {};
    history.forEach(session => {
      applianceCosts[session.appliance] = (applianceCosts[session.appliance] || 0) + session.cost;
    });
    
    const topAppliances = Object.entries(applianceCosts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3);

    // Daily costs for last 7 days
    const last7Days = [];
    const dailyCosts = {};
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toLocaleDateString();
      last7Days.push(dateStr);
      dailyCosts[dateStr] = 0;
    }

    history.forEach(session => {
      const sessionDate = new Date(session.timestamp).toLocaleDateString();
      if (dailyCosts.hasOwnProperty(sessionDate)) {
        dailyCosts[sessionDate] += session.cost;
      }
    });

    // Peak usage hours
    const hourlyUsage = {};
    history.forEach(session => {
      const hour = new Date(session.timestamp).getHours();
      hourlyUsage[hour] = (hourlyUsage[hour] || 0) + session.cost;
    });

    const peakHour = Object.entries(hourlyUsage)
      .sort(([,a], [,b]) => b - a)[0];

    setAnalytics({
      topAppliances,
      dailyCosts: last7Days.map(date => dailyCosts[date]),
      dailyLabels: last7Days.map(date => date.split('/')[1] + '/' + date.split('/')[0]),
      peakHour: peakHour ? `${peakHour[0]}:00` : 'N/A',
      totalSessions: history.length,
      totalCost: history.reduce((sum, session) => sum + session.cost, 0)
    });
  };

  if (!analytics) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Analytics</Text>
          <Text style={styles.subtitle}>No usage data yet. Start tracking to see insights!</Text>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Analytics</Text>
        <Text style={styles.subtitle}>Your electricity usage insights</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Weekly Cost Trend</Text>
        <LineChart
          data={{
            labels: analytics.dailyLabels,
            datasets: [{ data: analytics.dailyCosts }]
          }}
          width={screenWidth - 60}
          height={220}
          chartConfig={{
            backgroundColor: '#ffffff',
            backgroundGradientFrom: '#ffffff',
            backgroundGradientTo: '#ffffff',
            decimalPlaces: 1,
            color: (opacity = 1) => `rgba(37, 99, 235, ${opacity})`,
            style: { borderRadius: 16 }
          }}
          bezier
          style={styles.chart}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Top 3 Most Expensive Appliances</Text>
        {analytics.topAppliances.map(([appliance, cost], index) => (
          <View key={appliance} style={styles.applianceRank}>
            <View style={styles.rankBadge}>
              <Text style={styles.rankNumber}>{index + 1}</Text>
            </View>
            <View style={styles.applianceInfo}>
              <Text style={styles.applianceName}>{appliance}</Text>
              <Text style={styles.applianceCost}>₱{cost.toFixed(2)}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Usage Summary</Text>
        <View style={styles.summaryGrid}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryNumber}>{analytics.totalSessions}</Text>
            <Text style={styles.summaryLabel}>Total Sessions</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryNumber}>₱{analytics.totalCost.toFixed(0)}</Text>
            <Text style={styles.summaryLabel}>Total Cost</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryNumber}>{analytics.peakHour}</Text>
            <Text style={styles.summaryLabel}>Peak Hour</Text>
          </View>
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
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2563eb',
  },
  subtitle: {
    fontSize: 16,
    color: '#64748b',
    marginTop: 5,
  },
  section: {
    margin: 20,
    marginTop: 0,
    marginBottom: 10,
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15,
    color: '#1f2937',
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  applianceRank: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    padding: 12,
    backgroundColor: '#f8fafc',
    borderRadius: 8,
  },
  rankBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#2563eb',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
  },
  rankNumber: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  applianceInfo: {
    flex: 1,
  },
  applianceName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1f2937',
  },
  applianceCost: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#dc2626',
  },
  summaryGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    marginHorizontal: 5,
  },
  summaryNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2563eb',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 5,
  },
});