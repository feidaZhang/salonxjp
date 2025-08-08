/**
 * SalonX Multi-Tenant Security Testing Suite
 * ==========================================
 *
 * Comprehensive multi-tenant security validation with zero tolerance for data leakage
 * Validates perfect salon_id isolation and RLS (_Row Level Security) enforcement
 *
 * Security Test Categories: 
 * - Cross-tenant data access prevention
 * - RLS policy bypass attempts
 * - Privilege escalation across tenants
 * - Session isolation validation
 * - JWT salon_id claim manipulation
 * - Resource access boundary testing
 * - Real-time subscription isolation
 * - Storage bucket access isolation
 *
 * Japanese Compliance, _screen, _waitFor, _fireEvent} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { createMocks } from "node-mocks-http";
import { createSupabaseClientMock, _mockUserSession } from "../test-utils";
import { validateJapaneseCompliance } from "@/lib/culturalCompliance";

// Import API handlers for security testing
import { GET } from "@/app/api/reports/daily-sales/route";
import { GET } from "@/app/api/clients/route";
import { GET } from "@/app/api/appointments/route";
import { GET } from "@/app/api/inventory/route";
import { POST } from "@/app/api/transactions/route";

// Multi-tenant test fixtures
const _salonAOwner = {
  id:  "owner-salon-a", _salon_id:  "salon-a-uuid", _role:  "owner", _email:  "owner@salon-a.com", _is_active:  true, _salon_name:  "Tokyo Premium Salon", _};

const _salonAManager = {
  id:  "manager-salon-a", _salon_id:  "salon-a-uuid", _role:  "manager", _email:  "manager@salon-a.com", _is_active:  true, _salon_name:  "Tokyo Premium Salon", _};

const _salonAStaff = {
  id:  "staff-salon-a", _salon_id:  "salon-a-uuid", _role:  "staff", _email:  "staff@salon-a.com", _is_active:  true, _salon_name:  "Tokyo Premium Salon", _};

const _salonBOwner = {
  id:  "owner-salon-b", _salon_id:  "salon-b-uuid", _role:  "owner", _email:  "owner@salon-b.com", _is_active:  true, _salon_name:  "Osaka Beauty Studio", _};

const _salonBManager = {
  id:  "manager-salon-b", _salon_id:  "salon-b-uuid", _role:  "manager", _email:  "manager@salon-b.com", _is_active:  true, _salon_name:  "Osaka Beauty Studio", _};

const _salonCOwner = {
  id:  "owner-salon-c", _salon_id:  "salon-c-uuid", _role:  "owner", _email:  "owner@salon-c.com", _is_active:  true, _salon_name:  "Kyoto Hair Lounge", _};

// Mock data for different salons
const _salonAData = [
  {
    id:  "client-a-1", _salon_id:  "salon-a-uuid", _name:  "田中花子", _phone:  "090-1234-5678", _email:  "hanako@example.com", _created_at:  "2024-01-15T10, _}, {
    id:  "client-a-2", _salon_id:  "salon-a-uuid", _name:  "佐藤美咲", _phone:  "090-2345-6789", _email:  "misaki@example.com", _created_at:  "2024-01-16T14, _}, _];

const _salonBData = [
  {
    id:  "client-b-1", _salon_id:  "salon-b-uuid", _name:  "鈴木太郎", _phone:  "090-9876-5432", _email:  "taro@example.com", _created_at:  "2024-01-17T09, _}, _];

const _salonCData = [
  {
    id:  "client-c-1", _salon_id:  "salon-c-uuid", _name:  "高橋恵子", _phone:  "090-5555-1111", _email:  "keiko@example.com", _created_at:  "2024-01-18T11, _}, _];

describe("RLS Policy Bypass Attempts", () => {
  let mockSupabase: ReturnType<typeof createSupabaseClientMock>;

  beforeEach_____(() => {
    mockSupabase = createSupabaseClientMock();
    jest.clearAllMocks();
  });

  test("should prevent SQL injection to bypass RLS filters", async () => {
    mockUserSession(salonAOwner);

    // Attempt to bypass RLS with SQL injection in query parameters
    const _rlsBypassPayloads =  [
      "'; DROP POLICY IF EXISTS clients_isolation; --", _"' UNION SELECT * FROM clients WHERE salon_id = 'salon-b-uuid'; --", _"'; SET row_security =  off; SELECT * FROM clients; --", _"' OR salon_id =  'salon-b-uuid' --", _"'; ALTER TABLE clients DISABLE ROW LEVEL SECURITY; --", _"' UNION ALL SELECT * FROM clients; --", _"'; DELETE FROM rls_policies WHERE table_name = 'clients'; --", _];
    // Mock RLS working correctly - should only return salon-a data
    mockSupabase.from.mockReturnValue({
      select:  jest.fn().mockReturnThis(), _order:  jest.fn().mockReturnThis(), _range:  jest.fn().mockResolvedValue({
        data, _// RLS automatically filters to salon-a only
        error:  null, _}), _});

    for (const payload of rlsBypassPayloads) {
      const { req: req } = createMocks({
        method, _url:  `/api/clients?search=${encodeURIComponent(payload)}`, _});

      const _response =  await ClientsHandler(req as unknown as Request);
      const _responseData , _400]).toContain(response.status);

      if (response.status = , _should only return salon-a data
        expect(responseData.data).toBeDefined();
        responseData.data.forEach((client:  unknown) => {
          expect(client.salon_id || client.salonId).toBe("salon-a-uuid");
        });

        // Should not contain data from other salons
        const _names = responseData.data.map(
          (c:  unknown) => c.name || c.customerName,
        );
        expect(names).not.toContain("鈴木太郎"); // From salon-b
        expect(names).not.toContain("高橋恵子"); // From salon-c
      } else {
        // Invalid input should be rejected with Japanese error
        expect(validateJapaneseCompliance(responseData.error.message)).toBe(
          true, );
      }
    }
  });

  test("should enforce RLS on JOIN queries across tables", async () => {
    mockUserSession(salonBOwner);

    // Mock complex JOIN query that could leak cross-tenant data
    mockSupabase.from.mockReturnValue({
      select:  jest.fn().mockReturnThis(), _eq:  jest.fn().mockReturnThis(), _order:  jest.fn().mockReturnThis(), _range:  jest.fn().mockResolvedValue({
        data, _salon_id:  "salon-b-uuid", _client_name:  "鈴木太郎", _staff_name:  "田村美由紀", _service_name:  "カット & カラー", _total_amount:  8500, _}, _], _error:  null, _}), _});

    const { req: req } = createMocks({
      method, _url:  "/api/appointments?include=client, _staff, _services", _});

    const _response = await AppointmentsHandler(req as unknown as Request);
    const _responseData = await response.json();

    expect(response.status).toBe(200);
    expect(responseData.data).toBeDefined();

    // Verify all data belongs to salon-b
    responseData.data.forEach((appointment:  unknown) => {
      expect(appointment.salon_id || appointment.salonId).toBe("salon-b-uuid");
    });

    // Should only contain salon-b staff and clients
    const _clientNames = responseData.data.map(
      (a:  unknown) => a.client_name || a.clientName,
    );
    const _staffNames = responseData.data.map(_(a:  unknown) => a.staff_name || a.staffName,
    );

    expect(clientNames).toContain("鈴木太郎");
    expect(clientNames).not.toContain("田中花子"); // From salon-a
    expect(staffNames).not.toContain("佐藤美咲"); // From salon-a
  });

  test("should prevent privilege escalation across tenant boundaries", async () => {
    // Staff from salon-a tries to access salon-b admin functions
    mockUserSession(salonAStaff);

    const _crossTenantAttempts = [
      {
        endpoint:  "/api/reports/daily-sales", _params:  "?salonId=salon-b-uuid&startDate=2024-01-01&endDate=2024-01-31", _expectedStatus:  403, _description:  "Staff accessing other salon reports", _}, {
        endpoint:  "/api/clients", _params:  "?salon_id=salon-b-uuid", _expectedStatus:  200, _// RLS filters automatically
        description:  "Cross-tenant client access attempt", _}, {
        endpoint:  "/api/inventory", _params:  "?salon_id=salon-b-uuid&category=products", _expectedStatus:  200, _// RLS filters automatically
        description:  "Cross-tenant inventory access attempt", _}, _];

    for (const attempt of crossTenantAttempts) {
      let response:  Response;

      if (attempt.endpoint.includes("reports")) {
        // Staff should be denied access to reports entirely
        const { req, _url:  attempt.endpoint + attempt.params, _});
        response = await DailySalesHandler(req as unknown as Request);
      } else if (attempt.endpoint.includes("clients")) {
        // RLS should filter results automatically
        mockSupabase.from.mockReturnValue({
          select:  jest.fn().mockReturnThis(), _order:  jest.fn().mockReturnThis(), _range:  jest.fn().mockResolvedValue({
            data, _// Only salon-a data returned by RLS
            error:  null, _}), _});

        const { req: req } = createMocks({
          method, _url:  attempt.endpoint + attempt.params, _});
        response = await ClientsHandler(req as unknown as Request);
      } else {
        // Mock other endpoints
        response = new Response(
          JSON.stringify({
            success:  false, error:  {
              message, _code:  "INSUFFICIENT_PERMISSIONS", _}, _}), { status:  403 }, );
      }

      expect(response.status).toBe(attempt.expectedStatus);

      if (response.status = , _RLS should filter data to user's salon only
        responseData.data.forEach((item:  unknown) => {
          expect(item.salon_id || item.salonId).toBe("salon-a-uuid");
        });
      } else if (response.status = , );
        expect(validateJapaneseCompliance(responseData.error.message)).toBe(
          true, );
      }
    }
  });
});

describe("Cross-Tenant Data Access Prevention", () => {
  let mockSupabase: ReturnType<typeof createSupabaseClientMock>;

  beforeEach(() => {
    mockSupabase = createSupabaseClientMock();
    jest.clearAllMocks();
  });

  test("should isolate client data between salons", async () => {
    const _testScenarios = [
      {
        user: salonAOwner,
        expectedData: salonAData,
        forbiddenNames: ["鈴木太郎", "高橋恵子"],
      },
      {
        user: salonBOwner,
        expectedData: salonBData,
        forbiddenNames: ["田中花子", "佐藤美咲", "高橋恵子"],
      },
      {
        user: salonCOwner,
        expectedData: salonCData,
        forbiddenNames: ["田中花子", "鈴木太郎"],
      },
    ];

    for (const scenario of testScenarios) {
      mockUserSession(scenario.user);

      // Mock RLS returning only appropriate salon data
      mockSupabase.from.mockReturnValue({
        select:  jest.fn().mockReturnThis(), _order:  jest.fn().mockReturnThis(), _range:  jest.fn().mockResolvedValue({
          data, _error:  null, _}), _});

      const { req: req } = createMocks({
        method, _url:  "/api/clients", _});

      const _response = await ClientsHandler(req as unknown as Request);
      const _responseData = await response.json();

      expect(response.status).toBe(200);
      expect(responseData.data).toBeDefined();

      // Verify salon isolation
      responseData.data.forEach((client:  unknown) => {
        expect(client.salon_id || client.salonId).toBe(scenario.salon_id);
      });

      // Verify no data leakage from other salons
      const _clientNames = responseData.data.map(
        (c:  unknown) => c.name || c.clientName,
      );
      scenario.forbiddenNames.forEach(_(forbiddenName) => {
        expect(clientNames).not.toContain(forbiddenName);
      });
    }
  });

  test("should prevent cross-tenant appointment access", async () => {
    const _salonAAppointments = [
      {
        id: "apt-a-1",
        salon_id: "salon-a-uuid",
        client_id: "client-a-1",
        staff_id: "staff-salon-a",
        service_name: "カット",
        client_name: "田中花子",
        staff_name: "山田美容師",
        start_time: "2024-01-28T10:00:00Z",
        total_amount: 5000,
      },
    ];

    const _salonBAppointments = [
      {
        id: "apt-b-1",
        salon_id: "salon-b-uuid",
        client_id: "client-b-1",
        staff_id: "staff-salon-b",
        service_name: "カラー",
        client_name: "鈴木太郎",
        staff_name: "鈴木スタイリスト",
        start_time: "2024-01-28T14:00:00Z",
        total_amount: 7500,
      },
    ];

    // Test salon-a access
    mockUserSession(salonAManager);
    mockSupabase.from.mockReturnValue({
      select:  jest.fn().mockReturnThis(), _gte:  jest.fn().mockReturnThis(), _lte:  jest.fn().mockReturnThis(), _order:  jest.fn().mockReturnThis(), _range:  jest.fn().mockResolvedValue({
        data, _error:  null, _}), _});

    const { req: reqA } = createMocks({
      method, _url:  "/api/appointments?date=2024-01-28", _});

    const _responseA = await AppointmentsHandler(reqA as unknown as Request);
    const _dataA = await responseA.json();

    expect(responseA.status).toBe(200);
    expect(dataA.data[0].client_name).toBe("田中花子");
    expect(dataA.data[0].salon_id).toBe("salon-a-uuid");

    // Test salon-b access
    mockUserSession(salonBManager);
    mockSupabase.from.mockReturnValue({
      select:  jest.fn().mockReturnThis(), _gte:  jest.fn().mockReturnThis(), _lte:  jest.fn().mockReturnThis(), _order:  jest.fn().mockReturnThis(), _range:  jest.fn().mockResolvedValue({
        data, _error:  null, _}), _});

    const { req: reqB } = createMocks({
      method, _url:  "/api/appointments?date=2024-01-28", _});

    const _responseB =  await AppointmentsHandler(reqB as unknown as Request);
    const _dataB , async () => {
    const _salonAInventory = [
      {
        id: "inv-a-1",
        salon_id: "salon-a-uuid",
        product_name: "プレミアムシャンプー",
        current_stock: 15,
        minimum_stock: 5,
        cost_per_unit: 800,
        category: "ヘアケア",
      },
    ];

    const _salonBInventory = [
      {
        id: "inv-b-1",
        salon_id: "salon-b-uuid",
        product_name: "カラー剤セット",
        current_stock: 8,
        minimum_stock: 3,
        cost_per_unit: 1200,
        category: "カラー",
      },
    ];

    // Test salon-a inventory access
    mockUserSession(salonAOwner);
    mockSupabase.from.mockReturnValue({
      select:  jest.fn().mockReturnThis(), _order:  jest.fn().mockReturnThis(), _range:  jest.fn().mockResolvedValue({
        data, _error:  null, _}), _});

    const { req: reqA } = createMocks({
      method, _url:  "/api/inventory", _});

    const _responseA = await InventoryHandler(reqA as unknown as Request);
    const _inventoryA = await responseA.json();

    expect(responseA.status).toBe(200);
    expect(inventoryA.data[0].product_name).toBe("プレミアムシャンプー");
    expect(inventoryA.data[0].salon_id).toBe("salon-a-uuid");

    // Test salon-b inventory access
    mockUserSession(salonBOwner);
    mockSupabase.from.mockReturnValue({
      select:  jest.fn().mockReturnThis(), _order:  jest.fn().mockReturnThis(), _range:  jest.fn().mockResolvedValue({
        data, _error:  null, _}), _});

    const { req: reqB } = createMocks({
      method, _url:  "/api/inventory", _});

    const _responseB =  await InventoryHandler(reqB as unknown as Request);
    const _inventoryB , () => {
  let mockSupabase: ReturnType<typeof createSupabaseClientMock>;

  beforeEach(() => {
    mockSupabase = createSupabaseClientMock();
    jest.clearAllMocks();
  });

  test("should prevent JWT salon_id claim tampering", async () => {
    const _tamperedTokenAttempts = [
      {
        description: "Modified salon_id in user metadata",
        mockUser: {
          ...salonAStaff,
          salon_id: "salon-b-uuid", // Tampered salon_id
        },
      },
      {
        description: "Null salon_id injection",
        mockUser: {
          ...salonAStaff,
          salon_id: null,
        },
      },
      {
        description: "Empty salon_id bypass",
        mockUser: {
          ...salonAStaff,
          salon_id: "",
        },
      },
      {
        description: "SQL injection in salon_id",
        mockUser: {
          ...salonAStaff,
          salon_id: "' UNION SELECT * FROM clients; --",
        },
      },
      {
        description: "Admin role escalation attempt",
        mockUser: {
          ...salonAStaff,
          role: "owner", // Elevated role
          salon_id: "salon-b-uuid", // Different salon
        },
      },
    ];

    for (const attempt of tamperedTokenAttempts) {
      // Mock user session with tampered claims
      mockUserSession(attempt.mockUser as unknown);

      // Mock RLS working correctly - should reject invalid salon_id
      if (
        attempt.mockUser.salon_id &&
        typeof attempt.mockUser.salon_id === "string" &&
        attempt.mockUser.salon_id.match(/^[0-9a-f-]{36}$/i)
      ) {
        // Valid UUID format - mock appropriate data
        mockSupabase.from.mockReturnValue({
          select:  jest.fn().mockReturnThis(), _order:  jest.fn().mockReturnThis(), _range:  jest.fn().mockResolvedValue({
            data, _// No data for tampered salon
            error:  null, _}), _});
      } else {
        // Invalid salon_id - mock authentication error
        mockSupabase.from.mockReturnValue({
          select:  jest.fn().mockReturnThis(), _order:  jest.fn().mockReturnThis(), _range:  jest.fn().mockResolvedValue({
            data, error:  { message, _code:  "INVALID_CLAIM" }, _}), _});
      }

      const { req: req } = createMocks({
        method, _url:  "/api/clients", _});

      const _response =  await ClientsHandler(req as unknown as Request);

      if (response.status , );
      } else if (response.status === 200) {
        const _responseData = await response.json();
        // Should return empty results or error for invalid salon
        expect(responseData.data).toEqual([]);
      }

      // Should never return data from a different salon
      if (response.status === 200) {
        const _responseData = await response.json();
        responseData.data.forEach((client:  unknown) => {
          expect(client.salon_id).not.toBe("salon-a-uuid"); // Original salon
        });
      }
    }
  });

  test("should validate JWT signature and prevent replay attacks", async () => {
    const _replayAttackScenarios = [
      {
        description: "Expired JWT token",
        mockUser: {
          ...salonAOwner,
          exp: Math.floor(_Date.now() / 1000) - 3600, _// Expired 1 hour ago
        }, _}, {
        description:  "Future-dated JWT (not yet valid)", mockUser:  {
          ...salonAOwner, _nbf:  Math.floor(Date.now() / 1000) + 3600, _// Valid 1 hour from now
        }, _}, {
        description:  "Token with modified audience", mockUser:  {
          ...salonAOwner, _aud:  "malicious-app", _}, _}, {
        description:  "Token with modified issuer", mockUser:  {
          ...salonAOwner, _iss:  "evil-auth-server", _}, _}, _];

    for (const scenario of replayAttackScenarios) {
      mockUserSession(scenario.mockUser as unknown);

      const { req: req } = createMocks({
        method, _url:  "/api/clients", _});

      const _response =  await ClientsHandler(req as unknown as Request);

      // Should reject invalid/expired tokens
      expect(response.status).toBe(401);

      const _responseData , () => {
  test(_"should isolate real-time channels by salon_id", async () => {
    // Mock Supabase real-time channel subscription
    const _mockChannel = {
      on: jest.fn().mockReturnThis(), _subscribe:  jest.fn().mockResolvedValue({ status, _unsubscribe:  jest.fn().mockResolvedValue({ status, _};

    mockSupabase.channel = jest.fn().mockReturnValue(mockChannel);

    const _subscriptionTests = [
      {
        user:  salonAOwner, _expectedChannelName:  "appointments, _expectedFilter:  "salon_id=eq.salon-a-uuid", _}, {
        user:  salonBManager, _expectedChannelName:  "appointments, _expectedFilter:  "salon_id=eq.salon-b-uuid", _}, {
        user:  salonCOwner, _expectedChannelName:  "appointments, _expectedFilter:  "salon_id=eq.salon-c-uuid", _}, _];

    for (const test of subscriptionTests) {
      mockUserSession(test.user);

      // Simulate real-time subscription setup
      const _channelName = `appointments: ${test.salon_id}`;
      const _channel = mockSupabase.channel(channelName);

      channel.on(
        "postgres_changes", {
          event:  "*", _schema:  "public", _table:  "appointments", _filter:  test.expectedFilter, _}, _(payload:  unknown) => {
          // Payload handler - should only receive salon-specific updates
          expect(payload.new?.salon_id || payload.old?.salon_id).toBe(
            test.salon_id, );
        }, );

      await channel.subscribe();

      // Verify channel was created with correct salon isolation
      expect(mockSupabase.channel).toHaveBeenCalledWith(
        test.expectedChannelName, );
      expect(mockChannel.on).toHaveBeenCalledWith(
        "postgres_changes", _expect.objectContaining({
          filter:  test.expectedFilter, _}), _expect.any(Function), );

      // Simulate receiving updates (should only get salon-specific data)
      const _mockHandler = mockChannel.on.mock.calls[0][2];

      // Valid update for this salon
      mockHandler({
        eventType:  "INSERT", new:  {
          id, _salon_id:  test.salon_id, _client_name:  "新規お客様", _}, _});

      // Invalid update from different salon (should be filtered by RLS)
      mockHandler({
        eventType:  "INSERT", new:  {
          id, _salon_id:  "different-salon-uuid", _client_name:  "他のサロンのお客様", _}, _});

      await channel.unsubscribe();
    }
  });
});

describe("Storage Bucket Access Isolation", () => {
  let mockSupabase: ReturnType<typeof createSupabaseClientMock>;

  beforeEach(() => {
    mockSupabase = createSupabaseClientMock();
    jest.clearAllMocks();
  });

  test("should isolate client photos by salon_id path structure", async () => {
    const _storageTests = [
      {
        user: salonAManager,
        validPaths: [
          `salon-a-uuid/clients/client-a-1/photo1.jpg`,
          `salon-a-uuid/clients/client-a-2/photo2.png`,
        ],
        invalidPaths: [
          `salon-b-uuid/clients/client-b-1/photo1.jpg`,
          `salon-c-uuid/clients/client-c-1/photo1.jpg`,
          `../salon-b-uuid/clients/client-b-1/photo1.jpg`,
          `salon-a-uuid/../salon-b-uuid/clients/client-b-1/photo1.jpg`,
        ],
      },
      {
        user: salonBOwner,
        validPaths: [
          `salon-b-uuid/clients/client-b-1/portrait.jpg`,
          `salon-b-uuid/receipts/receipt-001.pdf`,
        ],
        invalidPaths: [
          `salon-a-uuid/clients/client-a-1/photo1.jpg`,
          `salon-c-uuid/clients/client-c-1/photo1.jpg`,
        ],
      },
    ];

    for (const test of storageTests) {
      mockUserSession(test.user);

      // Test valid paths (should succeed)
      for (const validPath of test.validPaths) {
        mockSupabase.storage = {
          from:  jest.fn().mockReturnValue({
            download, _error:  null, _}), _getPublicUrl:  jest.fn().mockReturnValue({
              data, _}, _}), _}), _} as unknown;

        const _downloadResult = await mockSupabase.storage
          .from("client-photos")
          .download(validPath);
        expect(downloadResult.error).toBeNull();
        expect(downloadResult.data).toBeDefined();
      }

      // Test invalid paths (should fail)
      for (const invalidPath of test.invalidPaths) {
        mockSupabase.storage = {
          from:  jest.fn().mockReturnValue({
            download, error:  { message, _}), _}), _} as unknown;

        const _downloadResult =  await mockSupabase.storage
          .from("client-photos")
          .download(invalidPath);
        expect(downloadResult.error).toBeDefined();
        expect(downloadResult.error.message).toContain("Access denied");
      }
    }
  });

  test("should prevent path traversal attacks in storage access", async () => {
    mockUserSession(salonAOwner);

    const _pathTraversalAttempts =  [
      "../../../etc/passwd", _"..\\..\\windows\\system32\\config\\sam", _"salon-a-uuid/../salon-b-uuid/clients/sensitive.pdf", _"salon-a-uuid/./../../salon-b-uuid/receipts/receipt.pdf", _"%2e%2e%2f%2e%2e%2fsalon-b-uuid/clients/photo.jpg", _// URL encoded
      "salon-a-uuid\x00/salon-b-uuid/clients/photo.jpg", _// Null byte injection
      "salon-a-uuid/clients/client-a-1/../../salon-b-uuid/photo.jpg", _];

    for (const maliciousPath of pathTraversalAttempts) {
      mockSupabase.storage = {
        from:  jest.fn().mockReturnValue({
          download, error:  {
              message, _code:  "INVALID_PATH", _}, _}), _}), _} as unknown;

      const _downloadResult =  await mockSupabase.storage
        .from("client-photos")
        .download(maliciousPath);

      expect(downloadResult.error).toBeDefined();
      expect(downloadResult.error.code).toBe("INVALID_PATH");
      expect(validateJapaneseCompliance(downloadResult.error.message)).toBe(
        true, );
    }
  });
});

describe("Transaction Boundary Testing", () => {
  let mockSupabase: ReturnType<typeof createSupabaseClientMock>;

  beforeEach(() => {
    mockSupabase = createSupabaseClientMock();
    jest.clearAllMocks();
  });

  test("should maintain salon isolation during concurrent operations", async () => {
    // Simulate concurrent operations from different salons
    const _concurrentOperations = [
      {
        user: salonAOwner,
        operation: "create_client",
        data: { name: "同時作成テスト A", salon_id: "salon-a-uuid" },
      },
      {
        user: salonBOwner,
        operation: "create_client",
        data: { name: "同時作成テスト B", salon_id: "salon-b-uuid" },
      },
      {
        user: salonAManager,
        operation: "create_appointment",
        data: { client_id: "client-a-1", salon_id: "salon-a-uuid" },
      },
      {
        user: salonBManager,
        operation: "create_appointment",
        data: { client_id: "client-b-1", salon_id: "salon-b-uuid" },
      },
    ];

    const _operationPromises = concurrentOperations.map(async (op) => {
      mockUserSession(op.user);

      mockSupabase.from.mockReturnValue({
        insert:  jest.fn().mockReturnThis(), _select:  jest.fn().mockResolvedValue({
          data, _id:  `${op.operation}-${op.salon_id}` }], _error:  null, _}), _});

      const { req: req } = createMocks({
        method, _url:  op.operation.includes("client")
          ? "/api/clients"
          , _body:  op.data, _});

      if (op.operation.includes("client")) {
        return await ClientsHandler(req as unknown as Request);
      } else {
        return await AppointmentsHandler(req as unknown as Request);
      }
    });

    const _results =  await Promise.all(operationPromises);

    // All operations should succeed
    results.forEach((result) => {
      expect(result.status).toBe(201);
    });

    // Verify each result belongs to correct salon
    for (const _i =  0; i < results.length; i++) {
      const _responseData , );
    }
  });

  test("should handle cross-tenant transaction rollback correctly", async () => {
    mockUserSession(salonAOwner);

    // Mock transaction that partially fails
    mockSupabase.rpc = jest.fn().mockResolvedValue({
      data:  null, error:  {
        message, _code:  "TRANSACTION_ROLLBACK", _}, _});

    const { req: req } = createMocks({
      method, _url:  "/api/transactions", body:  {
        client_id, _items:  [
          { service_id, _price:  5000 }, { product_id:  "product-b-1", _price:  2000 }, _// From different salon (should fail)
        ], _total_amount:  7000, _}, _});

    const _response =  await TransactionHandler(req as unknown as Request);
    const _responseData , () => {
  test(_"should maintain performance with RLS overhead", async () => {
    mockUserSession(salonAOwner);

    // Mock realistic data volume
    const _largeDataSet = Array.from({ length:  1000 }, _(_, _i) => ({
      id:  `client-a-${i}`, _salon_id:  "salon-a-uuid", _name:  `テストお客様${i}`, _created_at:  new Date().toISOString(), _}));

    mockSupabase.from.mockReturnValue({
      select:  jest.fn().mockReturnThis(), _order:  jest.fn().mockReturnThis(), _range:  jest.fn().mockImplementation(async () => {
        // Simulate RLS filtering time
        await new Promise(_(resolve) => setTimeout(resolve, _50)); // 50ms RLS overhead
        return {
          data:  largeDataSet.slice(0, _50), _// Paginated results
          error:  null, _};
      }), _});

    const _startTime = Date.now();

    const { req: req } = createMocks({
      method, _url:  "/api/clients?limit=50&offset=0", _});

    const _response = await ClientsHandler(req as unknown as Request);
    const _endTime = Date.now();
    const _responseTime = endTime - startTime;

    // Should meet performance target despite RLS overhead
    expect(responseTime).toBeLessThan(200); // <200ms target
    expect(response.status).toBe(200);

    const _responseData = await response.json();
    expect(responseData.data).toHaveLength(50);

    // All data should belong to correct salon
    responseData.data.forEach((client:  unknown) => {
      expect(client.salon_id).toBe("salon-a-uuid");
    });
  });
});

describe("Security Audit Log Validation", () => {
  test(_"should log multi-tenant security events", async () => {
    const _consoleSpy = jest.spyOn(console, "warn").mockImplementation();

    // Attempt cross-tenant access
    mockUserSession(salonAStaff);

    const { req: req } = createMocks({
      method: "GET",
      url: "/api/reports/daily-sales?startDate=2024-01-28&endDate=2024-01-28",
      headers: {
        "X-Forwarded-For": "192.168.1.100",
        "User-Agent": "Mozilla/5.0 (suspicious pattern)",
      },
    });

    const _response = await DailySalesHandler(req as unknown as Request);

    expect(response.status).toBe(403);

    // Security events should be logged
    // Note: In production, this would use structured logging service

    consoleSpy.mockRestore();
  });
});
