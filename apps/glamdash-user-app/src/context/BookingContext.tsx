import React, { createContext, useState, useContext, useMemo, useCallback } from 'react';

// From prisma schema
type BookingStatus =
  | 'PENDING'
  | 'ASSIGNED'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'EN_ROUTE'
  | 'ARRIVED'
  | 'COMPLETED'
  | 'CANCELLED';

interface Artist {
  id: string;
  email: string;
  availabilityStatus: 'ONLINE' | 'OFFLINE';
  latitude?: number;
  longitude?: number;
}

export interface Booking {
  id: string;
  userId: string;
  artistId?: string;
  status: BookingStatus;
  userLatitude: number;
  userLongitude: number;
  artist?: Artist;
  createdAt: string;
  updatedAt: string;
}

interface ArtistLocation {
  latitude: number;
  longitude: number;
}

interface BookingContextType {
  activeBooking: Booking | null;
  artistLocation: ArtistLocation | null;
  setBooking: (booking: Booking | null) => void;
  updateBooking: (bookingUpdate: Partial<Booking>) => void;
  setArtistLocation: (location: ArtistLocation) => void;
  clearBooking: () => void;
}

const BookingContext = createContext<BookingContextType | undefined>(undefined);

export const BookingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeBooking, setActiveBooking] = useState<Booking | null>(null);
  const [artistLocation, setArtistLocation] = useState<ArtistLocation | null>(null);

  const setBooking = useCallback((booking: Booking | null) => {
    setActiveBooking(booking);
    if (booking?.artist?.latitude && booking?.artist?.longitude) {
      setArtistLocation({
        latitude: booking.artist.latitude,
        longitude: booking.artist.longitude,
      });
    }
    if (!booking) {
      setArtistLocation(null);
    }
  }, []);

  const clearBooking = useCallback(() => {
    setActiveBooking(null);
    setArtistLocation(null);
  }, []);

  const updateBooking = useCallback((bookingUpdate: Partial<Booking>) => {
    setActiveBooking(prev => (prev ? { ...prev, ...bookingUpdate } : null));
  }, []);

  const bookingContextValue = useMemo(
    () => ({
      activeBooking,
      artistLocation,
      setBooking,
      updateBooking,
      setArtistLocation,
      clearBooking,
    }),
    [activeBooking, artistLocation, setBooking, updateBooking, clearBooking],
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