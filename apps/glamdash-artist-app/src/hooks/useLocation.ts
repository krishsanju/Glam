import {useState, useEffect, useCallback} from 'react';
import {Alert, Platform, PermissionsAndroid} from 'react-native';
import Geolocation, {GeoPosition} from 'react-native-geolocation-service';

export const useLocation = () => {
  const [location, setLocation] = useState<GeoPosition | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const requestLocationPermission = useCallback(async (): Promise<boolean> => {
    if (Platform.OS === 'ios') {
      const status = await Geolocation.requestAuthorization('whenInUse');
      if (status === 'granted') {
        return true;
      } else {
        setError('Location permission denied.');
        Alert.alert('Permission Denied', 'Location permission is required to go online and receive jobs.');
        return false;
      }
    }

    if (Platform.OS === 'android') {
      try {
        const hasPermission = await PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        );
        if (hasPermission) {
          return true;
        }
        const status = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        );
        if (status === PermissionsAndroid.RESULTS.GRANTED) {
          return true;
        } else {
          setError('Location permission denied.');
          Alert.alert('Permission Denied', 'Location permission is required to go online and receive jobs.');
          return false;
        }
      } catch (err) {
        console.warn(err);
        return false;
      }
    }
    return false;
  }, []);

  const getCurrentLocation = useCallback(async () => {
    setLoading(true);
    setError(null);
    const hasPermission = await requestLocationPermission();
    if (!hasPermission) {
      setLoading(false);
      return;
    }

    Geolocation.getCurrentPosition(
      position => {
        setLocation(position);
        setLoading(false);
      },
      err => {
        setError(err.message);
        setLoading(false);
        Alert.alert('Could not get location', err.message);
      },
      {enableHighAccuracy: true, timeout: 15000, maximumAge: 10000},
    );
  }, [requestLocationPermission]);

  useEffect(() => {
    getCurrentLocation();
  }, [getCurrentLocation]);

  return {location, loading, error, getCurrentLocation};
};