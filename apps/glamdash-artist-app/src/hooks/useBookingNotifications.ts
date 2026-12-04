import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../config';
import { BookingRequest } from '../context/BookingContext';

interface UseBookingNotificationsProps {
  enabled: boolean;
  onNewBooking: (bookingRequest: BookingRequest) => void;
}

export const useBookingNotifications = ({
  enabled,
  onNewBooking,
}: UseBookingNotificationsProps) => {
  const { userToken } = useAuth();
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!enabled || !userToken) {
      if (socketRef.current) {
        console.log('Disconnecting socket...');
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      return;
    }

    if (socketRef.current) {
      return; // Already connected
    }

    console.log('Connecting to WebSocket server...');
    const socket = io(API_URL, {
      auth: {
        token: userToken,
      },
      transports: ['websocket'], // Explicitly use websockets
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('WebSocket connected:', socket.id);
    });

    socket.on('disconnect', reason => {
      console.log('WebSocket disconnected:', reason);
      socketRef.current = null; // Allow reconnection on next render
    });

    socket.on('connect_error', error => {
      console.error('WebSocket connection error:', error.message);
    });

    socket.on('newBooking', (data: BookingRequest) => {
      console.log('New booking request received:', data);
      onNewBooking(data);
    });

    return () => {
      if (socket.connected) {
        console.log('Cleaning up socket connection.');
        socket.disconnect();
      }
      socketRef.current = null;
    };
  }, [enabled, userToken, onNewBooking]);
};