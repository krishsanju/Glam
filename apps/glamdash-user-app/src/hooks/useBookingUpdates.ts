import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';
import { useBooking, Booking } from '../context/BookingContext';
import { API_URL } from '../config';

interface UseBookingUpdatesProps {
  enabled: boolean;
}

interface ArtistLocationUpdate {
  bookingId: string;
  location: {
    latitude: number;
    longitude: number;
  };
}

export const useBookingUpdates = ({ enabled }: UseBookingUpdatesProps) => {
  const { userToken } = useAuth();
  const { setBooking, setArtistLocation, clearBooking, activeBooking } = useBooking();
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!enabled || !userToken) {
      if (socketRef.current) {
        console.log('Disconnecting booking updates socket...');
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      return;
    }

    if (socketRef.current) {
      return; // Already connected
    }

    console.log('Connecting to WebSocket server for booking updates...');
    const socket = io(API_URL, {
      auth: {
        token: userToken,
      },
      query: {
        clientType: 'user',
      },
      transports: ['websocket'],
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('Booking updates WebSocket connected:', socket.id);
    });

    socket.on('disconnect', reason => {
      console.log('Booking updates WebSocket disconnected:', reason);
      socketRef.current = null;
    });

    socket.on('connect_error', error => {
      console.error('Booking updates WebSocket connection error:', error.message);
    });

    socket.on('booking:assigned', (data: Booking) => {
      console.log('Booking assigned:', data);
      setBooking(data);
    });

    socket.on('booking:updated', (data: Booking) => {
      console.log('Booking updated:', data);
      if (data.status === 'COMPLETED' || data.status === 'CANCELLED') {
        // Clear booking from state after a delay to show final status
        setTimeout(() => {
          clearBooking();
        }, 5000);
      }
      setBooking(data);
    });

    socket.on('artist:location', (data: ArtistLocationUpdate) => {
      if (activeBooking && activeBooking.id === data.bookingId) {
        console.log('Artist location updated:', data.location);
        setArtistLocation(data.location);
      }
    });

    return () => {
      if (socket.connected) {
        console.log('Cleaning up booking updates socket connection.');
        socket.disconnect();
      }
      socketRef.current = null;
    };
  }, [enabled, userToken, setBooking, setArtistLocation, clearBooking, activeBooking]);
};