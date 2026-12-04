import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {useAuth} from '../context/AuthContext';
import {StyledButton} from '../components/StyledButton';

export const HomeScreen = () => {
  const {signOut} = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome to GlamDash!</Text>
      <Text style={styles.subtitle}>You are logged in.</Text>
      <StyledButton title="Logout" onPress={signOut} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 18,
    color: '#666',
    marginBottom: 20,
  },
});