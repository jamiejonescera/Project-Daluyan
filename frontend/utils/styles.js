import { StyleSheet } from 'react-native';

// Color palette for Daluyan
export const colors = {
  primary: '#2563eb',
  primaryLight: '#eff6ff',
  danger: '#dc2626',
  success: '#10b981',
  gray: '#6b7280',
  text: '#1f2937',
  textSecondary: '#64748b',
  background: '#f5f5f5',
  white: '#ffffff',
  gray100: '#f8fafc',
  gray200: '#e2e8f0',
};

export const homeStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    alignItems: 'center',
    padding: 20,
    backgroundColor: colors.white,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: colors.primary,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    marginTop: 5,
  },
  calculator: {
    margin: 20,
    padding: 20,
    backgroundColor: colors.white,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 15,
    color: colors.text,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    marginTop: 15,
    marginBottom: 10,
    color: colors.text,
  },
  
  // Appliance Selection Styles
  applianceOption: {
    padding: 12,
    marginVertical: 5,
    backgroundColor: colors.gray100,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedOption: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  applianceName: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text,
  },
  applianceWattage: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  
  // Hour Selection Styles
  hourSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  hourButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: colors.gray100,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.gray200,
  },
  selectedHour: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  hourText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
  },
  
  // Timer Styles
  timerSection: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 15,
  },
  timerButton: {
    flex: 1,
    backgroundColor: colors.success,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  stopButton: {
    backgroundColor: colors.danger,
  },
  timerButtonText: {
    color: colors.white,
    fontWeight: 'bold',
    fontSize: 16,
  },
  resetButton: {
    backgroundColor: colors.gray,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    minWidth: 80,
  },
  resetButtonText: {
    color: colors.white,
    fontWeight: 'bold',
  },
  timerStatus: {
    color: colors.success,
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: 10,
  },
  liveTimer: {
    backgroundColor: colors.primaryLight,
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
    alignItems: 'center',
  },
  liveTimerText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary,
  },
  liveCostText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.danger,
    marginTop: 5,
  },
  
  // Result Styles
  result: {
    marginTop: 20,
    padding: 15,
    backgroundColor: colors.gray100,
    borderRadius: 8,
    alignItems: 'center',
  },
  costText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.danger,
  },
  details: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 5,
  },
});