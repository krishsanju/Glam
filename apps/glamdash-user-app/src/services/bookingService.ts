import apiClient from '../api/client';
import { Booking } from '../context/BookingContext';

interface Location {
  latitude: number;
  longitude: number;
}

export const createBooking = async (location: Location): Promise<Booking> => {
  try {
    const response = await apiClient.post('/bookings', { location });
    return response.data;
  } catch (error) {
    console.error('Failed to create booking:', error);
    throw error;
  }
};

export const getActiveBooking = async (): Promise<Booking | null> => {
  try {
    const response = await apiClient.get<Booking>('/bookings/me/active');
    return response.data;
  } catch (error) {
    // An error (like 404) might just mean no active booking, which is fine.
    console.log('Failed to get active booking or none exists:', error);
    return null;
  }
};