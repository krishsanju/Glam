import apiClient from '../api/client';

export type AvailabilityStatus = 'ONLINE' | 'OFFLINE';

interface Location {
  latitude: number;
  longitude: number;
}

interface UpdateStatusPayload {
  status: AvailabilityStatus;
  location?: Location;
}

export const updateArtistStatus = async (payload: UpdateStatusPayload) => {
  try {
    const response = await apiClient.put('/artists/me/status', payload);
    return response.data;
  } catch (error) {
    console.error('Failed to update artist status:', error);
    throw error;
  }
};