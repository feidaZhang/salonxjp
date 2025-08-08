/**
 * Client Service - Comprehensive Client Management for SalonX Tablet
 *
 * Professional client management with full CRUD operations, search, photo management,
 * notes tracking, and service history. Designed for Japanese salon workflows with
 * cultural compliance (お客様, 税込, proper keigo).
 *
 * SECURITY IMPLEMENTATION:
 * - Multi-tenant isolation: salon_id always sourced from authenticated JWT session
 * - IDOR vulnerability prevention: client-provided salon_id values are NEVER used
 * - Row Level Security (RLS) enforcement through proper authentication context
 * - All database operations automatically filtered by authenticated user's salon
 *
 * Features:
 * - CRUD operations for clients with comprehensive profile management
 * - Real-time search across all client fields (family_name, given_name, name_romaji, phone, email, line_id)
 * - Photo management with Supabase Storage integration and 5MB limit
 * - Notes system with author tracking and categorization
 * - Service history with appointment correlation
 * - Preferences and allergies management (JSON field)
 * - Statistics calculation (total visits, total spent, last visit)
 * - Japanese phone formatting and cultural compliance
 * - Image compression for optimal storage
 * - Offline support with local queuing
 * - Audit logging for all changes
 * - Performance optimization with pagination and caching
 */

import { supabase as _supabase, SalonXClient } from "./supabase";
import { OfflineService } from "./OfflineService";
import { LoggingService } from "./LoggingService";
import {
  JAPANESE_TERMS,
  formatCustomerName,
  formatJapanesePhone,
  formatJapaneseDate as _formatJapaneseDate,
} from "../utils/culturalCompliance";
import { generateUUID } from "../utils/uuid";
import * as ImageManipulator from "expo-image-manipulator";
import * as FileSystem from "expo-file-system";

// Types from shared-types package
import type {
  BusinessClient,
  ClientFormData,
  ClientListItem,
  SearchResult,
  PaginatedResult,
  BusinessError as _BusinessError,
  OperationResult,
} from "@salonx/shared-types";

/**
 * Client service request options
 */
interface ClientServiceOptions {
  useCache?: boolean;
  offline?: boolean;
  includeStats?: boolean;
  includePhotos?: boolean;
  includeNotes?: boolean;
  includeHistory?: boolean;
}

/**
 * Search options for client queries
 */
interface ClientSearchOptions {
  query: string;
  fields?: (
    | "family_name"
    | "given_name"
    | "name_romaji"
    | "phone"
    | "email"
    | "line_id"
  )[];
  limit?: number;
  offset?: number;
  sortBy?:
    | "family_name"
    | "given_name"
    | "last_visit"
    | "total_visits"
    | "total_spent"
    | "created_at";
  sortOrder?: "asc" | "desc";
}

/**
 * Client statistics interface
 */
interface ClientStats {
  totalVisits: number;
  totalSpent: number;
  lastVisitDate?: Date;
  averageServiceValue: number;
  favoriteServices: string[];
  loyaltyLevel: "new" | "regular" | "vip";
  nextAppointment?: Date;
}

/**
 * Client note interface
 */
interface ClientNote {
  id: string;
  clientId: string;
  salonId: string;
  content: string;
  noteType:
    | "general"
    | "allergy"
    | "preference"
    | "service"
    | "complaint"
    | "compliment";
  createdAt: Date;
  createdBy: string;
  authorName?: string;
  isPrivate: boolean;
}

/**
 * Client photo interface
 */
interface ClientPhoto {
  id: string;
  clientId: string;
  salonId: string;
  appointmentId?: string;
  imageUrl: string;
  thumbnailUrl?: string;
  photoType: "before" | "after" | "style" | "color" | "profile";
  serviceType?: string;
  description?: string;
  createdAt: Date;
  createdBy: string;
  authorName?: string;
  fileSize: number;
  dimensions?: { width: number; height: number };
}

/**
 * Service history item interface
 */
export interface ServiceHistoryItem {
  id: string;
  appointmentId: string;
  date: Date;
  services: Array<{
    id: string;
    name: string;
    category: string;
    price: number;
    duration: number;
  }>;
  staffName: string;
  totalAmount: number;
  notes?: string;
  photos?: ClientPhoto[];
  rating?: number;
  feedback?: string;
}

/**
 * Client preferences interface
 */
interface ClientPreferences {
  allergies?: string[];
  skinSensitivities?: string[];
  preferredServices?: string[];
  preferredStaff?: string[];
  avoidIngredients?: string[];
  specialRequests?: string[];
  communicationPreference: "phone" | "email" | "line";
  appointmentReminders: boolean;
  marketingConsent: boolean;
  photoConsent: boolean;
}

/**
 * Image compression options
 */
interface ImageCompressionOptions {
  maxWidth: number;
  maxHeight: number;
  quality: number;
  format: "jpeg" | "png";
}

/**
 * Offline client operation
 */
interface OfflineClientOperation {
  id: string;
  operation: "create" | "update" | "delete" | "addNote" | "uploadPhoto";
  clientData: any;
  timestamp: Date;
  retryCount: number;
  maxRetries: number;
}

class ClientServiceImpl extends SalonXClient {
  private cache = new Map<string, { data: any; timestamp: Date }>();
  private readonly CACHE_TTL = 5 * 60 * 1000; // 5 minutes
  private readonly MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
  private offlineQueue: OfflineClientOperation[] = [];
  private isOnline = true;

  constructor() {
    super();
    this.initializeOfflineSupport();
  }

  // =============================================================================
  // CORE CLIENT OPERATIONS
  // =============================================================================

  /**
   * Get clients with optional statistics using the database function
   */
  async getClientsWithStats(
    page = 0,
    limit = 50,
    options: ClientServiceOptions = {},
  ): Promise<PaginatedResult<BusinessClient & { stats?: ClientStats }>> {
    try {
      const cacheKey = `clients-with-stats-${page}-${limit}-${JSON.stringify(options)}`;

      if (options.useCache && this.isCacheValid(cacheKey)) {
        return this.getFromCache(cacheKey);
      }

      // Call the database function for optimized client retrieval with stats
      const { data, error } = await this.supabaseClient.rpc(
        "get_clients_with_stats",
        {
          page_offset: page * limit,
          page_limit: limit,
          include_stats: options.includeStats ?? true,
        },
      );

      if (error) {
        throw new Error(error.message);
      }

      const clients = await Promise.all(
        (data || []).map(async (client: any) => {
          const businessClient = await this.transformToBusinessClient(client);

          if (options.includeStats && client.stats) {
            return {
              ...businessClient,
              stats: {
                totalVisits: client.stats.total_visits || 0,
                totalSpent: client.stats.total_spent || 0,
                lastVisitDate: client.stats.last_visit
                  ? new Date(client.stats.last_visit)
                  : undefined,
                averageServiceValue: client.stats.average_service_value || 0,
                favoriteServices: client.stats.favorite_services || [],
                loyaltyLevel: this.calculateLoyaltyLevel(
                  client.stats.total_visits,
                  client.stats.total_spent,
                ),
                nextAppointment: client.stats.next_appointment
                  ? new Date(client.stats.next_appointment)
                  : undefined,
              } as ClientStats,
            };
          }

          return businessClient;
        }),
      );

      const result: PaginatedResult<BusinessClient & { stats?: ClientStats }> =
        {
          data: clients,
          pagination: {
            page,
            limit,
            total: data?.[0]?.total_count || 0,
            totalPages: Math.ceil((data?.[0]?.total_count || 0) / limit),
            hasMore: (page + 1) * limit < (data?.[0]?.total_count || 0),
          },
        };

      if (options.useCache) {
        this.setCache(cacheKey, result);
      }

      await LoggingService.logInfo("clients_with_stats_retrieved", {
        page,
        limit,
        resultCount: clients.length,
        includeStats: options.includeStats,
      });

      return result;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : JAPANESE_TERMS.genericError;

      await LoggingService.logError(
        "get_clients_with_stats_failed",
        error instanceof Error ? error : new Error(String(error)),
        {
          page,
          limit,
          options,
        },
      );

      throw new Error(errorMessage);
    }
  }

