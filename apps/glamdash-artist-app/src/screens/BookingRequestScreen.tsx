import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { useBooking } from '../context/BookingContext';
import { StyledButton } from '../components/StyledButton';
import * as bookingService from '../services/bookingService';
import { useNavigation } from '@react-navigation/native';

export const BookingRequestScreen = () => {
  const { currentBookingRequest, clearBookingRequest } = useBooking();
  const [isLoading, setIsLoading] = useState(false);
  const navigation = useNavigation();

  const handleResponse = async (status: 'ACCEPTED' | 'REJECTED') => {
    if (!currentBookingRequest) return;

    setIsLoading(true);
    try {
      await bookingService.respondToBooking(
        currentBookingRequest.booking.id,
        status,
      );
      // If accepted, navigate to a different screen in a future ticket (GLAM-17)
      // For now, just close the modal for both cases.
      clearBookingRequest();
      if (navigation.canGoBack()) {
        navigation.goBack();
      }
    } catch (error) {
      Alert.alert('Error', 'Could not respond to the booking. Please try again.');
      setIsLoading(false);
    }
  };

  if (!currentBookingRequest) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator />
        <Text>Waiting for booking details...</Text>
      </SafeAreaView>
    );
  }

  const { booking, travelTime } = currentBookingRequest;
  const userLocation = {
    latitude: booking.userLatitude,
    longitude: booking.userLongitude,
    latitudeDelta: 0.02,
    longitudeDelta: 0.02,
  };

  const clientName = booking.user.firstName || 'A client';

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>New Booking Request</Text>
      <Text style={styles.subtitle}>
        {clientName} is requesting a service.
      </Text>

      <View style={styles.mapContainer}>
        <MapView
          provider={PROVIDER_GOOGLE}
          style={styles.map}
          initialRegion={userLocation}
          showsUserLocation={true}>
          <Marker coordinate={userLocation} title="Client Location" />
        </MapView>
      </View>

      <View style={styles.detailsContainer}>
        <Text style={styles.detailText}>
          Estimated Travel Time: {travelTime}
        </Text>
      </View>

      <View style={styles.buttonContainer}>
        <StyledButton
          title="Reject"
          onPress={() => handleResponse('REJECTED')}
          disabled={isLoading}
          style={styles.rejectButton}
        />
        <StyledButton
          title="Accept"
          onPress={() => handleResponse('ACCEPTED')}
          loading={isLoading}
          style={styles.acceptButton}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 20,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 18,
    textAlign: 'center',
    color: '#666',
    marginBottom: 20,
  },
  mapContainer: {
    flex: 1,
    borderRadius: 15,
    overflow: 'hidden',
    marginHorizontal: 15,
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  detailsContainer: {
    padding: 20,
    alignItems: 'center',
  },
  detailText: {
    fontSize: 18,
    fontWeight: '500',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 15,
    paddingBottom: 20,
  },
  acceptButton: {
    flex: 1,
    marginLeft: 10,
  },
  rejectButton: {
    flex: 1,
    marginRight: 10,
    backgroundColor: '#8c8c8c',
  },
});