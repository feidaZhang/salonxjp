/**
 * Real-time Appointments Hook for SalonX Tablet
 *
 * Comprehensive real-time sync system for appointment calendar views with:
 * - Supabase Realtime subscriptions with automatic multi-tenant isolation
 * - Optimistic updates for immediate UI feedback
 * - Automatic reconnection on network issues
 * - Offline-to-online sync support
 * - Efficient state updates without full re-renders
 * - Japanese cultural compliance (お客様, 税込 pricing)
 *
 * Performance targets:
 * - Real-time updates: <100ms latency
 * - Calendar refresh: <200ms
 * - Memory usage: <50MB sustained
 */

import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { useEffect, useCallback, useRef, useState } from "react";
import { AppState, NetInfo } from "react-native";
import { supabase } from "../services/supabase";
import { AppointmentService } from "../services/AppointmentService";
import { RealtimeConflictService } from "../services/RealtimeConflictService";
import { LoggingService } from "../services/LoggingService";
import { JAPANESE_TERMS } from "../utils/culturalCompliance";

// Types from shared-types package
import type {
  BusinessAppointment,
  CalendarAppointmentItem,
  AppointmentFilterState,
  AppointmentSubscriptionCallbacks,
  AppointmentFormData,
  ServiceSelectionData,
} from "@salonx/shared-types";

/**
 * Real-time appointment subscription configuration
 */
interface RealtimeAppointmentConfig {
  dateRange: {
    startDate: Date;
    endDate: Date;
  };
  staffIds?: string[];
  autoReconnect?: boolean;
  enableOptimisticUpdates?: boolean;
  enableOfflineSync?: boolean;
  pollingFallback?: boolean;
  pollingInterval?: number; // milliseconds
}

/**
 * Connection state for network monitoring
 */
interface ConnectionState {
  isOnline: boolean;
  isReconnecting: boolean;
  lastConnected: Date | null;
  reconnectAttempts: number;
  maxReconnectAttempts: number;
}

/**
 * Optimistic update operation
 */
interface OptimisticUpdate {
  id: string;
  type: "create" | "update" | "delete";
  appointment: Partial<BusinessAppointment>;
  originalData?: BusinessAppointment;
  timestamp: Date;
}

/**
 * Query key factories for appointment data
 */
export const appointmentQueryKeys = {
  all: ["appointments"] as const,
  realtime: (
    dateRange: { startDate: Date; endDate: Date },
    staffIds?: string[],
  ) => [...appointmentQueryKeys.all, "realtime", dateRange, staffIds] as const,
  calendar: (
    dateRange: { startDate: Date; endDate: Date },
    staffIds?: string[],
  ) => [...appointmentQueryKeys.all, "calendar", dateRange, staffIds] as const,
  single: (id: string) => [...appointmentQueryKeys.all, "single", id] as const,
};

/**
 * Main real-time appointments hook
 */
