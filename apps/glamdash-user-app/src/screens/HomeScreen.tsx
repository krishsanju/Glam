import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ActivityIndicator, Text, Alert } from 'react-native';
import MapView, { PROVIDER_GOOGLE, Region } from 'react-native-maps';
import { StyledButton } from '../components/StyledButton';
import { useLocation } from '../hooks/useLocation';
import * as bookingService from '../services/bookingService';
import { useBooking } from '../context/BookingContext';
import { BookingStatusView } from '../components/BookingStatusView';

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
  const { activeBooking, setBooking } = useBooking();
  const [isBooking, setIsBooking] = useState(false);
  const [isFetchingBooking, setIsFetchingBooking] = useState(true);

  useEffect(() => {
    const fetchActiveBooking = async () => {
      const booking = await bookingService.getActiveBooking();
      if (booking) {
        setBooking(booking);
      }
      setIsFetchingBooking(false);
    };

    fetchActiveBooking();
  }, [setBooking]);

  const handleBookNow = async () => {
    if (!location) {
      await getCurrentLocation();
    }

    if (!location) {
      Alert.alert(
        'Location Error',
        locationError ||
          'Could not determine your location. Please ensure location services are enabled and permissions are granted.',
      );
      return;
    }

    setIsBooking(true);
    try {
      const newBooking = await bookingService.createBooking({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
      setBooking(newBooking);
    } catch (error) {
      Alert.alert(
        'Booking Failed',
        'Could not request a booking. Please try again.',
      );
      setBooking(null);
    } finally {
      setIsBooking(false);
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

  if (isFetchingBooking || (locationLoading && !location)) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Getting things ready...</Text>
      </View>
    );
  }

  if (activeBooking) {
    return <BookingStatusView />;
  }

  return (
    <View style={styles.container}>
      <MapView
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        region={getRegion()}
        showsUserLocation
        followsUserLocation
      />
      <View style={styles.buttonContainer}>
        <StyledButton
          title={isBooking ? 'Finding an artist...' : 'Book Now'}
          onPress={handleBookNow}
          loading={isBooking}
          disabled={isBooking || locationLoading}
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