import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  Linking,
  Platform,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { useBooking } from '../context/BookingContext';
import { StyledButton } from '../components/StyledButton';
import * as bookingService from '../services/bookingService';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';

type ActiveBookingScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'ActiveBooking'
>;

export const ActiveBookingScreen = () => {
  const { activeBooking, setActiveBooking } = useBooking();
  const [isArriving, setIsArriving] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const navigation = useNavigation<ActiveBookingScreenNavigationProp>();

  const handleArrived = async () => {
    if (!activeBooking) return;

    setIsArriving(true);
    try {
      const updatedBooking = await bookingService.setArrived(activeBooking.id);
      setActiveBooking(updatedBooking);
      Alert.alert('Status Updated', 'You have marked yourself as arrived.');
    } catch (error) {
      Alert.alert('Error', 'Could not update status. Please try again.');
    } finally {
      setIsArriving(false);
    }
  };

  const handleCompleteService = async () => {
    if (!activeBooking) return;

    setIsCompleting(true);
    try {
      await bookingService.completeBooking(activeBooking.id);
      Alert.alert(
        'Service Complete',
        'The booking has been marked as complete.',
      );
      setActiveBooking(null);
      navigation.reset({
        index: 0,
        routes: [{ name: 'Home' }],
      });
    } catch (error) {
      Alert.alert('Error', 'Could not complete the service. Please try again.');
    } finally {
      setIsCompleting(false);
    }
  };

  const openNavigation = () => {
    if (!activeBooking) return;
    const { userLatitude, userLongitude } = activeBooking;
    const scheme = Platform.select({ ios: 'maps:0,0?q=', android: 'geo:0,0?q=' });
    const latLng = `${userLatitude},${userLongitude}`;
    const label = 'Client Location';
    const url = Platform.select({
      ios: `${scheme}${label}@${latLng}`,
      android: `${scheme}${latLng}(${label})`,
    });

    if (url) {
      Linking.openURL(url);
    }
  };

  if (!activeBooking) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
        <Text>Loading booking details...</Text>
      </SafeAreaView>
    );
  }

  const { user, userLatitude, userLongitude, status } = activeBooking;
  const clientName = user.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : 'the client';

  const userLocation = {
    latitude: userLatitude,
    longitude: userLongitude,
    latitudeDelta: 0.02,
    longitudeDelta: 0.02,
  };

  const renderActionButton = () => {
    if (status === 'ARRIVED') {
      return (
        <StyledButton
          title="Complete Service"
          onPress={handleCompleteService}
          loading={isCompleting}
          disabled={isCompleting}
        />
      );
    }

    return (
      <StyledButton
        title="I Have Arrived"
        onPress={handleArrived}
        loading={isArriving}
        disabled={isArriving || status !== 'EN_ROUTE'}
      />
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.mapContainer}>
        <MapView
          provider={PROVIDER_GOOGLE}
          style={styles.map}
          initialRegion={userLocation}
          showsUserLocation={true}>
          <Marker coordinate={userLocation} title="Client Location" />
        </MapView>
      </View>

      <View style={styles.detailsPanel}>
        <Text style={styles.title}>
          {status === 'ARRIVED' ? `Servicing ${clientName}` : `En Route to ${clientName}`}
        </Text>
        <Text style={styles.addressText}>
          {status === 'ARRIVED'
            ? 'Service is in progress. Mark as complete when finished.'
            : "Navigate to the client's location."}
        </Text>

        <StyledButton
          title="Open in Maps"
          onPress={openNavigation}
          style={styles.navButton}
          disabled={status === 'ARRIVED'}
        />

        {renderActionButton()}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapContainer: {
    flex: 2,
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  detailsPanel: {
    flex: 1,
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    backgroundColor: 'white',
    marginTop: -20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  addressText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
  },
  navButton: {
    backgroundColor: '#007AFF', // A different color for navigation
  },
  disabledButton: {
    backgroundColor: '#cccccc',
  },
});