import React from 'react';
import {View, Text, StyleSheet, Switch} from 'react-native';
import {useAuth} from '../context/AuthContext';
import {StyledButton} from '../components/StyledButton';
import {useArtistAvailability} from '../hooks/useArtistAvailability';

export const HomeScreen = () => {
  const {signOut} = useAuth();
  const {isOnline, toggleAvailability, isToggling} = useArtistAvailability();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome, Artist!</Text>
      <Text style={styles.subtitle}>You are currently {isOnline ? 'Online' : 'Offline'}.</Text>

      <View style={styles.toggleContainer}>
        <Text style={styles.toggleLabel}>Go {isOnline ? 'Offline' : 'Online'}</Text>
        <Switch
          trackColor={{false: '#767577', true: '#81b0ff'}}
          thumbColor={isOnline ? '#e5007a' : '#f4f3f4'}
          ios_backgroundColor="#3e3e3e"
          onValueChange={toggleAvailability}
          value={isOnline}
          disabled={isToggling}
        />
      </View>

      <StyledButton title="Logout" onPress={signOut} style={styles.logoutButton} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 18,
    color: '#666',
    marginBottom: 40,
  },
  toggleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 40,
    padding: 10,
    backgroundColor: '#fff',
    borderRadius: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
  },
  toggleLabel: {
    fontSize: 18,
    marginRight: 15,
  },
  logoutButton: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
  }
});