  /**
   * CLIENT-001: Fast client search (<200ms) with Japanese text support
   * Optimized search across all fields with intelligent Japanese name matching
   */
  async searchClients(
    options: ClientSearchOptions,
  ): Promise<SearchResult<ClientListItem>> {
    const startTime = performance.now();

    try {
      const {
        query,
        fields = [
          "family_name",
          "given_name",
          "name_romaji",
          "phone",
          "email",
          "line_id",
        ],
        limit = 20,
        offset = 0,
        sortBy = "family_name",
        sortOrder = "asc",
      } = options;

      if (!query.trim()) {
        return {
          data: [],
          total: 0,
          hasMore: false,
          query: "",
          searchTime: 0,
        };
      }

      // Optimize query performance with minimal required fields for list view
      const searchTerms = this.prepareJapaneseSearchTerms(query.trim());
      let searchQuery = this.supabaseClient.from("clients").select(
        `
          id,
          family_name,
          given_name,
          name_romaji,
          phone,
          email,
          photo_url,
          last_visit,
          total_visits,
          total_spent
        `,
        { count: "exact" },
      ); // Get exact count for pagination

      // Build optimized OR conditions with Japanese-aware search
      const orConditions = this.buildJapaneseSearchConditions(
        searchTerms,
        fields,
      );

      if (orConditions.length > 0) {
        searchQuery = searchQuery.or(orConditions.join(","));
      }

      // Performance optimization: Use index-optimized sorting
      const indexOptimizedSort = this.getIndexOptimizedSort(sortBy);
      searchQuery = searchQuery
        .order(indexOptimizedSort.column, {
          ascending: sortOrder === "asc",
          foreignTable: indexOptimizedSort.foreignTable,
        })
        .range(offset, offset + limit - 1);

      const { data, error, count } = await searchQuery;

      if (error) {
        throw new Error(error.message);
      }

      // Fast transformation without unnecessary database calls
      const clients = (data || []).map((client) =>
        this.transformToClientListItemOptimized(client),
      );

      const searchDuration = performance.now() - startTime;

      const result: SearchResult<ClientListItem> = {
        data: clients,
        total: count || 0,
        hasMore: offset + limit < (count || 0),
        query: query,
        searchTime: Math.round(searchDuration), // Performance monitoring
      };

      // Performance alert if search takes >200ms
      if (searchDuration > 200) {
        await LoggingService.logWarning("client_search_slow_performance", {
          query,
          duration: searchDuration,
          resultCount: clients.length,
          target: 200,
        });
      }

      await LoggingService.logInfo("client_search_completed", {
        query,
        fields: fields.length,
        resultCount: clients.length,
        total: count,
        searchTime: searchDuration,
        performanceTarget: searchDuration <= 200 ? "met" : "exceeded",
      });

      return result;
    } catch (error) {
      const searchDuration = performance.now() - startTime;
      const errorMessage =
        error instanceof Error ? error.message : JAPANESE_TERMS.genericError;

      await LoggingService.logError(
        "client_search_failed",
        error instanceof Error ? error : new Error(String(error)),
        {
          options,
          searchDuration,
        },
      );

      throw new Error(errorMessage);
    }
  }

  /**
   * Prepare Japanese search terms with hiragana/katakana/kanji support
   */
  private prepareJapaneseSearchTerms(query: string): string[] {
    // Split by spaces and filter empty terms
    let terms = query.split(/\s+/).filter((term) => term.length > 0);

    // Add phonetic variations for Japanese names
    const enhancedTerms: string[] = [];

    terms.forEach((term) => {
      enhancedTerms.push(term); // Original term

      // For Japanese text, add common phonetic variations
      if (this.containsJapanese(term)) {
        // Add variations without extending search time significantly
        enhancedTerms.push(term.replace(/ー/g, "")); // Remove prolonged sound marks
      }

      // For phone numbers, normalize format for search
      if (this.isPhoneNumberPattern(term)) {
        const normalized = term.replace(/[^\d]/g, ""); // Remove separators
        enhancedTerms.push(normalized);
        if (normalized.length >= 10) {
          // Add formatted version
          const formatted = this.formatPhoneNumber(normalized);
          enhancedTerms.push(formatted);
        }
      }
    });

    return [...new Set(enhancedTerms)]; // Remove duplicates
  }

  /**
   * Build Japanese-aware search conditions
   */
  private buildJapaneseSearchConditions(
    searchTerms: string[],
    fields: string[],
  ): string[] {
    const orConditions: string[] = [];

    searchTerms.forEach((term) => {
      fields.forEach((field) => {
        // Standard ilike search for all fields
        orConditions.push(`${field}.ilike.%${term}%`);

        // Special handling for Japanese names - exact match priority
        if (
          (field === "family_name" || field === "given_name") &&
          this.containsJapanese(term)
        ) {
          orConditions.push(`${field}.eq.${term}`); // Exact match for Japanese names
        }

        // Phone number special handling
        if (field === "phone" && this.isPhoneNumberPattern(term)) {
          const digits = term.replace(/[^\d]/g, "");
          if (digits.length >= 3) {
            orConditions.push(`${field}.ilike.%${digits}%`);
          }
        }
      });
    });

    return orConditions;
  }

  /**
   * Get index-optimized sort configuration
   */
  private getIndexOptimizedSort(sortBy: string): {
    column: string;
    foreignTable?: string;
  } {
    // Map to database column names and use database indexes efficiently
    const sortMappings: Record<
      string,
      { column: string; foreignTable?: string }
    > = {
      family_name: { column: "family_name" },
      given_name: { column: "given_name" },
      last_visit: { column: "last_visit" },
      total_visits: { column: "total_visits" },
      total_spent: { column: "total_spent" },
      created_at: { column: "created_at" },
    };

    return sortMappings[sortBy] || { column: "family_name" };
  }

  /**
   * Optimized client list item transformation (no DB calls)
   */
  private transformToClientListItemOptimized(data: any): ClientListItem {
    return {
      id: data.id,
      displayName: `${data.family_name || ""} ${data.given_name || ""}`.trim(),
      formalName: formatCustomerName(
        data.family_name || "",
        data.given_name || "",
      ),
      phone: this.formatPhoneNumber(data.phone || ""),
      email: data.email,
      photoUrl: data.photo_url,
      lastVisit: data.last_visit ? new Date(data.last_visit) : undefined,
      totalVisits: data.total_visits || 0,
      totalSpent: data.total_spent || 0,
      loyaltyLevel: this.calculateLoyaltyLevel(
        data.total_visits || 0,
        data.total_spent || 0,
      ),
    };
  }

