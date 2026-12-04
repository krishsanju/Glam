import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { useAuth } from '../context/AuthContext';
import { LoginScreen } from '../screens/LoginScreen';
import { SignUpScreen } from '../screens/SignUpScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { BookingRequestScreen } from '../screens/BookingRequestScreen';
import { useBooking } from '../context/BookingContext';
import { ActiveBookingScreen } from '../screens/ActiveBookingScreen';

export type RootStackParamList = {
  Home: undefined;
  Login: undefined;
  SignUp: undefined;
  BookingRequest: undefined; // No params needed as we use context
  ActiveBooking: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

const AuthStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="SignUp" component={SignUpScreen} />
  </Stack.Navigator>
);

const AppStack = ({ initialRouteName }: { initialRouteName: keyof RootStackParamList }) => (
  <Stack.Navigator initialRouteName={initialRouteName}>
    <Stack.Group>
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="ActiveBooking" component={ActiveBookingScreen} options={{ title: 'Active Booking' }}/>
    </Stack.Group>
    <Stack.Group screenOptions={{ presentation: 'modal', headerShown: false }}>
      <Stack.Screen name="BookingRequest" component={BookingRequestScreen} />
    </Stack.Group>
  </Stack.Navigator>
);

export const AppNavigator = () => {
  const { userToken, isLoading: isAuthLoading } = useAuth();
  const { activeBooking, isCheckingBooking } = useBooking();

  if (isAuthLoading || isCheckingBooking) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!userToken) {
    return <AuthStack />;
  }

  return <AppStack initialRouteName={activeBooking ? 'ActiveBooking' : 'Home'} />;
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});