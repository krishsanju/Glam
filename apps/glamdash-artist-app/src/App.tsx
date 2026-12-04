import React, { useEffect } from 'react';
import { NavigationContainer, useNavigation } from '@react-navigation/native';
import { AppNavigator, RootStackParamList } from './navigation/AppNavigator';
import { AuthProvider, useAuth } from './context/AuthContext';
import { BookingProvider, useBooking } from './context/BookingContext';
import { useBookingNotifications } from './hooks/useBookingNotifications';
import { StackNavigationProp } from '@react-navigation/stack';
import * as bookingService from './services/bookingService';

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

// A component to handle restoring booking state on app start
const BookingStateHandler = () => {
  const { isAuthenticated } = useAuth();
  const { setActiveBooking, setIsCheckingBooking, activeBooking } = useBooking();

  useEffect(() => {
    const checkActiveBooking = async () => {
      if (isAuthenticated && activeBooking === null) {
        try {
          const booking = await bookingService.getActiveBooking();
          setActiveBooking(booking);
        } catch (error) {
          console.error("Failed to fetch active booking", error);
          setActiveBooking(null);
        } finally {
          setIsCheckingBooking(false);
        }
      } else if (!isAuthenticated) {
        // If user logs out, ensure we are not in a checking state
        setIsCheckingBooking(false);
      }
    };

    checkActiveBooking();
  }, [isAuthenticated, setActiveBooking, setIsCheckingBooking, activeBooking]);

  return null;
};

const App = () => {
  return (
    <AuthProvider>
      <BookingProvider>
        <NavigationContainer>
          <BookingStateHandler />
          <AppNavigator />
          {/* NotificationHandler is placed here to have access to navigation and contexts */}
          <NotificationHandler />
        </NavigationContainer>
      </BookingProvider>
    </AuthProvider>
  );
};

export default App;