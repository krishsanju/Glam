import React, { createContext, useState, useContext, useMemo } from 'react';

// This should match the structure sent from the backend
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
}

const BookingContext = createContext<BookingContextType | undefined>(undefined);

export const BookingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentBookingRequest, setCurrentBookingRequest] = useState<BookingRequest | null>(null);

  const bookingContextValue = useMemo(
    () => ({
      currentBookingRequest,
      setCurrentBookingRequest,
      clearBookingRequest: () => setCurrentBookingRequest(null),
    }),
    [currentBookingRequest],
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