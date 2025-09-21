import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';

export default function AppliancesScreen() {
  const [customAppliances, setCustomAppliances] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newAppliance, setNewAppliance] = useState({ name: '', wattage: '' });

  const defaultAppliances = [
    { id: 1, name: 'Air Conditioner 1HP', wattage: 1200, type: 'default' },
    { id: 2, name: 'Air Conditioner 2HP', wattage: 2400, type: 'default' },
    { id: 3, name: 'Refrigerator', wattage: 150, type: 'default' },
    { id: 4, name: 'Electric Fan', wattage: 75, type: 'default' },
    { id: 5, name: 'Washing Machine', wattage: 800, type: 'default' },
  ];

  const addAppliance = () => {
    if (newAppliance.name && newAppliance.wattage) {
      const appliance = {
        id: Date.now(),
        name: newAppliance.name,
        wattage: parseInt(newAppliance.wattage),
        type: 'custom'
      };
      setCustomAppliances(prev => [...prev, appliance]);
      setNewAppliance({ name: '', wattage: '' });
      setShowAddForm(false);
    } else {
      Alert.alert('Error', 'Please fill in all fields');
    }
  };

  const deleteAppliance = (id) => {
    setCustomAppliances(prev => prev.filter(appliance => appliance.id !== id));
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Appliances</Text>
        <Text style={styles.subtitle}>Manage your appliances</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Default Appliances</Text>
        {defaultAppliances.map((appliance) => (
          <View key={appliance.id} style={styles.applianceItem}>
            <Text style={styles.applianceName}>{appliance.name}</Text>
            <Text style={styles.applianceWattage}>{appliance.wattage}W</Text>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Custom Appliances</Text>
          <TouchableOpacity 
            style={styles.addButton}
            onPress={() => setShowAddForm(!showAddForm)}
          >
            <Text style={styles.addButtonText}>+ Add</Text>
          </TouchableOpacity>
        </View>

        {showAddForm && (
          <View style={styles.addForm}>
            <TextInput
              style={styles.input}
              placeholder="Appliance name"
              value={newAppliance.name}
              onChangeText={(text) => setNewAppliance(prev => ({...prev, name: text}))}
            />
            <TextInput
              style={styles.input}
              placeholder="Wattage (e.g., 1200)"
              value={newAppliance.wattage}
              onChangeText={(text) => setNewAppliance(prev => ({...prev, wattage: text}))}
              keyboardType="numeric"
            />
            <View style={styles.formButtons}>
              <TouchableOpacity style={styles.saveButton} onPress={addAppliance}>
                <Text style={styles.saveButtonText}>Save</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.cancelButton} 
                onPress={() => setShowAddForm(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {customAppliances.map((appliance) => (
          <View key={appliance.id} style={styles.customApplianceItem}>
            <View style={styles.applianceInfo}>
              <Text style={styles.applianceName}>{appliance.name}</Text>
              <Text style={styles.applianceWattage}>{appliance.wattage}W</Text>
            </View>
            <TouchableOpacity 
              style={styles.deleteButton}
              onPress={() => deleteAppliance(appliance.id)}
            >
              <Text style={styles.deleteButtonText}>Delete</Text>
            </TouchableOpacity>
          </View>
        ))}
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
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
  },
  addButton: {
    backgroundColor: '#2563eb',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 6,
  },
  addButtonText: {
    color: 'white',
    fontWeight: '500',
  },
  applianceItem: {
    padding: 12,
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  customApplianceItem: {
    padding: 12,
    backgroundColor: '#eff6ff',
    borderRadius: 8,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  applianceInfo: {
    flex: 1,
  },
  applianceName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1f2937',
  },
  applianceWattage: {
    fontSize: 14,
    color: '#64748b',
  },
  deleteButton: {
    backgroundColor: '#dc2626',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  deleteButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '500',
  },
  addForm: {
    padding: 15,
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    marginBottom: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 6,
    padding: 12,
    marginBottom: 10,
    backgroundColor: 'white',
  },
  formButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#10b981',
    padding: 12,
    borderRadius: 6,
    alignItems: 'center',
  },
  saveButtonText: {
    color: 'white',
    fontWeight: '500',
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#6b7280',
    padding: 12,
    borderRadius: 6,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: 'white',
    fontWeight: '500',
  },
});