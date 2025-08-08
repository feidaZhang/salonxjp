/**
 * TypeScript interfaces for ClientService.ts
 * Created to eliminate 'any' types and provide strict type safety for Japanese customer management
 *
 * This file contains business logic interfaces for お客様 operations with cultural compliance
 */

import type {
  BusinessClient,
  ClientFormData,
  ClientListItem,
} from "@salonx/shared-types";

/**
 * Offline client operation data structure
 * Used for queueing client operations when network is unavailable
 */
export interface OfflineClientOperationData {
  clientData: Partial<ClientFormData> & {
    id?: string;
    familyName?: string;
    givenName?: string;
    phone?: string;
    email?: string;
  };
}

/**
 * Client cache entry with timestamp
 * Used for performance optimization in client data caching
 */
export interface ClientCacheEntry {
  data: BusinessClient | ClientListItem[] | ClientListItem;
  timestamp: Date;
}

/**
 * Database client result from Supabase queries
 * Maps to clients table structure with Japanese fields
 */
export interface DatabaseClientResult {
  id: string;
  salon_id: string;
  family_name: string;
  given_name: string;
  name_romaji?: string;
  phone?: string;
  email?: string;
  line_id?: string;
  date_of_birth?: string;
  gender?: string;
  address?: string;
  postal_code?: string;
  emergency_contact?: string;
  emergency_phone?: string;
  preferences?: Record<string, unknown>;
  allergies?: string[];
  notes?: string;
  created_at: string;
  updated_at: string;
  last_visit?: string;
  total_visits?: number;
  total_spent?: number;
  is_active: boolean;
  profile_image_url?: string;
}

/**
 * Client search result optimized for tablet UI
 * Used in optimized client listing with performance metrics
 */
export interface OptimizedClientSearchResult {
  id: string;
  familyName: string;
  givenName: string;
  displayName: string;
  formalName: string; // With 様 honorific
  phone?: string;
  email?: string;
  lastVisit?: Date;
  totalVisits: number;
  totalSpent: number;
  loyaltyLevel: "new" | "regular" | "vip";
  searchRank?: number;
}

/**
 * Service history pagination result
 * Used for paginated service history queries
 */
export interface ServiceHistoryPaginationResult {
  items: Array<{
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
    rating?: number;
    feedback?: string;
  }>;
}

/**
 * Client creation mock data for development/testing
 * Used when creating mock clients for development purposes
 */
export interface MockClientCreationData {
  familyName: string;
  givenName: string;
  phone?: string;
  email?: string;
  preferences?: Record<string, unknown>;
  salonId: string;
}

/**
 * Client transformation result with business logic
 * Used for converting database results to business client objects
 */
export interface ClientTransformationResult extends BusinessClient {
  displayName: string;
  formalName: string;
  loyaltyLevel: "new" | "regular" | "vip";
}

/**
 * Complete client list transformation result
 * Used for converting database arrays to client list items
 */
export interface ClientListTransformationResult {
  clients: ClientListItem[];
  totalCount: number;
  hasMore: boolean;
}
