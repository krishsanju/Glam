import apiClient from '../api/client';

interface Location {
  latitude: number;
  longitude: number;
}

export const createBooking = async (location: Location) => {
  try {
    const response = await apiClient.post('/bookings', {location});
    return response.data;
  } catch (error) {
    console.error('Failed to create booking:', error);
    throw error;
  }
};