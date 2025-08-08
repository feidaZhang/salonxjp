/**
 * SalonX Tablet POS - Main Application Entry Point
 * iPad-optimized salon management system
 */

import React, { useEffect, useState } from "react";
import { StatusBar } from "expo-status-bar";
import { PaperProvider } from "react-native-paper";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

// Theme and styling
import { SalonXTabletTheme } from "./src/theme/tabletTheme";

// Services and utilities
import { salonXClient } from "./src/services/supabase";
import { initializeSecurity } from "./src/config/security.config";
import type { User, AuthChangeEvent, Session } from "@supabase/supabase-js";

// Main screens
import LoadingScreen from "./src/screens/LoadingScreen";
import AuthScreen from "./src/screens/AuthScreen";
import MainTabletNavigator from "./src/navigation/MainTabletNavigator";

/**
 * React Query client configuration
 * Optimized for tablet performance and offline support
 */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // 5 minutes cache for salon data
      staleTime: 5 * 60 * 1000,
      // Keep data in cache for 10 minutes
      gcTime: 10 * 60 * 1000,
      // Retry failed requests 3 times
      retry: 3,
      // Refetch on window focus (when app becomes active)
      refetchOnWindowFocus: true,
      // Don't refetch on reconnect (manual sync preferred)
      refetchOnReconnect: false,
    },
    mutations: {
      // Retry mutations once on failure
      retry: 1,
    },
  },
});

/**
 * Authentication state type
 */
type AuthState = "loading" | "authenticated" | "unauthenticated";

/**
 * Main App component with tablet optimization
 */
export default function App() {
  const [authState, _setAuthState] = useState<AuthState>("loading");
  const [user, _setUser] = useState<User | null>(null);
  const [salonId, _setSalonId] = useState<string | null>(null);

  // Initialize authentication state
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // Initialize security validation first
        initializeSecurity();

        const { user, salon_id } = await salonXClient.getCurrentUser();

        if (user && salon_id) {
          setUser(user);
          setSalonId(salon_id);
          setAuthState("authenticated");
        } else {
          setAuthState("unauthenticated");
        }
      } catch (error) {
        console.error("Auth initialization error:", error);
        setAuthState("unauthenticated");
      }
    };

    initializeAuth();

    // Listen for auth state changes
    const { data: authListener } =
      salonXClient.supabaseClient.auth.onAuthStateChange(
        async (event: AuthChangeEvent, session: Session | null) => {
          if (event === "SIGNED_IN" && session?.user) {
            const salon_id = session.user.user_metadata?.["salon_id"];
            if (salon_id) {
              setUser(session.user);
              setSalonId(salon_id);
              setAuthState("authenticated");
            } else {
              setAuthState("unauthenticated");
            }
          } else if (event === "SIGNED_OUT") {
            setUser(null);
            setSalonId(null);
            setAuthState("unauthenticated");
          }
        },
      );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  // Loading screen while determining auth state
  if (authState === "loading") {
    return (
      <PaperProvider theme={SalonXTabletTheme}>
        <SafeAreaProvider>
          <StatusBar
            style="light"
            backgroundColor={SalonXTabletTheme.colors.primary}
          />
          <LoadingScreen />
        </SafeAreaProvider>
      </PaperProvider>
    );
  }

  // Authentication required
  if (authState === "unauthenticated") {
    return (
      <PaperProvider theme={SalonXTabletTheme}>
        <SafeAreaProvider>
          <StatusBar
            style="light"
            backgroundColor={SalonXTabletTheme.colors.primary}
          />
          <AuthScreen onAuthSuccess={() => setAuthState("loading")} />
        </SafeAreaProvider>
      </PaperProvider>
    );
  }

  // Logout handler
  const handleLogout = async () => {
    try {
      await salonXClient.supabaseClient.auth.signOut();
      setUser(null);
      setSalonId(null);
      setAuthState("unauthenticated");
    } catch (error) {
      console.error("Logout error:", error);
      // Force logout on client side even if server call fails
      setUser(null);
      setSalonId(null);
      setAuthState("unauthenticated");
    }
  };

  // Main authenticated app - ensure user and salonId are not null
  if (user && salonId) {
    return (
      <QueryClientProvider client={queryClient}>
        <PaperProvider theme={SalonXTabletTheme}>
          <SafeAreaProvider>
            <GestureHandlerRootView style={{ flex: 1 }}>
              <StatusBar
                style="light"
                backgroundColor={SalonXTabletTheme.colors.primary}
              />
              <MainTabletNavigator
                user={user}
                salonId={salonId}
                onLogout={handleLogout}
              />
            </GestureHandlerRootView>
          </SafeAreaProvider>
        </PaperProvider>
      </QueryClientProvider>
    );
  }

  // Fallback to loading if authenticated but missing user/salonId data
  return (
    <PaperProvider theme={SalonXTabletTheme}>
      <SafeAreaProvider>
        <StatusBar
          style="light"
          backgroundColor={SalonXTabletTheme.colors.primary}
        />
        <LoadingScreen />
      </SafeAreaProvider>
    </PaperProvider>
  );
}
