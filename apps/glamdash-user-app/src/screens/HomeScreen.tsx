import React, {useState} from 'react';
import {View, StyleSheet, ActivityIndicator, Text, Alert} from 'react-native';
import MapView, {PROVIDER_GOOGLE, Region} from 'react-native-maps';
import {StyledButton} from '../components/StyledButton';
import {useLocation} from '../hooks/useLocation';
import * as bookingService from '../services/bookingService';

type BookingStatus = 'idle' | 'searching' | 'error';

// Default region for when location is not yet available
const DEFAULT_REGION: Region = {
  latitude: 37.78825,
  longitude: -122.4324,
  latitudeDelta: 0.0922,
  longitudeDelta: 0.0421,
};

export const HomeScreen = () => {
  const {
    location,
    loading: locationLoading,
    error: locationError,
    getCurrentLocation,
  } = useLocation();
  const [bookingStatus, setBookingStatus] = useState<BookingStatus>('idle');

  const handleBookNow = async () => {
    // Refresh location to get the most current one for booking
    await getCurrentLocation();

    if (!location) {
      Alert.alert(
        'Location Error',
        locationError ||
          'Could not determine your location. Please ensure location services are enabled and permissions are granted.',
      );
      return;
    }

    setBookingStatus('searching');
    try {
      const booking = await bookingService.createBooking({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
      console.log('Booking created:', booking);
      // The requirement is to show 'Finding an artist...'. The API call already returns,
      // and the matching is async. So we stay in this state until we get an update
      // (which will be handled in a future ticket, e.g., GLAM-16).
    } catch (error) {
      Alert.alert(
        'Booking Failed',
        'Could not request a booking. Please try again.',
      );
      setBookingStatus('error');
      // Reset to idle after showing error
      setTimeout(() => setBookingStatus('idle'), 2000);
    }
  };

  const getRegion = (): Region => {
    if (location) {
      return {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      };
    }
    return DEFAULT_REGION;
  };

  return (
    <View style={styles.container}>
      {locationLoading && !location ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" />
          <Text style={styles.loadingText}>Getting your location...</Text>
        </View>
      ) : (
        <MapView
          provider={PROVIDER_GOOGLE}
          style={styles.map}
          region={getRegion()}
          showsUserLocation
          followsUserLocation
        />
      )}
      <View style={styles.buttonContainer}>
        <StyledButton
          title={
            bookingStatus === 'searching' ? 'Finding an artist...' : 'Book Now'
          }
          onPress={handleBookNow}
          loading={bookingStatus === 'searching'}
          disabled={bookingStatus === 'searching' || locationLoading}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 50,
    left: 20,
    right: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
  },
});