export function useRealtimeAppointments(config: RealtimeAppointmentConfig) {
  const queryClient = useQueryClient();
  const realtimeChannelRef = useRef<any>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const [connectionState, _setConnectionState] = useState<ConnectionState>({
    isOnline: true,
    isReconnecting: false,
    lastConnected: new Date(),
    reconnectAttempts: 0,
    maxReconnectAttempts: 5,
  });

  const [optimisticUpdates, _setOptimisticUpdates] = useState<
    OptimisticUpdate[]
  >([]);

  const queryKey = appointmentQueryKeys.realtime(
    config.dateRange,
    config.staffIds,
  );

  /**
   * Main appointments query with React Query
   */
  const appointmentsQuery = useQuery({
    queryKey,
    queryFn: async () => {
      const { startDate, endDate } = config.dateRange;
      const appointments = await AppointmentService.getAppointments(
        startDate,
        endDate,
        {
          staffIds: config.staffIds,
          sortBy: "start_time",
          sortOrder: "asc",
        },
      );
      return appointments;
    },
    staleTime: 30 * 1000, // 30 seconds
    gcTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: config.pollingFallback
      ? config.pollingInterval || 30000
      : false,
    refetchIntervalInBackground: true,
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10000),
    throwOnError: false,
    meta: {
      errorMessage: JAPANESE_TERMS.networkError,
    },
  });

  /**
   * Calendar-formatted appointments
   */
  const calendarAppointments = useQuery({
    queryKey: appointmentQueryKeys.calendar(config.dateRange, config.staffIds),
    queryFn: async () => {
      const { startDate, endDate } = config.dateRange;
      return AppointmentService.getCalendarAppointments(
        startDate,
        endDate,
        config.staffIds,
      );
    },
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
    retry: 2,
    throwOnError: false,
  });

  /**
   * Apply optimistic updates to query data
   */
  const applyOptimisticUpdates = useCallback(
    (appointments: BusinessAppointment[]) => {
      if (optimisticUpdates.length === 0) return appointments;

      let updatedAppointments = [...appointments];

      optimisticUpdates.forEach((update) => {
        switch (update.type) {
          case "create":
            // Add optimistic appointment if not already present
            if (!updatedAppointments.find((apt) => apt.id === update.id)) {
              updatedAppointments.push(
                update.appointment as BusinessAppointment,
              );
            }
            break;

          case "update":
            // Update existing appointment
            updatedAppointments = updatedAppointments.map((apt) =>
              apt.id === update.id ? { ...apt, ...update.appointment } : apt,
            );
            break;

          case "delete":
            // Remove appointment
            updatedAppointments = updatedAppointments.filter(
              (apt) => apt.id !== update.id,
            );
            break;
        }
      });

      return updatedAppointments.sort(
        (a, b) => a.startTime.getTime() - b.startTime.getTime(),
      );
    },
    [optimisticUpdates],
  );

  /**
   * Get appointments with optimistic updates applied
   */
  const appointments = appointmentsQuery.data
    ? applyOptimisticUpdates(appointmentsQuery.data)
    : [];

  /**
   * Setup real-time subscription
   */
  const setupRealtimeSubscription = useCallback(async () => {
    try {
      // Clean up existing subscription
      if (realtimeChannelRef.current) {
        await supabase.removeChannel(realtimeChannelRef.current);
        realtimeChannelRef.current = null;
      }

      // Get current user's salon_id for proper filtering
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        throw new Error("User not authenticated for real-time subscription");
      }

      const salonId = user.user_metadata?.salon_id;
      if (!salonId) {
        throw new Error("Salon ID not found in user metadata");
      }

      // Create new subscription with salon isolation
      const channel = supabase
        .channel(`appointments-realtime-${salonId}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "appointments",
            filter: `salon_id=eq.${salonId}`,
          },
          async (payload) => {
            await handleAppointmentInsert(payload.new);
          },
        )
        .on(
          "postgres_changes",
          {
            event: "UPDATE",
            schema: "public",
            table: "appointments",
            filter: `salon_id=eq.${salonId}`,
          },
          async (payload) => {
            await handleAppointmentUpdate(payload.new, payload.old);
          },
        )
        .on(
          "postgres_changes",
          {
            event: "DELETE",
            schema: "public",
            table: "appointments",
            filter: `salon_id=eq.${salonId}`,
          },
          async (payload) => {
            await handleAppointmentDelete(payload.old);
          },
        )
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "staff_schedules",
            filter: `salon_id=eq.${salonId}`,
          },
          async (payload) => {
            await handleStaffScheduleChange(payload);
          },
        )
        .subscribe((status) => {
          if (status === "SUBSCRIBED") {
            setConnectionState((prev) => ({
              ...prev,
              isOnline: true,
              isReconnecting: false,
              lastConnected: new Date(),
              reconnectAttempts: 0,
            }));

            LoggingService.logInfo("realtime_subscription_connected", {
              salonId,
              dateRange: config.dateRange,
              staffIds: config.staffIds,
            });
          } else if (status === "CLOSED") {
            setConnectionState((prev) => ({
              ...prev,
              isOnline: false,
            }));

            // Auto-reconnect if enabled
            if (config.autoReconnect !== false) {
              scheduleReconnect();
            }
          }
        });

      realtimeChannelRef.current = channel;
    } catch (error) {
      LoggingService.logError(
        "realtime_subscription_setup_failed",
        error instanceof Error ? error : new Error(String(error)),
        {
          config,
        },
      );

      setConnectionState((prev) => ({
        ...prev,
        isOnline: false,
      }));

      // Fallback to polling if real-time fails
      if (config.pollingFallback !== false) {
        startPollingFallback();
      }
    }
  }, [config]);

  /**
   * Handle new appointment insertion
   */
  const handleAppointmentInsert = useCallback(
    async (appointmentData: any) => {
      try {
        // Check if appointment is within our date range
        const appointmentDate = new Date(appointmentData.start_time);
        if (
          appointmentDate < config.dateRange.startDate ||
          appointmentDate > config.dateRange.endDate
        ) {
          return; // Outside our range, ignore
        }

        // Check staff filter
        if (
          config.staffIds &&
          !config.staffIds.includes(appointmentData.staff_id)
        ) {
          return; // Staff not in our filter, ignore
        }

        // Get full appointment details
        const fullAppointment = await AppointmentService.getAppointmentById(
          appointmentData.id,
        );
        if (!fullAppointment) return;

        // Update query cache
        queryClient.setQueryData(
          queryKey,
          (oldData: BusinessAppointment[] | undefined) => {
            if (!oldData) return [fullAppointment];

            // Check if appointment already exists (avoid duplicates)
            if (oldData.find((apt) => apt.id === fullAppointment.id)) {
              return oldData;
            }

            // Add and sort
            const newData = [...oldData, fullAppointment];
            return newData.sort(
              (a, b) => a.startTime.getTime() - b.startTime.getTime(),
            );
          },
        );

        // Update calendar cache
        const calendarQueryKey = appointmentQueryKeys.calendar(
          config.dateRange,
          config.staffIds,
        );
        queryClient.setQueryData(
          calendarQueryKey,
          (oldData: CalendarAppointmentItem[] | undefined) => {
            if (!oldData) return [];

            const calendarItem = transformToCalendarItem(fullAppointment);
            if (oldData.find((item) => item.id === calendarItem.id)) {
              return oldData;
            }

            return [...oldData, calendarItem].sort(
              (a, b) => a.start.getTime() - b.start.getTime(),
            );
          },
        );

        // Remove any optimistic updates for this appointment
        setOptimisticUpdates((prev) =>
          prev.filter((update) => update.id !== fullAppointment.id),
        );

        LoggingService.logInfo("realtime_appointment_inserted", {
          appointmentId: fullAppointment.id,
          clientName: fullAppointment.client?.formalName,
        });
      } catch (error) {
        LoggingService.logError(
          "realtime_insert_handler_failed",
          error instanceof Error ? error : new Error(String(error)),
          {
            appointmentData,
          },
        );
      }
    },
    [config, queryKey, queryClient],
  );

  /**
   * Handle appointment updates
   */
  const handleAppointmentUpdate = useCallback(
    async (newData: any, oldData: any) => {
      try {
        // Get full appointment details
        const fullAppointment = await AppointmentService.getAppointmentById(
          newData.id,
        );
        if (!fullAppointment) return;

        // Update main query cache
        queryClient.setQueryData(
          queryKey,
          (oldQueryData: BusinessAppointment[] | undefined) => {
            if (!oldQueryData) return [];

            return oldQueryData.map((apt) =>
              apt.id === fullAppointment.id ? fullAppointment : apt,
            );
          },
        );

        // Update calendar cache
        const calendarQueryKey = appointmentQueryKeys.calendar(
          config.dateRange,
          config.staffIds,
        );
        queryClient.setQueryData(
          calendarQueryKey,
          (oldData: CalendarAppointmentItem[] | undefined) => {
            if (!oldData) return [];

            const calendarItem = transformToCalendarItem(fullAppointment);
            return oldData.map((item) =>
              item.id === calendarItem.id ? calendarItem : item,
            );
          },
        );

        // Remove optimistic updates
        setOptimisticUpdates((prev) =>
          prev.filter((update) => update.id !== fullAppointment.id),
        );

        LoggingService.logInfo("realtime_appointment_updated", {
          appointmentId: fullAppointment.id,
          status: fullAppointment.status,
        });
      } catch (error) {
        LoggingService.logError(
          "realtime_update_handler_failed",
          error instanceof Error ? error : new Error(String(error)),
          {
            newData,
            oldData,
          },
        );
      }
    },
    [config, queryKey, queryClient],
  );

  /**
   * Handle appointment deletion
   */
  const handleAppointmentDelete = useCallback(
    async (deletedData: any) => {
      try {
        const appointmentId = deletedData.id;

        // Update main query cache
        queryClient.setQueryData(
          queryKey,
          (oldData: BusinessAppointment[] | undefined) => {
            if (!oldData) return [];
            return oldData.filter((apt) => apt.id !== appointmentId);
          },
        );

        // Update calendar cache
        const calendarQueryKey = appointmentQueryKeys.calendar(
          config.dateRange,
          config.staffIds,
        );
        queryClient.setQueryData(
          calendarQueryKey,
          (oldData: CalendarAppointmentItem[] | undefined) => {
            if (!oldData) return [];
            return oldData.filter((item) => item.id !== appointmentId);
          },
        );

        // Remove optimistic updates
        setOptimisticUpdates((prev) =>
          prev.filter((update) => update.id !== appointmentId),
        );

        LoggingService.logInfo("realtime_appointment_deleted", {
          appointmentId,
        });
      } catch (error) {
        LoggingService.logError(
          "realtime_delete_handler_failed",
          error instanceof Error ? error : new Error(String(error)),
          {
            deletedData,
          },
        );
      }
    },
    [queryKey, queryClient],
  );

  /**
   * Handle staff schedule changes
   */
  const handleStaffScheduleChange = useCallback(
    async (payload: any) => {
      try {
        const staffId = payload.new?.staff_id || payload.old?.staff_id;

        // If staff is in our filter, invalidate queries to refresh availability
        if (!config.staffIds || config.staffIds.includes(staffId)) {
          await queryClient.invalidateQueries({ queryKey });

          LoggingService.logInfo("realtime_staff_schedule_changed", {
            staffId,
            event: payload.eventType,
          });
        }
      } catch (error) {
        LoggingService.logError(
          "realtime_schedule_handler_failed",
          error instanceof Error ? error : new Error(String(error)),
          {
            payload,
          },
        );
      }
    },
    [config, queryKey, queryClient],
  );

  /**
   * Schedule reconnection attempt
   */
  const scheduleReconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }

    if (
      connectionState.reconnectAttempts >= connectionState.maxReconnectAttempts
    ) {
      LoggingService.logError(
        "realtime_max_reconnect_attempts",
        new Error("Max reconnection attempts reached"),
        {
          attempts: connectionState.reconnectAttempts,
        },
      );
      return;
    }

    const delay = Math.min(
      1000 * Math.pow(2, connectionState.reconnectAttempts),
      30000,
    );

    setConnectionState((prev) => ({
      ...prev,
      isReconnecting: true,
      reconnectAttempts: prev.reconnectAttempts + 1,
    }));

    reconnectTimeoutRef.current = setTimeout(() => {
      setupRealtimeSubscription();
    }, delay);

    LoggingService.logInfo("realtime_reconnect_scheduled", {
      attempt: connectionState.reconnectAttempts + 1,
      delay,
    });
  }, [connectionState, setupRealtimeSubscription]);

  /**
   * Start polling fallback
   */
  const startPollingFallback = useCallback(() => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
    }

    const interval = config.pollingInterval || 30000;
    pollingIntervalRef.current = setInterval(() => {
      if (!connectionState.isOnline) {
        queryClient.invalidateQueries({ queryKey });
      }
    }, interval);

    LoggingService.logInfo("realtime_polling_fallback_started", {
      interval,
    });
  }, [config, connectionState, queryKey, queryClient]);

  /**
   * Network state monitoring
   */
  useEffect(() => {
    const handleNetworkChange = (state: any) => {
      if (state.isConnected && !connectionState.isOnline) {
        // Network restored, attempt reconnection
        setConnectionState((prev) => ({
          ...prev,
          reconnectAttempts: 0,
        }));
        setupRealtimeSubscription();
      } else if (!state.isConnected) {
        setConnectionState((prev) => ({
          ...prev,
          isOnline: false,
        }));
      }
    };

    // Monitor network connectivity
    const unsubscribeNetInfo = NetInfo.addEventListener(handleNetworkChange);

    // Monitor app state changes
    const handleAppStateChange = (nextAppState: string) => {
      if (nextAppState === "active" && !connectionState.isOnline) {
        // App became active and we're offline, try to reconnect
        setupRealtimeSubscription();
      }
    };

    const subscription = AppState.addEventListener(
      "change",
      handleAppStateChange,
    );

    return () => {
      unsubscribeNetInfo();
      subscription?.remove();
    };
  }, [setupRealtimeSubscription, connectionState.isOnline]);

  /**
   * Initialize real-time subscription on mount and config changes
   */
  useEffect(() => {
    setupRealtimeSubscription();

    return () => {
      if (realtimeChannelRef.current) {
        supabase.removeChannel(realtimeChannelRef.current);
        realtimeChannelRef.current = null;
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, [setupRealtimeSubscription]);

  /**
   * Optimistic appointment creation with conflict checking
   */
  const createAppointmentMutation = useMutation({
    mutationFn: async ({
      appointmentData,
      services,
    }: {
      appointmentData: AppointmentFormData;
      services: ServiceSelectionData[];
    }) => {
      // Check for conflicts before creating appointment
      const conflictResult =
        await RealtimeConflictService.checkAppointmentConflicts(
          appointmentData,
          services,
        );

      if (conflictResult.hasConflict) {
        throw new Error(conflictResult.message);
      }

      return AppointmentService.createAppointment(appointmentData, services);
    },
    onMutate: async ({ appointmentData, services }) => {
      if (!config.enableOptimisticUpdates) return;

      // Create optimistic appointment
      const optimisticId = `optimistic-${Date.now()}`;
      const startTime = new Date(
        `${appointmentData.date}T${appointmentData.startTime}:00`,
      );
      const totalDuration = services.reduce(
        (sum, service) => sum + service.durationMinutes,
        0,
      );
      const endTime = new Date(startTime.getTime() + totalDuration * 60000);

      const optimisticAppointment: Partial<BusinessAppointment> = {
        id: optimisticId,
        clientId: appointmentData.clientId,
        staffId: appointmentData.staffId,
        startTime,
        endTime,
        status: "confirmed",
        notes: appointmentData.notes,
        isWalkIn: appointmentData.isWalkIn || false,
        duration: totalDuration,
        formattedTimeRange: `${startTime.toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" })} - ${endTime.toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" })}`,
        canBeCancelled: true,
        canBeModified: true,
      };

      // Add to optimistic updates
      setOptimisticUpdates((prev) => [
        ...prev,
        {
          id: optimisticId,
          type: "create",
          appointment: optimisticAppointment,
          timestamp: new Date(),
        },
      ]);

      return { optimisticId };
    },
    onError: (error, variables, context) => {
      // Remove failed optimistic update
      if (context?.optimisticId) {
        setOptimisticUpdates((prev) =>
          prev.filter((update) => update.id !== context.optimisticId),
        );
      }
    },
    onSuccess: (result, variables, context) => {
      // Remove optimistic update - real data will come through real-time subscription
      if (context?.optimisticId) {
        setOptimisticUpdates((prev) =>
          prev.filter((update) => update.id !== context.optimisticId),
        );
      }

      // Invalidate queries to ensure consistency
      queryClient.invalidateQueries({ queryKey });
    },
  });

  /**
   * Optimistic appointment update
   */
  const updateAppointmentMutation = useMutation({
    mutationFn: async ({
      appointmentId,
      updates,
      serviceUpdates,
    }: {
      appointmentId: string;
      updates: Partial<AppointmentFormData>;
      serviceUpdates?: ServiceSelectionData[];
    }) => {
      return AppointmentService.updateAppointment(
        appointmentId,
        updates,
        serviceUpdates,
      );
    },
    onMutate: async ({ appointmentId, updates }) => {
      if (!config.enableOptimisticUpdates) return;

      // Find current appointment
      const currentAppointment = appointments.find(
        (apt) => apt.id === appointmentId,
      );
      if (!currentAppointment) return;

      // Create optimistic update
      setOptimisticUpdates((prev) => [
        ...prev,
        {
          id: appointmentId,
          type: "update",
          appointment: updates as Partial<BusinessAppointment>,
          originalData: currentAppointment,
          timestamp: new Date(),
        },
      ]);

      return { originalData: currentAppointment };
    },
    onError: (error, variables, context) => {
      // Revert optimistic update
      if (context?.originalData) {
        setOptimisticUpdates((prev) =>
          prev.filter(
            (update) =>
              !(
                update.id === variables.appointmentId &&
                update.type === "update"
              ),
          ),
        );
      }
    },
    onSuccess: (result, variables) => {
      // Remove optimistic update
      setOptimisticUpdates((prev) =>
        prev.filter(
          (update) =>
            !(
              update.id === variables.appointmentId && update.type === "update"
            ),
        ),
      );
    },
  });

  /**
   * Optimistic appointment cancellation
   */
  const cancelAppointmentMutation = useMutation({
    mutationFn: async ({
      appointmentId,
      reason,
    }: {
      appointmentId: string;
      reason: string;
    }) => {
      return AppointmentService.cancelAppointment(appointmentId, reason);
    },
    onMutate: async ({ appointmentId }) => {
      if (!config.enableOptimisticUpdates) return;

      const currentAppointment = appointments.find(
        (apt) => apt.id === appointmentId,
      );
      if (!currentAppointment) return;

      // Add optimistic update
      setOptimisticUpdates((prev) => [
        ...prev,
        {
          id: appointmentId,
          type: "update",
          appointment: { status: "cancelled" },
          originalData: currentAppointment,
          timestamp: new Date(),
        },
      ]);

      return { originalData: currentAppointment };
    },
    onError: (error, variables, context) => {
      // Revert optimistic update
      if (context?.originalData) {
        setOptimisticUpdates((prev) =>
          prev.filter(
            (update) =>
              !(
                update.id === variables.appointmentId &&
                update.type === "update"
              ),
          ),
        );
      }
    },
    onSuccess: (result, variables) => {
      // Remove optimistic update
      setOptimisticUpdates((prev) =>
        prev.filter(
          (update) =>
            !(
              update.id === variables.appointmentId && update.type === "update"
            ),
        ),
      );
    },
  });

  /**
   * Force refresh all data
   */
  const refresh = useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey }),
      queryClient.invalidateQueries({
        queryKey: appointmentQueryKeys.calendar(
          config.dateRange,
          config.staffIds,
        ),
      }),
    ]);
  }, [queryClient, queryKey, config]);

  /**
   * Cleanup optimistic updates older than 5 minutes
   */
  useEffect(() => {
    const cleanup = setInterval(() => {
      const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
      setOptimisticUpdates((prev) =>
        prev.filter((update) => update.timestamp > fiveMinutesAgo),
      );
    }, 60000); // Run every minute

    return () => clearInterval(cleanup);
  }, []);

  return {
    // Data
    appointments,
    calendarAppointments: calendarAppointments.data || [],

    // Loading states
    isLoading: appointmentsQuery.isLoading,
    isRefreshing: appointmentsQuery.isFetching && !appointmentsQuery.isLoading,

    // Error states
    error: appointmentsQuery.error,
    hasError: !!appointmentsQuery.error,

    // Connection state
    connectionState,
    isOnline: connectionState.isOnline,
    isReconnecting: connectionState.isReconnecting,

    // Optimistic updates
    hasOptimisticUpdates: optimisticUpdates.length > 0,
    optimisticUpdateCount: optimisticUpdates.length,

    // Conflict management
    conflictNotifications: RealtimeConflictService.getConflictNotifications(),
    hasConflicts:
      RealtimeConflictService.getConflictNotifications().filter(
        (n) => !n.resolved,
      ).length > 0,
    checkConflicts: RealtimeConflictService.checkAppointmentConflicts.bind(
      RealtimeConflictService,
    ),
    resolveConflict: RealtimeConflictService.resolveConflictNotification.bind(
      RealtimeConflictService,
    ),
    clearResolvedConflicts:
      RealtimeConflictService.clearResolvedNotifications.bind(
        RealtimeConflictService,
      ),

    // Actions
    refresh,
    createAppointment: createAppointmentMutation.mutateAsync,
    updateAppointment: updateAppointmentMutation.mutateAsync,
    cancelAppointment: cancelAppointmentMutation.mutateAsync,

    // Mutation states
    isCreating: createAppointmentMutation.isPending,
    isUpdating: updateAppointmentMutation.isPending,
    isCancelling: cancelAppointmentMutation.isPending,

    // Configuration
    config,
  };
}

/**
 * Transform appointment to calendar item
 */
function transformToCalendarItem(
  appointment: BusinessAppointment,
): CalendarAppointmentItem {
  const serviceName =
    appointment.services?.map((s) => s.service?.name).join(" & ") || "サービス";
  const clientName = appointment.client?.formalName || "お客様";

  return {
    id: appointment.id,
    title: `${clientName} - ${serviceName}`,
    start: appointment.startTime,
    end: appointment.endTime,
    resourceId: appointment.staffId,
    backgroundColor: getStatusColor(appointment.status),
    borderColor: getStatusColor(appointment.status),
    textColor: "#ffffff",
    status: appointment.status,
    clientName: clientName,
    serviceName: serviceName,
    isWalkIn: appointment.isWalkIn,
    canEdit: appointment.canBeModified,
    canCancel: appointment.canBeCancelled,
  };
}

/**
 * Get color for appointment status
 */
function getStatusColor(status: string): string {
  const colorMap: Record<string, string> = {
    confirmed: "#3B82F6",
    completed: "#10B981",
    cancelled: "#EF4444",
    no_show: "#F59E0B",
  };
  return colorMap[status] || "#6B7280";
}

/**
 * Specialized hook for calendar views
 */
export function useRealtimeCalendar(
  dateRange: { startDate: Date; endDate: Date },
  staffIds?: string[],
) {
  return useRealtimeAppointments({
    dateRange,
    staffIds,
    autoReconnect: true,
    enableOptimisticUpdates: true,
    enableOfflineSync: true,
    pollingFallback: true,
    pollingInterval: 30000,
  });
}

/**
 * Lightweight hook for appointment counts and metrics
 */
export function useRealtimeAppointmentMetrics(dateRange: {
  startDate: Date;
  endDate: Date;
}) {
  const { appointments, isLoading, error, connectionState } =
    useRealtimeAppointments({
      dateRange,
      autoReconnect: true,
      enableOptimisticUpdates: false, // Don't need optimistic updates for metrics
      pollingFallback: true,
      pollingInterval: 60000, // Less frequent polling for metrics
    });

  const metrics = {
    totalAppointments: appointments.length,
    confirmedAppointments: appointments.filter(
      (apt) => apt.status === "confirmed",
    ).length,
    completedAppointments: appointments.filter(
      (apt) => apt.status === "completed",
    ).length,
    cancelledAppointments: appointments.filter(
      (apt) => apt.status === "cancelled",
    ).length,
    totalRevenue: appointments
      .filter((apt) => apt.status === "completed")
      .reduce((sum, apt) => sum + (apt.totalPriceWithTax || 0), 0),
    averageAppointmentValue:
      appointments.length > 0
        ? appointments.reduce(
            (sum, apt) => sum + (apt.totalPriceWithTax || 0),
            0,
          ) / appointments.length
        : 0,
  };

  return {
    metrics,
    isLoading,
    error,
    isOnline: connectionState.isOnline,
  };
}