  /**
   * Check if string contains Japanese characters
   */
  private containsJapanese(text: string): boolean {
    return /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/.test(text);
  }

  /**
   * Check if string matches phone number pattern
   */
  private isPhoneNumberPattern(text: string): boolean {
    return /[\d\-\(\)\s]{8,}/.test(text) && /\d{3,}/.test(text);
  }

  /**
   * Fast client search for autocomplete (CLIENT-001 performance critical)
   */
  async searchClientsAutocomplete(
    query: string,
    maxResults: number = 5,
  ): Promise<ClientListItem[]> {
    const startTime = performance.now();

    try {
      if (!query.trim() || query.trim().length < 1) {
        return [];
      }

      // Ultra-fast search with minimal data
      const searchTerms = this.prepareJapaneseSearchTerms(query.trim());
      const primaryTerm = searchTerms[0];

      const { data, error } = await this.supabaseClient
        .from("clients")
        .select("id, family_name, given_name, phone, photo_url")
        .or(
          `family_name.ilike.%${primaryTerm}%,given_name.ilike.%${primaryTerm}%,phone.ilike.%${primaryTerm}%`,
        )
        .order("total_visits", { ascending: false }) // Prioritize frequent customers
        .limit(maxResults);

      if (error) {
        throw new Error(error.message);
      }

      const searchDuration = performance.now() - startTime;

      // Log performance for monitoring
      if (searchDuration > 100) {
        LoggingService.logWarning("autocomplete_search_slow", {
          query,
          duration: searchDuration,
          target: 100,
        });
      }

      return (data || []).map((client) => ({
        id: client.id,
        displayName: `${client.family_name} ${client.given_name}`,
        formalName: formatCustomerName(client.family_name, client.given_name),
        phone: this.formatPhoneNumber(client.phone || ""),
        email: "",
        photoUrl: client.photo_url,
        lastVisit: undefined,
        totalVisits: 0,
        totalSpent: 0,
        loyaltyLevel: "new" as const,
      }));
    } catch (error) {
      LoggingService.logError(
        "autocomplete_search_failed",
        error instanceof Error ? error : new Error(String(error)),
        {
          query,
        },
      );
      return [];
    }
  }

