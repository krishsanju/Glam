import apiClient from '../api/client';

export type BookingResponseStatus = 'ACCEPTED' | 'REJECTED';

export const respondToBooking = async (
  bookingId: string,
  status: BookingResponseStatus,
) => {
  try {
    const response = await apiClient.post(`/bookings/${bookingId}/respond`, {
      status,
    });
    return response.data;
  } catch (error) {
    console.error('Failed to respond to booking:', error);
    throw error;
  }
};