import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { useBooking } from '../context/BookingContext';

export const BookingStatusView = () => {
  const { activeBooking, artistLocation } = useBooking();

  if (!activeBooking) {
    return (
      <View style={styles.container}>
        <ActivityIndicator />
      </View>
    );
  }

  const { status, artist, userLatitude, userLongitude } = activeBooking;

  const getStatusMessage = () => {
    const artistName = artist?.email || 'An artist'; // Using email as name isn't in schema
    switch (status) {
      case 'PENDING':
        return 'Finding an artist for you...';
      case 'ASSIGNED':
      case 'ACCEPTED':
        return `Artist ${artistName} has been assigned.`;
      case 'EN_ROUTE':
        return `Artist ${artistName} is on the way.`;
      case 'ARRIVED':
        return `Artist ${artistName} has arrived.`;
      case 'COMPLETED':
        return 'Your booking is complete! We hope you enjoyed the service.';
      case 'CANCELLED':
        return 'This booking was cancelled.';
      default:
        return 'Updating booking status...';
    }
  };

  const userRegion = {
    latitude: userLatitude,
    longitude: userLongitude,
    latitudeDelta: 0.02,
    longitudeDelta: 0.02,
  };

  const artistMarkerCoord = artistLocation || (artist?.latitude && artist?.longitude ? { latitude: artist.latitude, longitude: artist.longitude } : null);

  return (
    <View style={styles.container}>
      <MapView
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={userRegion}
        showsUserLocation
      >
        {artistMarkerCoord && (
          <Marker
            coordinate={artistMarkerCoord}
            title="Artist"
            pinColor="blue"
          />
        )}
      </MapView>
      <View style={styles.statusContainer}>
        <Text style={styles.statusText}>{getStatusMessage()}</Text>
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
  statusContainer: {
    position: 'absolute',
    bottom: 50,
    left: 20,
    right: 20,
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  statusText: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});