  /**
   * CLIENT-002: Create new client with comprehensive Japanese validation
   * Enhanced validation for Japanese salon workflows with cultural compliance
   */
  async createClient(
    clientData: ClientFormData,
  ): Promise<OperationResult<BusinessClient>> {
    try {
      // CLIENT-002: Comprehensive Japanese validation
      const validationResult =
        await this.validateJapaneseClientData(clientData);
      if (!validationResult.isValid) {
        return {
          success: false,
          error: validationResult.error!,
        };
      }

      // Format phone number with Japanese standard validation
      const formattedPhone = this.formatPhoneNumber(clientData.phone!);

      // Enhanced duplicate check with fuzzy name matching
      const duplicateCheck = await this.checkForDuplicateClient({
        phone: formattedPhone,
        familyName: clientData.familyName!,
        givenName: clientData.givenName!,
      });

      if (duplicateCheck.hasDuplicate) {
        return {
          success: false,
          error: duplicateCheck.message!,
        };
      }

      if (!this.isOnline) {
        return await this.queueOfflineOperation("create", clientData);
      }

      const {
        data: { user },
      } = await this.supabaseClient.auth.getUser();
      if (!user) {
        throw new Error("認証が必要です");
      }

      const salonId = await this.getCurrentSalonId();
      const now = new Date().toISOString();

      // Prepare client data for database insertion
      const insertData = {
        salon_id: salonId,
        family_name: clientData.familyName,
        given_name: clientData.givenName,
        name_romaji: clientData.nameRomaji || "",
        phone: formattedPhone,
        email: clientData.email || null,
        line_id: clientData.lineId || null,
        birthday: clientData.birthday || null,
        gender: clientData.gender || null,
        postal_code: clientData.postalCode || null,
        address: clientData.address || null,
        notes: clientData.notes || null,
        preferences_allergies: clientData.preferences || null,
        photo_consent: clientData.photoConsent ?? false,
        marketing_consent: clientData.marketingConsent ?? false,
        created_by: user.id,
        created_at: now,
        updated_at: now,
      };

      const { data: insertedClient, error: insertError } =
        await this.supabaseClient
          .from("clients")
          .insert(insertData)
          .select()
          .single();

      if (insertError) {
        throw new Error(insertError.message);
      }

      const businessClient =
        await this.transformToBusinessClient(insertedClient);

      // Clear related caches
      this.clearCacheByPattern("clients-");

      await LoggingService.logInfo("client_created", {
        clientId: businessClient.id,
        familyName: clientData.familyName,
        givenName: clientData.givenName,
        hasEmail: !!clientData.email,
        hasLineId: !!clientData.lineId,
      });

      return {
        success: true,
        data: businessClient,
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : JAPANESE_TERMS.genericError;

      await LoggingService.logError(
        "client_creation_failed",
        error instanceof Error ? error : new Error(String(error)),
        {
          clientData: {
            familyName: clientData.familyName,
            givenName: clientData.givenName,
            phone: clientData.phone,
          },
        },
      );

      return {
        success: false,
        error: errorMessage,
      };
    }
  }

  /**
   * Get client profile with full details
   */
  async getClientProfile(
    clientId: string,
    options: ClientServiceOptions = {},
  ): Promise<
    | (BusinessClient & {
        notes?: ClientNote[];
        photos?: ClientPhoto[];
        serviceHistory?: ServiceHistoryItem[];
        stats?: ClientStats;
      })
    | null
  > {
    try {
      const cacheKey = `client-profile-${clientId}-${JSON.stringify(options)}`;

      if (options.useCache && this.isCacheValid(cacheKey)) {
        return this.getFromCache(cacheKey);
      }

      const { data: clientData, error } = await this.supabaseClient
        .from("clients")
        .select("*")
        .eq("id", clientId)
        .single();

      if (error || !clientData) {
        return null;
      }

      const businessClient = await this.transformToBusinessClient(clientData);
      let result: any = businessClient;

      // Add notes if requested
      if (options.includeNotes) {
        result.notes = await this.getClientNotes(clientId);
      }

      // Add photos if requested
      if (options.includePhotos) {
        result.photos = await this.getClientPhotos(clientId);
      }

      // Add service history if requested
      if (options.includeHistory) {
        result.serviceHistory = await this.getServiceHistory(clientId);
      }

      // Add statistics if requested
      if (options.includeStats) {
        result.stats = await this.calculateClientStats(clientId);
      }

      if (options.useCache) {
        this.setCache(cacheKey, result);
      }

      await LoggingService.logInfo("client_profile_retrieved", {
        clientId,
        includeNotes: options.includeNotes,
        includePhotos: options.includePhotos,
        includeHistory: options.includeHistory,
        includeStats: options.includeStats,
      });

      return result;
    } catch (error) {
      await LoggingService.logError(
        "get_client_profile_failed",
        error instanceof Error ? error : new Error(String(error)),
        {
          clientId,
          options,
        },
      );
      return null;
    }
  }

  /**
   * Get single client with primary staff info
   */
  async getClientDetails(clientId: string): Promise<BusinessClient | null> {
    try {
      const { data, error } = await this.supabaseClient
        .from("clients")
        .select(
          `
          *,
          primary_staff:users!clients_primary_staff_id_fkey (
            id,
            name,
            email
          )
        `,
        )
        .eq("id", clientId)
        .single();

      if (error || !data) {
        return null;
      }

      const businessClient = await this.transformToBusinessClient(data);

      // Add primary staff information if available
      if (data.primary_staff) {
        (businessClient as any).primaryStaff = {
          id: data.primary_staff.id,
          name: data.primary_staff.name,
          email: data.primary_staff.email,
        };
      }

      return businessClient;
    } catch (error) {
      await LoggingService.logError(
        "get_client_details_failed",
        error instanceof Error ? error : new Error(String(error)),
        {
          clientId,
        },
      );
      return null;
    }
  }

  /**
   * Get all notes for a client
   */
  async getClientNotes(clientId: string): Promise<ClientNote[]> {
    try {
      const { data, error } = await this.supabaseClient
        .from("client_notes")
        .select(
          `
          *,
          author:users!client_notes_created_by_fkey (
            name
          )
        `,
        )
        .eq("client_id", clientId)
        .order("created_at", { ascending: false });

      if (error) {
        throw new Error(error.message);
      }

      return (data || []).map((note) => ({
        id: note.id,
        clientId: note.client_id,
        salonId: note.salon_id,
        content: note.content,
        noteType: note.note_type,
        createdAt: new Date(note.created_at),
        createdBy: note.created_by,
        authorName: note.author?.name,
        isPrivate: note.is_private || false,
      }));
    } catch (error) {
      await LoggingService.logError(
        "get_client_notes_failed",
        error instanceof Error ? error : new Error(String(error)),
        {
          clientId,
        },
      );
      return [];
    }
  }

  /**
   * Get all photos for a client
   */
  async getClientPhotos(clientId: string): Promise<ClientPhoto[]> {
    try {
      const { data, error } = await this.supabaseClient
        .from("client_photos")
        .select(
          `
          *,
          author:users!client_photos_created_by_fkey (
            name
          )
        `,
        )
        .eq("client_id", clientId)
        .order("created_at", { ascending: false });

      if (error) {
        throw new Error(error.message);
      }

      return (data || []).map((photo) => ({
        id: photo.id,
        clientId: photo.client_id,
        salonId: photo.salon_id,
        appointmentId: photo.appointment_id,
        imageUrl: photo.image_url,
        thumbnailUrl: photo.thumbnail_url,
        photoType: photo.photo_type,
        serviceType: photo.service_type,
        description: photo.description,
        createdAt: new Date(photo.created_at),
        createdBy: photo.created_by,
        authorName: photo.author?.name,
        fileSize: photo.file_size || 0,
        dimensions: photo.dimensions,
      }));
    } catch (error) {
      await LoggingService.logError(
        "get_client_photos_failed",
        error instanceof Error ? error : new Error(String(error)),
        {
          clientId,
        },
      );
      return [];
    }
  }

  /**
   * Get service history for a client
   */
  async getServiceHistory(
    clientId: string,
    limit = 50,
  ): Promise<ServiceHistoryItem[]> {
    try {
      const { data, error } = await this.supabaseClient
        .from("appointments")
        .select(
          `
          id,
          start_time,
          notes,
          total_price,
          staff:users!appointments_staff_id_fkey (
            name
          ),
          appointment_services (
            id,
            price,
            duration_minutes,
            service:services (
              id,
              name,
              category
            )
          )
        `,
        )
        .eq("client_id", clientId)
        .eq("status", "completed")
        .order("start_time", { ascending: false })
        .limit(limit);

      if (error) {
        throw new Error(error.message);
      }

      const history: ServiceHistoryItem[] = [];

      for (const appointment of data || []) {
        const services = (appointment.appointment_services || []).map((as) => ({
          id: as.service?.id || "",
          name: as.service?.name || "Unknown Service",
          category: as.service?.category || "",
          price: as.price || 0,
          duration: as.duration_minutes || 0,
        }));

        // Get photos for this appointment
        const photos = await this.getClientPhotos(clientId);
        const appointmentPhotos = photos.filter(
          (photo) => photo.appointmentId === appointment.id,
        );

        history.push({
          id: appointment.id,
          appointmentId: appointment.id,
          date: new Date(appointment.start_time),
          services,
          staffName: appointment.staff?.name || "スタッフ",
          totalAmount: appointment.total_price || 0,
          notes: appointment.notes,
          photos: appointmentPhotos,
        });
      }

      return history;
    } catch (error) {
      await LoggingService.logError(
        "get_service_history_failed",
        error instanceof Error ? error : new Error(String(error)),
        {
          clientId,
          limit,
        },
      );
      return [];
    }
  }

  /**
   * Add a note to a client with author tracking
   */
  async addClientNote(
    clientId: string,
    content: string,
    noteType: ClientNote["noteType"] = "general",
  ): Promise<OperationResult<ClientNote>> {
    try {
      if (!content.trim()) {
        return {
          success: false,
          error: "メモの内容を入力してください",
        };
      }

      const {
        data: { user },
      } = await this.supabaseClient.auth.getUser();
      if (!user) {
        throw new Error("認証が必要です");
      }

      const salonId = await this.getCurrentSalonId();

      const { data: noteData, error } = await this.supabaseClient
        .from("client_notes")
        .insert({
          salon_id: salonId,
          client_id: clientId,
          content: content.trim(),
          note_type: noteType,
          created_by: user.id,
          is_private: false,
        })
        .select(
          `
          *,
          author:users!client_notes_created_by_fkey (
            name
          )
        `,
        )
        .single();

      if (error) {
        throw new Error(error.message);
      }

      const clientNote: ClientNote = {
        id: noteData.id,
        clientId: noteData.client_id,
        salonId: noteData.salon_id,
        content: noteData.content,
        noteType: noteData.note_type,
        createdAt: new Date(noteData.created_at),
        createdBy: noteData.created_by,
        authorName: noteData.author?.name,
        isPrivate: noteData.is_private,
      };

      // Clear related caches
      this.clearCacheByPattern(`client-profile-${clientId}`);

      await LoggingService.logInfo("client_note_added", {
        clientId,
        noteType,
        contentLength: content.length,
      });

      return {
        success: true,
        data: clientNote,
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : JAPANESE_TERMS.genericError;

      await LoggingService.logError(
        "add_client_note_failed",
        error instanceof Error ? error : new Error(String(error)),
        {
          clientId,
          noteType,
          contentLength: content.length,
        },
      );

      return {
        success: false,
        error: errorMessage,
      };
    }
  }

  /**
   * Upload client photo with compression and storage optimization
   */
  async uploadClientPhoto(
    clientId: string,
    appointmentId: string | null,
    imageUri: string,
    photoType: ClientPhoto["photoType"],
    serviceType?: string,
  ): Promise<OperationResult<ClientPhoto>> {
    try {
      // Validate file size
      const fileInfo = await FileSystem.getInfoAsync(imageUri);
      if (!fileInfo.exists) {
        return {
          success: false,
          error: "画像ファイルが見つかりません",
        };
      }

      if (fileInfo.size && fileInfo.size > this.MAX_FILE_SIZE) {
        return {
          success: false,
          error: `画像サイズは${this.MAX_FILE_SIZE / (1024 * 1024)}MB以下にしてください`,
        };
      }

      // Compress image
      const compressedImage = await this.compressImage(imageUri, {
        maxWidth: 1920,
        maxHeight: 1920,
        quality: 0.8,
        format: "jpeg",
      });

      const {
        data: { user },
      } = await this.supabaseClient.auth.getUser();
      if (!user) {
        throw new Error("認証が必要です");
      }

      const salonId = await this.getCurrentSalonId();
      const fileName = `${salonId}/${clientId}/${Date.now()}-${photoType}.jpg`;

      // Upload to Supabase Storage
      const { data: uploadData, error: uploadError } =
        await this.supabaseClient.storage
          .from("client-photos")
          .upload(fileName, {
            uri: compressedImage.uri,
            type: "image/jpeg",
          } as any);

      if (uploadError) {
        throw new Error(uploadError.message);
      }

      // Get public URL
      const { data: urlData } = this.supabaseClient.storage
        .from("client-photos")
        .getPublicUrl(fileName);

      // Save photo record to database
      const { data: photoData, error: dbError } = await this.supabaseClient
        .from("client_photos")
        .insert({
          salon_id: salonId,
          client_id: clientId,
          appointment_id: appointmentId,
          image_url: urlData.publicUrl,
          photo_type: photoType,
          service_type: serviceType,
          file_size: compressedImage.fileSize,
          dimensions: {
            width: compressedImage.width,
            height: compressedImage.height,
          },
          created_by: user.id,
        })
        .select(
          `
          *,
          author:users!client_photos_created_by_fkey (
            name
          )
        `,
        )
        .single();

      if (dbError) {
        // Clean up uploaded file
        await this.supabaseClient.storage
          .from("client-photos")
          .remove([fileName]);

        throw new Error(dbError.message);
      }

      const clientPhoto: ClientPhoto = {
        id: photoData.id,
        clientId: photoData.client_id,
        salonId: photoData.salon_id,
        appointmentId: photoData.appointment_id,
        imageUrl: photoData.image_url,
        photoType: photoData.photo_type,
        serviceType: photoData.service_type,
        description: photoData.description,
        createdAt: new Date(photoData.created_at),
        createdBy: photoData.created_by,
        authorName: photoData.author?.name,
        fileSize: photoData.file_size,
        dimensions: photoData.dimensions,
      };

      // Clear related caches
      this.clearCacheByPattern(`client-profile-${clientId}`);

      await LoggingService.logInfo("client_photo_uploaded", {
        clientId,
        appointmentId,
        photoType,
        fileSize: compressedImage.fileSize,
        dimensions: `${compressedImage.width}x${compressedImage.height}`,
      });

      return {
        success: true,
        data: clientPhoto,
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : JAPANESE_TERMS.genericError;

      await LoggingService.logError(
        "upload_client_photo_failed",
        error instanceof Error ? error : new Error(String(error)),
        {
          clientId,
          appointmentId,
          photoType,
          serviceType,
        },
      );

      return {
        success: false,
        error: errorMessage,
      };
    }
  }

  /**
   * Add service history entry for POS transactions
   */
  async addServiceHistoryEntry(data: {
    clientId: string;
    transactionId: string;
    items: any[];
    totalAmount: number;
    paymentMethod: string;
    staffId?: string;
    type: "pos_transaction" | "appointment";
  }): Promise<OperationResult<ServiceHistoryItem>> {
    try {
      const {
        data: { user },
      } = await this.supabaseClient.auth.getUser();
      if (!user) {
        throw new Error("認証が必要です");
      }

      const salonId = await this.getCurrentSalonId();
      const now = new Date();

      // Create a mock appointment record for POS transactions
      const { data: appointmentData, error: appointmentError } =
        await this.supabaseClient
          .from("appointments")
          .insert({
            salon_id: salonId,
            client_id: data.clientId,
            staff_id: data.staffId || user.id,
            start_time: now.toISOString(),
            end_time: new Date(now.getTime() + 30 * 60 * 1000).toISOString(), // 30 minutes
            status: "completed",
            total_price: data.totalAmount,
            notes: `POS取引 - ${data.paymentMethod}での支払い`,
            appointment_type: "walk_in",
            created_by: user.id,
            created_at: now.toISOString(),
            updated_at: now.toISOString(),
          })
          .select()
          .single();

      if (appointmentError) {
        throw new Error(appointmentError.message);
      }

      // Create appointment services for each item
      const appointmentServices = data.items.map((item) => ({
        appointment_id: appointmentData.id,
        service_id: item.id,
        price: item.totalPrice || item.price,
        duration_minutes: 30, // Default duration for POS items
        created_at: now.toISOString(),
      }));

      if (appointmentServices.length > 0) {
        const { error: servicesError } = await this.supabaseClient
          .from("appointment_services")
          .insert(appointmentServices);

        if (servicesError) {
          console.error(
            "Failed to create appointment services:",
            servicesError,
          );
        }
      }

      // Update client visit statistics using RPC function for atomic updates
      const { error: updateError } = await this.supabaseClient.rpc(
        "update_client_stats",
        {
          client_id: data.clientId,
          visit_increment: 1,
          spending_increment: data.totalAmount,
          last_visit_date: now.toISOString(),
        },
      );

      if (updateError) {
        console.error("Failed to update client statistics:", updateError);
        // Try fallback approach with manual calculation
        try {
          const { data: currentClient } = await this.supabaseClient
            .from("clients")
            .select("total_visits, total_spent")
            .eq("id", data.clientId)
            .single();

          if (currentClient) {
            await this.supabaseClient
              .from("clients")
              .update({
                total_visits: (currentClient.total_visits || 0) + 1,
                total_spent:
                  (currentClient.total_spent || 0) + data.totalAmount,
                last_visit: now.toISOString(),
                updated_at: now.toISOString(),
              })
              .eq("id", data.clientId);
          }
        } catch (fallbackError) {
          console.error("Fallback client stats update failed:", fallbackError);
        }
      }

      // Create service history item
      const serviceHistoryItem: ServiceHistoryItem = {
        id: appointmentData.id,
        appointmentId: appointmentData.id,
        date: now,
        services: data.items.map((item) => ({
          id: item.id,
          name: item.name,
          category: item.type === "service" ? "サービス" : "商品",
          price: item.totalPrice || item.price,
          duration: 30,
        })),
        staffName: "POS Staff", // Would be populated from staff data
        totalAmount: data.totalAmount,
        notes: `POS取引 - ${data.paymentMethod}での支払い`,
      };

      // Clear related caches
      this.clearCacheByPattern(`client-profile-${data.clientId}`);
      this.clearCacheByPattern("clients-");

      await LoggingService.logInfo("service_history_entry_created", {
        clientId: data.clientId,
        transactionId: data.transactionId,
        totalAmount: data.totalAmount,
        itemCount: data.items.length,
        paymentMethod: data.paymentMethod,
        type: data.type,
      });

      return {
        success: true,
        data: serviceHistoryItem,
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : JAPANESE_TERMS.genericError;

      await LoggingService.logError(
        "add_service_history_entry_failed",
        error instanceof Error ? error : new Error(String(error)),
        {
          data,
        },
      );

      return {
        success: false,
        error: errorMessage,
      };
    }
  }

  /**
   * Update client preferences and allergies
   */
  async updateClientPreferences(
    clientId: string,
    preferences: ClientPreferences,
  ): Promise<OperationResult<BusinessClient>> {
    try {
      const { error } = await this.supabaseClient
        .from("clients")
        .update({
          preferences_allergies: preferences,
          updated_at: new Date().toISOString(),
        })
        .eq("id", clientId);

      if (error) {
        throw new Error(error.message);
      }

      // Get updated client
      const updatedClient = await this.getClientDetails(clientId);
      if (!updatedClient) {
        throw new Error("更新されたお客様情報の取得に失敗しました");
      }

      // Clear related caches
      this.clearCacheByPattern(`client-profile-${clientId}`);
      this.clearCacheByPattern("clients-");

      await LoggingService.logInfo("client_preferences_updated", {
        clientId,
        preferencesCount: Object.keys(preferences).length,
      });

      return {
        success: true,
        data: updatedClient,
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : JAPANESE_TERMS.genericError;

      await LoggingService.logError(
        "update_client_preferences_failed",
        error instanceof Error ? error : new Error(String(error)),
        {
          clientId,
          preferences,
        },
      );

      return {
        success: false,
        error: errorMessage,
      };
    }
  }

  // =============================================================================
  // CLIENT-002: JAPANESE VALIDATION METHODS
  // =============================================================================

  /**
   * Comprehensive Japanese client data validation
   */
  private async validateJapaneseClientData(
    clientData: ClientFormData,
  ): Promise<{
    isValid: boolean;
    error?: string;
  }> {
    // Required field validation with Japanese messaging
    if (!clientData.familyName || !clientData.familyName.trim()) {
      return {
        isValid: false,
        error: "お客様の姓を入力してください",
      };
    }

    if (!clientData.givenName || !clientData.givenName.trim()) {
      return {
        isValid: false,
        error: "お客様の名を入力してください",
      };
    }

    if (!clientData.phone || !clientData.phone.trim()) {
      return {
        isValid: false,
        error: "電話番号を入力してください",
      };
    }

    // Japanese name validation
    const nameValidation = this.validateJapaneseName(
      clientData.familyName,
      clientData.givenName,
    );
    if (!nameValidation.isValid) {
      return nameValidation;
    }

    // Phone number validation with Japanese format
    const phoneValidation = this.validateJapanesePhoneNumber(clientData.phone);
    if (!phoneValidation.isValid) {
      return phoneValidation;
    }

    // Email validation (optional but must be valid if provided)
    if (clientData.email && clientData.email.trim()) {
      const emailValidation = this.validateEmail(clientData.email);
      if (!emailValidation.isValid) {
        return emailValidation;
      }
    }

    // Japanese address validation (optional)
    if (clientData.address || clientData.postalCode) {
      const addressValidation = this.validateJapaneseAddress(
        clientData.postalCode,
        clientData.address,
      );
      if (!addressValidation.isValid) {
        return addressValidation;
      }
    }

    // Birthday validation (optional but must be reasonable if provided)
    if (clientData.birthday) {
      const birthdayValidation = this.validateBirthday(clientData.birthday);
      if (!birthdayValidation.isValid) {
        return birthdayValidation;
      }
    }

    return { isValid: true };
  }

  /**
   * Validate Japanese names with proper character handling
   */
  private validateJapaneseName(
    familyName: string,
    givenName: string,
  ): {
    isValid: boolean;
    error?: string;
  } {
    // Check for reasonable length
    if (familyName.length > 20) {
      return {
        isValid: false,
        error: "姓は20文字以内で入力してください",
      };
    }

    if (givenName.length > 20) {
      return {
        isValid: false,
        error: "名は20文字以内で入力してください",
      };
    }

    // Check for invalid characters (allow Japanese, alphanumeric, some symbols)
    const validNamePattern = /^[ひらがなカタカナ漢字a-zA-Z0-9\s\-\・]+$/;

    if (!validNamePattern.test(familyName)) {
      return {
        isValid: false,
        error: "姓に使用できない文字が含まれています",
      };
    }

    if (!validNamePattern.test(givenName)) {
      return {
        isValid: false,
        error: "名に使用できない文字が含まれています",
      };
    }

    return { isValid: true };
  }

  /**
   * Validate Japanese phone numbers
   */
  private validateJapanesePhoneNumber(phone: string): {
    isValid: boolean;
    error?: string;
  } {
    // Remove all non-digit characters for validation
    const digitsOnly = phone.replace(/[^\d]/g, "");

    // Japanese mobile numbers start with 0 and are typically 11 digits
    // Landlines can be 10-11 digits
    if (digitsOnly.length < 10) {
      return {
        isValid: false,
        error:
          "電話番号が短すぎます。正しい形式で入力してください（例：090-1234-5678）",
      };
    }

    if (digitsOnly.length > 11) {
      return {
        isValid: false,
        error:
          "電話番号が長すぎます。正しい形式で入力してください（例：090-1234-5678）",
      };
    }

    // Check for valid Japanese phone number patterns
    if (digitsOnly.length === 11) {
      // Mobile numbers: 090, 080, 070
      if (!/^(090|080|070)/.test(digitsOnly)) {
        return {
          isValid: false,
          error: "携帯電話番号は090、080、または070で始まる必要があります",
        };
      }
    } else if (digitsOnly.length === 10) {
      // Landline numbers: start with 0 but not 090/080/070
      if (!digitsOnly.startsWith("0") || /^(090|080|070)/.test(digitsOnly)) {
        return {
          isValid: false,
          error: "固定電話番号の形式が正しくありません",
        };
      }
    }

    return { isValid: true };
  }

  /**
   * Validate email addresses
   */
  private validateEmail(email: string): {
    isValid: boolean;
    error?: string;
  } {
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    if (!emailPattern.test(email)) {
      return {
        isValid: false,
        error:
          "正しいメールアドレスの形式で入力してください（例：example@email.com）",
      };
    }

    if (email.length > 254) {
      return {
        isValid: false,
        error: "メールアドレスが長すぎます",
      };
    }

    return { isValid: true };
  }

  /**
   * Validate Japanese addresses and postal codes
   */
  private validateJapaneseAddress(
    postalCode?: string,
    address?: string,
  ): {
    isValid: boolean;
    error?: string;
  } {
    if (postalCode) {
      // Japanese postal code format: 123-4567
      const postalPattern = /^\d{3}-\d{4}$/;
      const digitsOnly = postalCode.replace(/[^\d]/g, "");

      if (digitsOnly.length !== 7) {
        return {
          isValid: false,
          error: "郵便番号は7桁の数字で入力してください（例：123-4567）",
        };
      }

      if (!postalPattern.test(postalCode) && postalCode !== digitsOnly) {
        return {
          isValid: false,
          error: "郵便番号は「123-4567」の形式で入力してください",
        };
      }
    }

    if (address && address.length > 200) {
      return {
        isValid: false,
        error: "住所は200文字以内で入力してください",
      };
    }

    return { isValid: true };
  }

  /**
   * Validate birthday dates
   */
  private validateBirthday(birthday: Date | string): {
    isValid: boolean;
    error?: string;
  } {
    const birthDate =
      typeof birthday === "string" ? new Date(birthday) : birthday;

    if (isNaN(birthDate.getTime())) {
      return {
        isValid: false,
        error: "正しい生年月日を入力してください",
      };
    }

    const today = new Date();
    const age = today.getFullYear() - birthDate.getFullYear();

    if (birthDate > today) {
      return {
        isValid: false,
        error: "生年月日は今日より前の日付で入力してください",
      };
    }

    if (age > 120) {
      return {
        isValid: false,
        error: "生年月日を正しく入力してください",
      };
    }

    return { isValid: true };
  }

  /**
   * Enhanced duplicate client checking with fuzzy name matching
   */
  private async checkForDuplicateClient(checkData: {
    phone: string;
    familyName: string;
    givenName: string;
  }): Promise<{
    hasDuplicate: boolean;
    message?: string;
  }> {
    try {
      // Check for exact phone number match (primary key)
      const phoneCheck = await this.findClientByPhone(checkData.phone);
      if (phoneCheck) {
        return {
          hasDuplicate: true,
          message: `この電話番号（${checkData.phone}）は既に${phoneCheck.formalName}として登録されています`,
        };
      }

      // Check for similar names with same phone pattern
      const phonePattern = checkData.phone
        .replace(/[^\d]/g, "")
        .substring(0, 8);
      const { data: similarClients } = await this.supabaseClient
        .from("clients")
        .select("id, family_name, given_name, phone")
        .or(
          `phone.like.%${phonePattern}%,and(family_name.eq.${checkData.familyName},given_name.eq.${checkData.givenName})`,
        )
        .limit(5);

      if (similarClients && similarClients.length > 0) {
        const exactNameMatch = similarClients.find(
          (client) =>
            client.family_name === checkData.familyName &&
            client.given_name === checkData.givenName,
        );

        if (exactNameMatch) {
          return {
            hasDuplicate: true,
            message: `${formatCustomerName(checkData.familyName, checkData.givenName)}は既に登録されています（電話番号：${this.formatPhoneNumber(exactNameMatch.phone)}）`,
          };
        }

        // Check for very similar phone numbers (possible typos)
        const similarPhoneClient = similarClients.find((client) => {
          const clientPhoneDigits = client.phone.replace(/[^\d]/g, "");
          const checkPhoneDigits = checkData.phone.replace(/[^\d]/g, "");

          // Check if phone numbers differ by only 1-2 digits
          if (clientPhoneDigits.length === checkPhoneDigits.length) {
            let differences = 0;
            for (let i = 0; i < clientPhoneDigits.length; i++) {
              if (clientPhoneDigits[i] !== checkPhoneDigits[i]) {
                differences++;
              }
            }
            return differences <= 2;
          }
          return false;
        });

        if (similarPhoneClient) {
          return {
            hasDuplicate: true,
            message: `類似の電話番号を持つお客様が既に登録されています（${formatCustomerName(similarPhoneClient.family_name, similarPhoneClient.given_name)} - ${this.formatPhoneNumber(similarPhoneClient.phone)}）。電話番号をご確認ください`,
          };
        }
      }

      return { hasDuplicate: false };
    } catch (error) {
      LoggingService.logError(
        "duplicate_check_failed",
        error instanceof Error ? error : new Error(String(error)),
        {
          checkData,
        },
      );

      // If duplicate check fails, proceed with creation but log the issue
      return { hasDuplicate: false };
    }
  }

  // =============================================================================
  // HELPER METHODS
  // =============================================================================

  /**
   * Format phone number to Japanese standard: XXX-XXXX-XXXX
   */
  formatPhoneNumber(phone: string): string {
    return formatJapanesePhone(phone);
  }

  /**
   * Enrich clients array with statistics
   */
  private async enrichClientsWithStats(
    clients: BusinessClient[],
  ): Promise<(BusinessClient & { stats: ClientStats })[]> {
    return Promise.all(
      clients.map(async (client) => ({
        ...client,
        stats: await this.calculateClientStats(client.id),
      })),
    );
  }

  /**
   * Compress image for optimal storage
   */
  async compressImage(
    uri: string,
    options: ImageCompressionOptions,
  ): Promise<{
    uri: string;
    width: number;
    height: number;
    fileSize: number;
  }> {
    try {
      const result = await ImageManipulator.manipulateAsync(
        uri,
        [
          {
            resize: {
              width: options.maxWidth,
              height: options.maxHeight,
            },
          },
        ],
        {
          compress: options.quality,
          format: ImageManipulator.SaveFormat.JPEG,
        },
      );

      const fileInfo = await FileSystem.getInfoAsync(result.uri);

      return {
        uri: result.uri,
        width: result.width,
        height: result.height,
        fileSize: fileInfo.size || 0,
      };
    } catch (error) {
      await LoggingService.logError(
        "image_compression_failed",
        error instanceof Error ? error : new Error(String(error)),
        {
          uri,
          options,
        },
      );
      throw error;
    }
  }

  /**
   * Find client by phone number
   */
  private async findClientByPhone(
    phone: string,
  ): Promise<BusinessClient | null> {
    try {
      const { data, error } = await this.supabaseClient
        .from("clients")
        .select("*")
        .eq("phone", phone)
        .single();

      if (error || !data) {
        return null;
      }

      return await this.transformToBusinessClient(data);
    } catch (error) {
      return null;
    }
  }

  /**
   * Calculate client statistics
   */
  private async calculateClientStats(clientId: string): Promise<ClientStats> {
    try {
      // Get appointment history
      const { data: appointments, error } = await this.supabaseClient
        .from("appointments")
        .select(
          `
          total_price,
          start_time,
          status,
          appointment_services (
            service:services (
              name
            )
          )
        `,
        )
        .eq("client_id", clientId)
        .eq("status", "completed")
        .order("start_time", { ascending: false });

      if (error) {
        throw new Error(error.message);
      }

      const completedAppointments = appointments || [];
      const totalVisits = completedAppointments.length;
      const totalSpent = completedAppointments.reduce(
        (sum, apt) => sum + (apt.total_price || 0),
        0,
      );
      const averageServiceValue =
        totalVisits > 0 ? totalSpent / totalVisits : 0;

      const lastVisitDate =
        totalVisits > 0
          ? new Date(completedAppointments[0].start_time)
          : undefined;

      // Calculate favorite services
      const serviceCount = new Map<string, number>();
      completedAppointments.forEach((apt) => {
        apt.appointment_services?.forEach((as) => {
          const serviceName = as.service?.name;
          if (serviceName) {
            serviceCount.set(
              serviceName,
              (serviceCount.get(serviceName) || 0) + 1,
            );
          }
        });
      });

      const favoriteServices = Array.from(serviceCount.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([service]) => service);

      // Get next appointment
      const { data: nextAppointments } = await this.supabaseClient
        .from("appointments")
        .select("start_time")
        .eq("client_id", clientId)
        .in("status", ["confirmed", "scheduled"])
        .gte("start_time", new Date().toISOString())
        .order("start_time", { ascending: true })
        .limit(1);

      const nextAppointment = nextAppointments?.[0]
        ? new Date(nextAppointments[0].start_time)
        : undefined;

      return {
        totalVisits,
        totalSpent,
        lastVisitDate,
        averageServiceValue,
        favoriteServices,
        loyaltyLevel: this.calculateLoyaltyLevel(totalVisits, totalSpent),
        nextAppointment,
      };
    } catch (error) {
      await LoggingService.logError(
        "calculate_client_stats_failed",
        error instanceof Error ? error : new Error(String(error)),
        {
          clientId,
        },
      );

      return {
        totalVisits: 0,
        totalSpent: 0,
        averageServiceValue: 0,
        favoriteServices: [],
        loyaltyLevel: "new",
      };
    }
  }

  /**
   * Calculate loyalty level based on visits and spending
   */
  private calculateLoyaltyLevel(
    totalVisits: number,
    totalSpent: number,
  ): "new" | "regular" | "vip" {
    if (totalVisits >= 20 || totalSpent >= 100000) {
      // ¥100,000
      return "vip";
    } else if (totalVisits >= 5 || totalSpent >= 30000) {
      // ¥30,000
      return "regular";
    } else {
      return "new";
    }
  }

  /**
   * Transform database client to business client
   */
  private async transformToBusinessClient(data: any): Promise<BusinessClient> {
    const authenticatedSalonId = await this.getCurrentSalonId();

    return {
      id: data.id,
      salonId: authenticatedSalonId,
      familyName: data.family_name,
      givenName: data.given_name,
      nameRomaji: data.name_romaji,
      phone: data.phone,
      email: data.email,
      lineId: data.line_id,
      birthday: data.birthday ? new Date(data.birthday) : undefined,
      gender: data.gender,
      postalCode: data.postal_code,
      address: data.address,
      notes: data.notes,
      photoUrl: data.photo_url,
      lastVisit: data.last_visit ? new Date(data.last_visit) : undefined,
      totalVisits: data.total_visits || 0,
      totalSpent: data.total_spent || 0,
      preferences: data.preferences_allergies,
      photoConsent: data.photo_consent || false,
      marketingConsent: data.marketing_consent || false,
      primaryStaffId: data.primary_staff_id,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
      createdBy: data.created_by,

      // Computed properties
      displayName: `${data.family_name} ${data.given_name}`,
      formalName: formatCustomerName(data.family_name, data.given_name),
      formattedPhone: this.formatPhoneNumber(data.phone),
      age: data.birthday
        ? this.calculateAge(new Date(data.birthday))
        : undefined,
      loyaltyLevel: this.calculateLoyaltyLevel(
        data.total_visits || 0,
        data.total_spent || 0,
      ),
    };
  }

  /**
   * Transform client to list item format
   */
  private transformToClientListItem(data: any): ClientListItem {
    return {
      id: data.id,
      displayName: `${data.family_name} ${data.given_name}`,
      formalName: formatCustomerName(data.family_name, data.given_name),
      phone: this.formatPhoneNumber(data.phone),
      email: data.email,
      photoUrl: data.photo_url,
      lastVisit: data.last_visit ? new Date(data.last_visit) : undefined,
      totalVisits: data.total_visits || 0,
      totalSpent: data.total_spent || 0,
      loyaltyLevel: this.calculateLoyaltyLevel(
        data.total_visits || 0,
        data.total_spent || 0,
      ),
    };
  }

  /**
   * Calculate age from birthday
   */
  private calculateAge(birthday: Date): number {
    const today = new Date();
    let age = today.getFullYear() - birthday.getFullYear();
    const monthDiff = today.getMonth() - birthday.getMonth();

    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthday.getDate())
    ) {
      age--;
    }

    return age;
  }

  /**
   * Queue offline operation
   */
  private async queueOfflineOperation(
    operation: "create" | "update" | "delete",
    data: any,
  ): Promise<OperationResult<BusinessClient>> {
    const offlineOperation: OfflineClientOperation = {
      id: generateUUID(),
      operation,
      clientData: data,
      timestamp: new Date(),
      retryCount: 0,
      maxRetries: 3,
    };

    this.offlineQueue.push(offlineOperation);
    await OfflineService.queueOperation(
      `client_${operation}`,
      offlineOperation,
    );

    // Return mock success for offline mode
    return {
      success: true,
      data: await this.createMockClient(data),
    };
  }

  /**
   * Create mock client for offline mode
   */
  private async createMockClient(clientData: any): Promise<BusinessClient> {
    const authenticatedSalonId = await this.getCurrentSalonId();

    return {
      id: generateUUID(),
      salonId: authenticatedSalonId,
      familyName: clientData.familyName,
      givenName: clientData.givenName,
      nameRomaji: clientData.nameRomaji || "",
      phone: this.formatPhoneNumber(clientData.phone),
      email: clientData.email,
      lineId: clientData.lineId,
      birthday: clientData.birthday ? new Date(clientData.birthday) : undefined,
      gender: clientData.gender,
      postalCode: clientData.postalCode,
      address: clientData.address,
      notes: clientData.notes,
      totalVisits: 0,
      totalSpent: 0,
      preferences: clientData.preferences,
      photoConsent: clientData.photoConsent || false,
      marketingConsent: clientData.marketingConsent || false,
      createdAt: new Date(),
      updatedAt: new Date(),

      // Computed properties
      displayName: `${clientData.familyName} ${clientData.givenName}`,
      formalName: formatCustomerName(
        clientData.familyName,
        clientData.givenName,
      ),
      formattedPhone: this.formatPhoneNumber(clientData.phone),
      age: clientData.birthday
        ? this.calculateAge(new Date(clientData.birthday))
        : undefined,
      loyaltyLevel: "new" as const,
    };
  }

  /**
   * Initialize offline support
   */
  private async initializeOfflineSupport(): Promise<void> {
    try {
      if (typeof window !== "undefined") {
        window.addEventListener("online", () => {
          this.isOnline = true;
          this.processOfflineQueue();
        });

        window.addEventListener("offline", () => {
          this.isOnline = false;
        });

        this.isOnline = navigator.onLine;
      }

      const queuedOperations =
        await OfflineService.getQueuedOperations("client");
      this.offlineQueue = queuedOperations.map((op) => op.data);
    } catch (error) {
      LoggingService.logError(
        "client_offline_support_init_failed",
        error instanceof Error ? error : new Error(String(error)),
        {},
      );
    }
  }

  /**
   * Process offline queue when connection is restored
   */
  private async processOfflineQueue(): Promise<void> {
    if (!this.isOnline || this.offlineQueue.length === 0) {
      return;
    }

    const operations = [...this.offlineQueue];
    this.offlineQueue = [];

    for (const operation of operations) {
      try {
        switch (operation.operation) {
          case "create":
            await this.createClient(operation.clientData);
            break;
          case "update":
            // Implementation would handle update
            break;
          case "delete":
            // Implementation would handle delete
            break;
        }

        await OfflineService.removeQueuedOperation(
          `client_${operation.operation}`,
          operation.id,
        );
      } catch (error) {
        operation.retryCount++;

        if (operation.retryCount < operation.maxRetries) {
          this.offlineQueue.push(operation);
        } else {
          await LoggingService.logError(
            "client_offline_operation_max_retries",
            error instanceof Error ? error : new Error(String(error)),
            {
              operation,
            },
          );
          await OfflineService.removeQueuedOperation(
            `client_${operation.operation}`,
            operation.id,
          );
        }
      }
    }
  }

  // Cache management methods
  private isCacheValid(key: string): boolean {
    const cached = this.cache.get(key);
    if (!cached) return false;

    const isExpired = Date.now() - cached.timestamp.getTime() > this.CACHE_TTL;
    if (isExpired) {
      this.cache.delete(key);
      return false;
    }

    return true;
  }

  private getFromCache<T>(key: string): T {
    return this.cache.get(key)?.data;
  }

  private setCache(key: string, data: any): void {
    this.cache.set(key, { data, timestamp: new Date() });
  }

  private clearCacheByPattern(pattern: string): void {
    for (const key of this.cache.keys()) {
      if (key.includes(pattern)) {
        this.cache.delete(key);
      }
    }
  }
}

/**
 * Singleton instance
 */
export const clientService = new ClientServiceImpl();
export default clientService;
