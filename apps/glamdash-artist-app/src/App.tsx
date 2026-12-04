import React from 'react';
import { NavigationContainer, useNavigation } from '@react-navigation/native';
import { AppNavigator, RootStackParamList } from './navigation/AppNavigator';
import { AuthProvider, useAuth } from './context/AuthContext';
import { BookingProvider, useBooking } from './context/BookingContext';
import { useBookingNotifications } from './hooks/useBookingNotifications';
import { StackNavigationProp } from '@react-navigation/stack';

// A component to handle side-effects like notifications
const NotificationHandler = () => {
  const { isAuthenticated } = useAuth();
  const { setCurrentBookingRequest } = useBooking();
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

  useBookingNotifications({
    enabled: isAuthenticated,
    onNewBooking: bookingRequest => {
      setCurrentBookingRequest(bookingRequest);
      navigation.navigate('BookingRequest');
    },
  });

  return null; // This component does not render anything
};

const App = () => {
  return (
    <AuthProvider>
      <BookingProvider>
        <NavigationContainer>
          <AppNavigator />
          {/* NotificationHandler is placed here to have access to navigation and contexts */}
          <NotificationHandler />
        </NavigationContainer>
      </BookingProvider>
    </AuthProvider>
  );
};

export default App;