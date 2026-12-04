import React, { createContext, useState, useContext, useMemo } from 'react';
import { Booking } from '../types';

// This should match the structure sent from the backend for a new booking notification
export interface BookingRequest {
  booking: {
    id: string;
    userId: string;
    userLatitude: number;
    userLongitude: number;
    status: string;
    user: {
      firstName: string | null;
      lastName: string | null;
    };
  };
  travelTime: string;
}

interface BookingContextType {
  currentBookingRequest: BookingRequest | null;
  setCurrentBookingRequest: (request: BookingRequest | null) => void;
  clearBookingRequest: () => void;
  activeBooking: Booking | null;
  setActiveBooking: (booking: Booking | null) => void;
  isCheckingBooking: boolean;
  setIsCheckingBooking: (isLoading: boolean) => void;
}

const BookingContext = createContext<BookingContextType | undefined>(undefined);

export const BookingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentBookingRequest, setCurrentBookingRequest] = useState<BookingRequest | null>(null);
  const [activeBooking, setActiveBooking] = useState<Booking | null>(null);
  const [isCheckingBooking, setIsCheckingBooking] = useState(true);

  const bookingContextValue = useMemo(
    () => ({
      currentBookingRequest,
      setCurrentBookingRequest,
      clearBookingRequest: () => setCurrentBookingRequest(null),
      activeBooking,
      setActiveBooking,
      isCheckingBooking,
      setIsCheckingBooking,
    }),
    [currentBookingRequest, activeBooking, isCheckingBooking],
  );

  return (
    <BookingContext.Provider value={bookingContextValue}>
      {children}
    </BookingContext.Provider>
  );
};

export const useBooking = () => {
  const context = useContext(BookingContext);
  if (context === undefined) {
    throw new Error('useBooking must be used within a BookingProvider');
  }
  return context;
};