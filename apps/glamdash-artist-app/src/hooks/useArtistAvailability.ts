import {useState, useEffect, useRef, useCallback} from 'react';
import {Alert, Platform, PermissionsAndroid} from 'react-native';
import Geolocation from 'react-native-geolocation-service';
import {updateArtistStatus} from '../services/artistService';

const LOCATION_UPDATE_INTERVAL = 30000; // 30 seconds

export const useArtistAvailability = () => {
  const [isOnline, setIsOnline] = useState(false);
  const [isToggling, setIsToggling] = useState(false);
  const intervalId = useRef<NodeJS.Timeout | null>(null);

  const stopLocationUpdates = useCallback(() => {
    if (intervalId.current) {
      clearInterval(intervalId.current);
      intervalId.current = null;
    }
  }, []);

  const sendLocationUpdate = useCallback(() => {
    Geolocation.getCurrentPosition(
      async position => {
        const {latitude, longitude} = position.coords;
        console.log('Sending location update:', {latitude, longitude});
        await updateArtistStatus({
          status: 'ONLINE',
          location: {latitude, longitude},
        });
      },
      error => {
        console.error('Error getting location for update:', error);
        // Optional: handle this error, maybe by toggling offline.
      },
      {enableHighAccuracy: true, timeout: 15000, maximumAge: 10000},
    );
  }, []);

  const startLocationUpdates = useCallback(() => {
    stopLocationUpdates(); // Ensure no multiple intervals are running
    sendLocationUpdate(); // Send immediate update
    intervalId.current = setInterval(sendLocationUpdate, LOCATION_UPDATE_INTERVAL);
  }, [sendLocationUpdate, stopLocationUpdates]);

  const requestLocationPermission = async (): Promise<boolean> => {
    if (Platform.OS === 'ios') {
      const status = await Geolocation.requestAuthorization('whenInUse');
      return status === 'granted';
    }

    if (Platform.OS === 'android') {
      const hasPermission = await PermissionsAndroid.check(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      );
      if (hasPermission) {
        return true;
      }
      const status = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      );
      return status === PermissionsAndroid.RESULTS.GRANTED;
    }
    return false;
  };

  const goOnline = async () => {
    setIsToggling(true);
    try {
      const hasPermission = await requestLocationPermission();
      if (hasPermission) {
        setIsOnline(true);
        startLocationUpdates();
      } else {
        Alert.alert(
          'Permission Denied',
          'Location permission is required to go online.',
        );
        setIsOnline(false); // Ensure state is consistent
      }
    } catch (error) {
      console.error('Error going online:', error);
      Alert.alert('Error', 'Could not go online. Please try again.');
      setIsOnline(false);
    } finally {
      setIsToggling(false);
    }
  };

  const goOffline = async () => {
    setIsToggling(true);
    try {
      stopLocationUpdates();
      await updateArtistStatus({status: 'OFFLINE'});
      setIsOnline(false);
    } catch (error) {
      console.error('Error going offline:', error);
      Alert.alert('Error', 'Could not go offline. Please try again.');
    } finally {
      setIsToggling(false);
    }
  };

  const toggleAvailability = (online: boolean) => {
    if (online) {
      goOnline();
    } else {
      goOffline();
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopLocationUpdates();
    };
  }, [stopLocationUpdates]);

  return {isOnline, toggleAvailability, isToggling};
};