import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { AppNavigator } from './navigation/AppNavigator';
import { AuthProvider, useAuth } from './context/AuthContext';
import { BookingProvider } from './context/BookingContext';
import { useBookingUpdates } from './hooks/useBookingUpdates';

const BookingUpdatesHandler = () => {
  const { isAuthenticated } = useAuth();
  useBookingUpdates({ enabled: isAuthenticated });
  return null; // This component does not render anything
};

const App = () => {
  return (
    <AuthProvider>
      <BookingProvider>
        <NavigationContainer>
          <AppNavigator />
          <BookingUpdatesHandler />
        </NavigationContainer>
      </BookingProvider>
    </AuthProvider>
  );
};

export default App;