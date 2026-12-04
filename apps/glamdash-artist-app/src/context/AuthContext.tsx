import React, {createContext, useState, useEffect, useMemo, useContext} from 'react';
import * as tokenStorage from '../services/tokenStorage';
import * as authService from '../services/authService';

interface AuthContextType {
  userToken: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signIn: (data: authService.LoginData) => Promise<void>;
  signOut: () => void;
  signUp: (data: authService.RegisterData) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [userToken, setUserToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const bootstrapAsync = async () => {
      let token: string | null = null;
      try {
        token = await tokenStorage.getToken();
      } catch (e) {
        // Restoring token failed
        console.error('Failed to fetch the auth token from storage', e);
      }
      setUserToken(token);
      setIsLoading(false);
    };

    bootstrapAsync();
  }, []);

  const authContextValue = useMemo(
    () => ({
      signIn: async (data: authService.LoginData) => {
        setIsLoading(true);
        try {
          const {access_token} = await authService.login(data);
          await tokenStorage.saveToken(access_token);
          setUserToken(access_token);
        } catch (error) {
          console.error('Sign in failed', error);
          throw error; // Re-throw to be caught in the UI layer
        } finally {
          setIsLoading(false);
        }
      },
      signOut: async () => {
        setIsLoading(true);
        try {
          await tokenStorage.removeToken();
          setUserToken(null);
        } catch (error) {
          console.error('Sign out failed', error);
        } finally {
          setIsLoading(false);
        }
      },
      signUp: async (data: authService.RegisterData) => {
        setIsLoading(true);
        try {
          await authService.register(data);
          // Optional: automatically sign in after registration
          await authContextValue.signIn({email: data.email, password: data.password});
        } catch (error) {
          console.error('Sign up failed', error);
          throw error; // Re-throw to be caught in the UI layer
        } finally {
          setIsLoading(false);
        }
      },
      userToken,
      isLoading,
      isAuthenticated: !!userToken,
    }),
    [userToken, isLoading],
  );

  return (
    <AuthContext.Provider value={authContextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};