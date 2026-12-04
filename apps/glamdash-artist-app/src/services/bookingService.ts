import apiClient from '../api/client';
import { Booking } from '../types';

export const acceptBooking = async (bookingId: string): Promise<Booking> => {
  try {
    const response = await apiClient.post(`/bookings/${bookingId}/accept`);
    return response.data;
  } catch (error) {
    console.error('Failed to accept booking:', error);
    throw error;
  }
};

export const rejectBooking = async (bookingId: string) => {
  try {
    const response = await apiClient.post(`/bookings/${bookingId}/reject`);
    return response.data;
  } catch (error) {
    console.error('Failed to reject booking:', error);
    throw error;
  }
};

export const setArrived = async (bookingId: string): Promise<Booking> => {
  try {
    const response = await apiClient.post(`/bookings/${bookingId}/arrive`);
    return response.data;
  } catch (error) {
    console.error('Failed to set arrived status:', error);
    throw error;
  }
};

export const completeBooking = async (bookingId: string): Promise<Booking> => {
  try {
    const response = await apiClient.post(`/bookings/${bookingId}/complete`);
    return response.data;
  } catch (error) {
    console.error('Failed to complete booking:', error);
    throw error;
  }
};

export const getActiveBooking = async (): Promise<Booking | null> => {
  try {
    const response = await apiClient.get<Booking>('/bookings/artist/me/active');
    return response.data;
  } catch (error) {
    // An error (like 404) might just mean no active booking, which is fine.
    console.log('Failed to get active artist booking or none exists:', error);
    return null;
  }
};