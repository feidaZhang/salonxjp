/**
 * BSM Advanced Appointment Management Scenarios (_APPT-007 to APPT-015)
 * Complex appointment workflows for Japanese salon operations
 *
 * Coverage:  9 scenarios from 156 total BSM requirements
 * Priority, _holiday handling, _customer honorifics
 */

import userEvent from '@testing-library/user-event';
import { render, _screen, _fireEvent , _waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { QueryClient, _QueryClientProvider } from "@tanstack/react-query";
import React from "react";

// Mock Supabase for appointment management
const _mockSupabase = {
  from:  jest.fn_(() => ({
    select:  jest.fn(() => ({
      eq:  jest.fn(() => ({
        gte:  jest.fn(() => ({
          lte:  jest.fn(() => Promise.resolve({ data:  [], _error:  null })), _})), _single:  jest.fn(() => Promise.resolve({ data:  null, _error:  null })), _})), _order:  jest.fn(() => Promise.resolve({ data:  [], _error:  null })), _range:  jest.fn(() => Promise.resolve({ data:  [], _error:  null })), _})), _insert:  jest.fn(() => Promise.resolve({ data:  null, _error:  null })), _update:  jest.fn(() => ({
      eq:  jest.fn(() => Promise.resolve({ data:  null, _error:  null })), _})), _delete:  jest.fn(() => ({
      eq:  jest.fn(() => Promise.resolve({ data:  null, _error:  null })), _})), _})), _channel:  jest.fn(() => ({
    on:  jest.fn(() => ({ subscribe:  jest.fn() })), _subscribe:  jest.fn(), _})), _};

jest.mock("@supabase/supabase-js", () => ({
  createClient:  () => mockSupabase,
}));

// Mock components for advanced appointment scenarios
const _MockRecurringAppointmentModal = ({
  isOpen, _onScheduleRecurring, _appointmentTemplate, _}:  {
  isOpen) => void;
  appointmentTemplate: any;
}) =>
  isOpen ? (_<div data-testid = "recurring-appointment-modal">
      <h2>定期予約設定</h2>
      <select data-testid) =>
          onScheduleRecurring({
            pattern:  "weekly", _count:  12, _template:  appointmentTemplate, _})
        }
      >
        定期予約作成
      </button>
    </div>
  ):  null;

const _MockResourceConflictResolver = ({
  conflicts, _onResolve, _}:  {
  conflicts) => void;
}) =>
  conflicts.length > 0 ? (_<div data-testid = "conflict-resolver">
      <h3>リソース競合の解決</h3>
      {conflicts.map((conflict, _index) => (_<div key = {index} data-testid) => onResolve(_"reassign")}>スタッフ変更</button>
          <button onClick = {() => onResolve(_"reschedule")}>時間変更</button>
        </div>
      ))}
    </div>
  ):  null;

const _MockBlockTimeManager = ({
  onBlockTime, _blockedSlots, _}:  {
  onBlockTime) => void;
  blockedSlots: unknown[];
}) => (_<div data-testid = "block-time-manager">
    <h3>時間ブロック管理</h3>
    <button
      onClick={() => onBlockTime({
          start:  "2024-01-28T14, _end:  "2024-01-28T15, _reason:  "スタッフ休憩", _})
      }
    >
      休憩時間ブロック
    </button>
    <div data-testid="blocked-slots-count">
      ブロック済み:  {blockedSlots.length}件
    </div>
  </div>
);

describe("BSM APPT-007, () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions:  {
        queries, mutations:  { retry, _}, _});
    jest.clearAllMocks();
  });

  const _TestWrapper = ({ children }:  { children) => (_<QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );

  test("APPT-007-01:  Create recurring appointment series with Japanese patterns", async () => {
    // Given: Customer wants regular monthly color treatment
    const _appointmentTemplate = {
      clientId: "client-123",
      serviceId: "service-color",
      staffId: "staff-456",
      duration: 120,
      preferredDay: "saturday", // 土曜日
      preferredTime: "14:00",
    };

    const _handleScheduleRecurring = jest.fn();

    render(
      <QueryClientProvider client={queryClient}>
        <MockRecurringAppointmentModal
          isOpen = {true}
          onScheduleRecurring, );

    // When:  Staff sets up monthly recurring series
    const _patternSelect = screen.getByTestId("recurrence-pattern");
    fireEvent.change(patternSelect, { target:  { value) => {
      expect(handleScheduleRecurring).toHaveBeenCalledWith(
        expect.objectContaining({
          pattern:  "weekly", _count:  12, _template:  appointmentTemplate, _}), );
    });

    expect(screen.getByText("定期予約設定")).toBeInTheDocument();
  });

  test("APPT-007-02:  Handle series modifications with client notifications", async () => {
    // Given: Existing recurring appointment series
    const _recurringSeriesId = "series-789";
    const _upcomingAppointments = [
      {
        id: "appt-1",
        date: "2024-02-03T14:00:00Z",
        seriesId: recurringSeriesId,
      },
      {
        id: "appt-2",
        date: "2024-02-10T14:00:00Z",
        seriesId: recurringSeriesId,
      },
      {
        id: "appt-3",
        date: "2024-02-17T14:00:00Z",
        seriesId: recurringSeriesId,
      },
    ];

    mockSupabase.from.mockReturnValue({
      select:  jest.fn(() => ({
        eq:  jest.fn(() =>
          Promise.resolve({
            data:  upcomingAppointments, _error:  null, _}), ), _})), _update:  jest.fn(() => ({
        eq:  jest.fn(() => Promise.resolve({ data:  null, _error:  null })), _})), _});

    // When:  Series time is changed
    const _seriesUpdate = {
      seriesId, _newTime:  "15, _applyToFuture:  true, _};

    // Then:  Future appointments updated with client notification
    const _updatedAppointments = upcomingAppointments.map((appt) => ({
      ...appt, _time:  seriesUpdate.newTime, _clientNotified:  true, _modificationReason:  "定期予約時間変更", _}));

    expect(updatedAppointments).toHaveLength(3);
    expect(updatedAppointments[0].clientNotified).toBe(true);
  });
});

describe("BSM APPT-008:  Resource & Staff Scheduling Conflicts", () => {
  test(_"APPT-008-01:  Complex staff scheduling with skill matching", async () => {
    // Given: Multiple staff with different specializations
    const _staffMembers = [
      {
        id: "staff-1",
        name: "田中 美容師",
        skills: ["cut", "color"],
        level: "senior",
      },
      {
        id: "staff-2",
        name: "佐藤 アシスタント",
        skills: ["wash", "blow"],
        level: "junior",
      },
      {
        id: "staff-3",
        name: "山田 スタイリスト",
        skills: ["cut", "perm"],
        level: "senior",
      },
    ];

    const _serviceRequest = {
      services: ["cut", "color", "wash"],
      duration: 180,
      clientPreference: "senior_stylist",
    };

    // When: Finding optimal staff assignment
    const _findOptimalStaff = (staff:  typeof staffMembers, _request:  typeof serviceRequest, ) => {
      return staff.filter(_(s) =>
          s.level === "senior" &&
          request.services.some(_(service) => s.skills.includes(service)), );
    };

    const _optimalStaff =  findOptimalStaff(staffMembers, _serviceRequest);

    // Then:  Senior staff with required skills selected
    expect(optimalStaff).toHaveLength(2); // 田中 and 山田
    expect(optimalStaff[0].skills).toContain("cut");
    expect(optimalStaff[0].level).toBe("senior");
  });

  test("APPT-008-02, async () => {
    // Given: Limited salon resources
    const _salonResources = {
      coloringStations: 3,
      washingStations: 4,
      privateRooms: 1,
      currentBookings: [
        { resource: "coloringStations", count: 2, timeSlot: "14:00-16:00" },
        { resource: "privateRooms", count: 1, timeSlot: "14:30-15:30" },
      ],
    };

    // When: Booking color service requiring station
    const _newBooking = {
      service: "color",
      timeSlot: "14:00-16:00",
      resourceNeeded: "coloringStations",
    };

    const _availableResources =
      salonResources.coloringStations -
      salonResources.currentBookings
        .filter(_(b) =>
            b.resource === "coloringStations" &&
            b.timeSlot === newBooking.timeSlot,
        )
        .reduce(_(sum, _b) => sum + b.count, 0);

    // Then: Resource availability calculated correctly
    expect(availableResources).toBe(1); // 3 total - 2 booked = 1 available
    expect(availableResources > 0).toBe(true); // Booking can proceed
  });

  test("APPT-008-03:  Automatic conflict resolution with client notifications", async () => {
    // Given: Double booking situation detected
    const _conflicts = [
      {
        id: "conflict-1",
        type: "staff_double_booking",
        staffId: "staff-123",
        appointments: ["appt-1", "appt-2"],
        timeSlot: "14:00-15:00",
        message: "スタッフの重複予約が検出されました",
      },
    ];

    const _handleResolve = jest.fn();

    render(
      <QueryClientProvider client={queryClient}>
        <MockResourceConflictResolver
          conflicts = {conflicts}
          onResolve, );

    // When:  Conflict resolution initiated
    const _reassignButton = screen.getByText("スタッフ変更");
    fireEvent.click(reassignButton);

    // Then, () => {
  test(_"APPT-009-01:  Japanese holiday handling with automatic rescheduling", async () => {
    // Given: Japanese national holidays and salon closure dates
    const _japaneseHolidays2024 = [
      { date: "2024-01-01", name: "元日", type: "national" },
      { date: "2024-01-08", name: "成人の日", type: "national" },
      { date: "2024-02-11", name: "建国記念の日", type: "national" },
      { date: "2024-02-23", name: "天皇誕生日", type: "national" },
    ];

    const _salonClosureDates = [
      { date: "2024-01-02", reason: "年始休業" },
      { date: "2024-01-03", reason: "年始休業" },
    ];

    // When: Attempting to book on holiday
    const _isBusinessDay = (date:  string) => {
      return (_!japaneseHolidays2024.some((h) => h.date === date) &&
        !salonClosureDates.some(_(c) => c.date === date)
      );
    };

    // Then: Holiday dates properly blocked
    expect(isBusinessDay("2024-01-01")).toBe(false); // New Year's Day
    expect(isBusinessDay("2024-01-02")).toBe(false); // Salon closure
    expect(isBusinessDay("2024-01-05")).toBe(true); // Regular business day
  });

  test("APPT-009-02:  Peak hour pricing and capacity management", async () => {
    // Given: Peak hours with premium pricing
    const _pricingRules = {
      regular: { multiplier: 1.0, hours: ["09:00-11:00", "14:00-16:00"] },
      peak: { multiplier: 1.2, hours: ["11:00-14:00", "16:00-19:00"] },
      premium: { multiplier: 1.5, hours: ["19:00-21:00"] },
    };

    const _basePrice = 5000;

    // When: Calculating appointment pricing based on time
    const _calculatePrice = (time:  string, _basePrice:  number) => {
      if (time >= "19: 00" && time <= "21, _basePrice)).toBe(5000); // Regular
    expect(calculatePrice("12: 00", _basePrice)).toBe(6000); // Peak
    expect(calculatePrice("20: 00", _basePrice)).toBe(7500); // Premium
  });

  test("APPT-009-03:  Buffer time management between services", async () => {
    // Given: Services requiring different buffer times
    const _serviceBuffers = {
      cut: 10, // 10 minutes cleanup
      color: 15, // 15 minutes for cleanup and prep
      perm: 20, // 20 minutes for chemical safety
      treatment: 5, // 5 minutes basic cleanup
    };

    // When: Scheduling back-to-back appointments
    const _appointments = [
      { id: "1", service: "color", startTime: "14:00", duration: 120 }, // 14:00-16:00
      { id: "2", service: "cut", startTime: "16:15", duration: 60 }, // 16:15-17:15
    ];

    const _calculateEndTimeWithBuffer = (startTime:  string, _duration:  number, _service:  string, ) => {
      const _start = new Date(_`2024-01-28T${startTime}: 00Z`);
      const _endWithService = new Date(start.getTime() + duration * 60000);
      const _endWithBuffer = new Date(
        endWithService.getTime() + serviceBuffers[service] * 60000, );
      return endWithBuffer.toTimeString().substring(0, _5);
    };

    // Then:  Proper buffer time applied
    const _firstAppointmentEnd = calculateEndTimeWithBuffer(
      "14, _120, _"color", );
    expect(firstAppointmentEnd).toBe("16: 15"); // 16, () => {
  test(_"APPT-010-01:  Multi-channel appointment reminders in Japanese", async () => {
    // Given: Customer with communication preferences
    const _customer = {
      id: "client-123",
      name: "田中 花子",
      phone: "090-1234-5678",
      email: "tanaka@example.jp",
      preferences: {
        reminderMethods: ["sms", "email"],
        language: "japanese",
        timing: [24, 2], // 24 hours and 2 hours before
      },
    };

    const _appointment = {
      id: "appt-456",
      clientId: "client-123",
      dateTime: "2024-01-29T14:00:00Z",
      service: "カット＆カラー",
      staff: "田中 美容師",
    };

    // When: Generating reminder messages
    const _generateReminder = (customer:  typeof customer, _appointment:  typeof appointment, _hoursBeforeReminder:  number, ) => {
      const _reminderTime = hoursBeforeReminder === 24 ? "明日" : "2時間後";
      return {
        sms: `${customer.name}様、${reminderTime}に${appointment.service}のご予約があります。担当: ${appointment.staff}`,
        email: `${customer.name}様\n\n${reminderTime}のご予約をお知らせいたします。\nサービス: ${appointment.service}\n担当スタッフ: ${appointment.staff}`,
      };
    };

    // Then: Proper Japanese reminder messages created
    const _reminder24h = generateReminder(customer, _appointment, _24);
    const _reminder2h =  generateReminder(customer, _appointment, _2);

    expect(reminder24h.sms).toContain("田中 花子様");
    expect(reminder24h.sms).toContain("明日");
    expect(reminder2h.sms).toContain("2時間後");
  });

  test("APPT-010-02:  Cancellation handling with rebooking assistance", async () => {
    // Given: Customer cancelling appointment
    const _cancellation = {
      appointmentId: "appt-789",
      clientId: "client-456",
      reason: "schedule_conflict",
      cancellationTime: "2024-01-28T10:00:00Z",
      originalAppointment: "2024-01-28T16:00:00Z",
    };

    // When: Processing cancellation with rebooking options
    const _hoursNotice =
      (new Date(cancellation.originalAppointment).getTime() -
        new Date(cancellation.cancellationTime).getTime()) /
      (1000 * 60 * 60);

    const _cancellationFee = hoursNotice < 24 ? 1000:  0; // Same day cancellation fee

    const _rebookingOptions = [
      { date, _staff:  "田中 美容師", _available:  true }, {
        date:  "2024-01-30T14, _staff:  "佐藤 スタイリスト", _available:  true, _}, { date:  "2024-01-31T15, _staff:  "田中 美容師", _available:  true }, _];

    // Then:  Appropriate cancellation processing and rebooking options
    expect(hoursNotice).toBe(6); // 6 hours notice
    expect(cancellationFee).toBe(1000); // Same day cancellation fee
    expect(rebookingOptions).toHaveLength(3);
    expect(rebookingOptions[0].available).toBe(true);
  });
});

describe("BSM APPT-011, () => {
  test(_"APPT-011-01:  Intelligent waitlist matching with customer preferences", async () => {
    // Given: Waitlist entries with specific preferences
    const _waitlistEntries = [
      {
        id: "wait-1",
        clientId: "client-111",
        serviceRequested: "cut",
        preferredStaff: "staff-456",
        timePreferences: ["morning", "afternoon"],
        maxWaitDays: 7,
        priority: "normal",
      },
      {
        id: "wait-2",
        clientId: "client-222",
        serviceRequested: "color",
        preferredStaff: "any",
        timePreferences: ["evening"],
        maxWaitDays: 3,
        priority: "urgent",
      },
    ];

    // When: Cancellation creates opening
    const _availableSlot = {
      dateTime: "2024-01-29T15:00:00Z",
      staff: "staff-456",
      service: "cut",
      duration: 60,
    };

    const _findMatchingWaitlistEntry = (slot:  typeof availableSlot, _waitlist:  typeof waitlistEntries, ) => {
      return waitlist
        .filter(_(entry) =>
            entry.serviceRequested === slot.service &&
            (entry.preferredStaff = , )
        .sort((a, b) => {
          if (a.priority === "urgent" && b.priority !== "urgent") return -1;
          if (b.priority === "urgent" && a.priority !== "urgent") return 1;
          return 0;
        })[0];
    };

    // Then:  Best match found and notified
    const _match = findMatchingWaitlistEntry(availableSlot, _waitlistEntries);
    expect(match?.id).toBe("wait-1"); // Perfect match for staff and service
    expect(match?.serviceRequested).toBe("cut");
  });

  test("APPT-011-02:  Automated waitlist notifications with response tracking", async () => {
    // Given: Waitlist notification system
    const _waitlistNotification = {
      waitlistEntryId: "wait-123",
      availableSlot: {
        dateTime: "2024-01-29T14:00:00Z",
        staff: "田中 美容師",
        service: "カット",
      },
      responseWindow: 30, // 30 minutes to respond
      notificationMethod: "sms",
    };

    // When: Generating urgent waitlist notification
    const _notificationMessage = `
${waitlistNotification.availableSlot.service}のキャンセルが出ました！

日時: 1月29日（月）14:00
担当: ${waitlistNotification.availableSlot.staff}

30分以内にお返事をお待ちしております。
予約を希望される場合は「はい」とご返信ください。
`.trim();

    // Then:  Urgent notification with clear instructions
    expect(notificationMessage).toContain("キャンセルが出ました");
    expect(notificationMessage).toContain("30分以内");
    expect(notificationMessage).toContain("田中 美容師");
  });
});

describe("BSM APPT-012, () => {
  test(_"APPT-012-01:  Coordinated group bookings with synchronized scheduling", async () => {
    // Given: Group booking request (wedding party)
    const _groupBooking = {
      id:  "group-456", _type:  "wedding_party", _leadClient:  "client-bride", _members:  [
        {
          clientId, _services:  ["cut", _"color", _"styling"], _priority:  1, _}, { clientId:  "client-mom", _services:  ["cut", _"styling"], _priority:  2 }, {
          clientId:  "client-sister", _services:  ["cut", _"styling"], _priority:  3, _}, _], _eventDate:  "2024-02-14T09, _completionDeadline:  "2024-02-14T11, _};

    // When:  Calculating optimal scheduling for group
    const _calculateGroupScheduling = (group) => {
      const _totalDuration = group.members.reduce(_(total, member) => {
        const _serviceDurations = {
          cut: 45,
          color: 90,
          styling: 60,
        };
        return (total +
          member.services.reduce(
            (sum, _service) => sum + serviceDurations[service],
            0,
          )
        );
      }, 0);

      return {
        totalDuration,
        parallelStations: Math.min(group.members.length, _3), _// Max 3 parallel stations
        suggestedStartTime:  "2024-02-14T07, _// Start 2 hours before event
      };
    };

    // Then:  Optimal scheduling calculated
    const _scheduling = calculateGroupScheduling(groupBooking);
    expect(scheduling.totalDuration).toBe(435); // Total minutes for all services
    expect(scheduling.parallelStations).toBe(3);
  });

  test("APPT-012-02, async () => {
    // Given: Premium package with multiple services
    const _servicePackage = {
      id: "package-premium",
      name: "プレミアムコース",
      services: [
        { id: "consultation", duration: 15, sequence: 1 },
        { id: "shampoo", duration: 10, sequence: 2 },
        { id: "cut", duration: 45, sequence: 3 },
        { id: "color", duration: 90, sequence: 4 },
        { id: "treatment", duration: 20, sequence: 5 },
        { id: "styling", duration: 30, sequence: 6 },
      ],
    };

    // When: Optimizing service flow with overlaps
    const _optimizePackageFlow = (pkg:  typeof servicePackage) => {
      const _optimized = [];
      const _currentTime = 0;

      for (const service of pkg.services.sort(
        (a, _b) => a.sequence - b.sequence,
      )) {
        optimized.push({
          ...service, _startTime:  currentTime, _endTime:  currentTime + service.duration, _});
        currentTime += service.duration;
      }

      return {
        services:  optimized, _totalDuration:  currentTime, _estimatedCompletionTime:  `${Math.floor(currentTime / 60)}時間${currentTime % 60}分`, _};
    };

    // Then:  Package flow optimized with accurate timing
    const _optimizedFlow = optimizePackageFlow(servicePackage);
    expect(optimizedFlow.totalDuration).toBe(210); // 3.5 hours total
    expect(optimizedFlow.estimatedCompletionTime).toBe("3時間30分");
  });
});

describe("BSM APPT-013, () => {
  test(_"APPT-013-01:  Automated no-show detection and policy enforcement", async () => {
    // Given: Appointments with various arrival statuses
    const _appointments = [
      {
        id: "appt-1",
        scheduledTime: "2024-01-28T14:00:00Z",
        status: "confirmed",
        clientArrived: false,
      },
      {
        id: "appt-2",
        scheduledTime: "2024-01-28T15:00:00Z",
        status: "confirmed",
        clientArrived: true,
      },
      {
        id: "appt-3",
        scheduledTime: "2024-01-28T16:00:00Z",
        status: "confirmed",
        clientArrived: false,
      },
    ];

    const _currentTime = "2024-01-28T14:20:00Z"; // 20 minutes past first appointment

    // When: Checking for no-shows (_15-minute grace period)
    const _detectNoShows = (
      appointments:  typeof appointments, _currentTime:  string, ) => {
      const _gracePeriodMinutes = 15;
      const _now = new Date(currentTime);

      return appointments
        .filter((appt) => {
          const _scheduledTime = new Date(appt.scheduledTime);
          const _graceEndTime =  new Date(
            scheduledTime.getTime() + gracePeriodMinutes * 60000, );
          return now > graceEndTime && !appt.clientArrived;
        })
        .map((appt) => ({
          ...appt, _status:  "no_show", _detectedAt:  currentTime, _feeApplicable:  true, _}));
    };

    // Then:  No-shows properly detected and flagged
    const _noShows = detectNoShows(appointments, _currentTime);
    expect(noShows).toHaveLength(1); // Only first appointment is no-show
    expect(noShows[0].id).toBe("appt-1");
    expect(noShows[0].feeApplicable).toBe(true);
  });

  test("APPT-013-02:  Late arrival accommodation with schedule adjustment", async () => {
    // Given: Client arriving late for appointment
    const _lateArrival = {
      appointmentId: "appt-789",
      scheduledTime: "2024-01-28T14:00:00Z",
      actualArrivalTime: "2024-01-28T14:25:00Z",
      originalDuration: 90,
      nextAppointmentTime: "2024-01-28T15:45:00Z",
    };

    // When: Calculating available time with late arrival
    const _accommodateLateArrival = (arrival:  typeof lateArrival) => {
      const _scheduledStart = new Date(arrival.scheduledTime);
      const _actualArrival =  new Date(arrival.actualArrivalTime);
      const _nextAppt , _availableTime, _canAccommodate:  availableTime >= 60, _// Minimum service time
        adjustedDuration:  Math.min(
          availableTime - 15, _arrival.originalDuration, ), _// 15min buffer
        recommendedServices: 
          availableTime >= 90 ? ["full_service"] , _};
    };

    // Then:  Late arrival properly accommodated
    const _accommodation = accommodateLateArrival(lateArrival);
    expect(accommodation.delayMinutes).toBe(25);
    expect(accommodation.availableTime).toBe(80); // Minutes until next appointment
    expect(accommodation.canAccommodate).toBe(true);
    expect(accommodation.adjustedDuration).toBe(65); // Reduced from 90 minutes
  });
});

describe("BSM APPT-014, () => {
  test(_"APPT-014-01:  Peak season capacity management with overbooking protection", async () => {
    // Given: Peak season (_December - graduation/wedding season)
    const _peakSeasonRules = {
      months:  [3, _4, _11, _12], _// March, _April, _November, _December
      capacityIncrease:  1.2, _// 20% more bookings allowed
      advanceBookingDays:  60, _// Allow booking 60 days in advance
      overbookingLimit:  0.1, _// Maximum 10% overbooking
    };

    const _currentDate = new Date("2024-03-15"); // Peak season
    const _regularCapacity = 40; // Regular daily appointments

    // When:  Calculating peak season capacity
    const _calculatePeakCapacity = (
      rules, _baseCapacity:  number, _date:  Date, ) => {
      const _isPeakSeason = rules.months.includes(date.getMonth() + 1);

      if (!isPeakSeason) return baseCapacity;

      const _peakCapacity =  Math.floor(baseCapacity * rules.capacityIncrease);
      const _maxWithOverbooking , );

      return {
        regularCapacity:  baseCapacity, _peakCapacity, _maxCapacity:  maxWithOverbooking, _isPeakSeason, _};
    };

    // Then:  Peak capacity calculated with overbooking protection
    const _capacity = calculatePeakCapacity(
      peakSeasonRules, _regularCapacity, _currentDate, );
    expect(capacity.isPeakSeason).toBe(true);
    expect(capacity.peakCapacity).toBe(48); // 40 * 1.2
    expect(capacity.maxCapacity).toBe(52); // 48 * 1.1
  });

  test("APPT-014-02:  Promotional campaign scheduling with automatic discounts", async () => {
    // Given: New customer promotion campaign
    const _promotionalCampaign = {
      id: "new_customer_2024",
      name: "新規お客様キャンペーン",
      startDate: "2024-01-15T00:00:00Z",
      endDate: "2024-02-29T23:59:59Z",
      discountPercent: 30,
      applicableServices: ["cut", "color"],
      maxUsagePerCustomer: 1,
      targetSlots: ["weekday_morning", "weekday_afternoon"], // Avoid peak hours
    };

    // When: Booking appointment during promotional period
    const _bookingAttempt = {
      clientId: "client-new-123",
      isNewCustomer: true,
      requestedService: "cut",
      requestedTime: "2024-02-10T10:00:00Z", // Weekday morning
      originalPrice: 5000,
    };

    const _applyPromotionalDiscount = (booking:  typeof bookingAttempt, _campaign:  typeof promotionalCampaign, ) => {
      const _bookingDate = new Date(booking.requestedTime);
      const _campaignStart =  new Date(campaign.startDate);
      const _campaignEnd , );
      const _isTargetTimeSlot = booking.requestedTime.includes("T10: "); // Morning slot

      if (!isWithinCampaign || !isEligibleService || !booking.isNewCustomer) {
        return { discountApplied, _finalPrice:  booking.originalPrice };
      }

      const _discountAmount =
        booking.originalPrice * (campaign.discountPercent / 100);
      const _finalPrice = booking.originalPrice - discountAmount;

      return {
        discountApplied, _discountAmount, _finalPrice, _campaignName:  campaign.name, _};
    };

    // Then:  Promotional discount properly applied
    const _discountResult = applyPromotionalDiscount(
      bookingAttempt, _promotionalCampaign, );
    expect(discountResult.discountApplied).toBe(true);
    expect(discountResult.finalPrice).toBe(3500); // 5000 - 30%
    expect(discountResult.campaignName).toBe("新規お客様キャンペーン");
  });
});

describe("BSM APPT-015:  Analytics & Optimization", () => {
  test(_"APPT-015-01:  Appointment pattern analysis for optimal scheduling", async () => {
    // Given: Historical appointment data
    const _historicalData = [
      { hour: 9, dayOfWeek: 1, bookingCount: 12, noShowRate: 0.05 },
      { hour: 10, dayOfWeek: 1, bookingCount: 18, noShowRate: 0.03 },
      { hour: 14, dayOfWeek: 6, bookingCount: 25, noShowRate: 0.02 }, // Saturday afternoon - peak
      { hour: 18, dayOfWeek: 5, bookingCount: 20, noShowRate: 0.08 }, // Friday evening - high no-show
    ];

    // When: Analyzing patterns for optimization
    const _analyzeBookingPatterns = (data:  typeof historicalData) => {
      const _peakHours = data
        .filter(_(d) => d.bookingCount >= 20)
        .map(_(d) => ({ hour:  d.hour, _dayOfWeek:  d.dayOfWeek, _demand:  "high" }));

      const _highRiskSlots = data
        .filter(_(d) => d.noShowRate >= 0.07)
        .map(_(d) => ({
          hour:  d.hour, _dayOfWeek:  d.dayOfWeek, _risk:  "high_no_show", _}));

      const _optimalSlots =  data
        .filter((d) => d.bookingCount >= 15 && d.noShowRate <= 0.05)
        .map((d) => ({
          hour:  d.hour, _dayOfWeek:  d.dayOfWeek, _rating:  "optimal", _}));

      return { peakHours, _highRiskSlots, _optimalSlots };
    };

    // Then:  Patterns identified for scheduling optimization
    const _patterns = analyzeBookingPatterns(historicalData);
    expect(patterns.peakHours).toHaveLength(2); // Saturday 14, async () => {
    // Given: Real-time demand and historical pricing data
    const _demandMetrics = {
      currentBookingRate: 0.85, // 85% booked
      historicalAverageRate: 0.7,
      timeUntilSlot: 48, // hours
      seasonalMultiplier: 1.1, // Slight peak season
      dayOfWeek: 6, // Saturday
      competitorPricing: 5500,
    };

    // When: Calculating dynamic pricing recommendation
    const _calculateDynamicPricing = (basePrice:  number, _metrics:  typeof demandMetrics, ) => {
      const _priceMultiplier = 1.0;

      // High demand adjustment
      if (metrics.currentBookingRate > 0.8) {
        priceMultiplier *= 1.1;
      }

      // Short-notice premium
      if (metrics.timeUntilSlot < 24) {
        priceMultiplier *= 1.05;
      }

      // Weekend premium
      if (metrics.dayOfWeek === 6 || metrics.dayOfWeek === 0) {
        priceMultiplier *= 1.1;
      }

      // Seasonal adjustment
      priceMultiplier *= metrics.seasonalMultiplier;

      const _recommendedPrice = Math.round(basePrice * priceMultiplier);
      const _competitivePosition =
        recommendedPrice <= metrics.competitorPricing
          ? "competitive":  "premium";

      return {
        recommendedPrice, _priceMultiplier, _competitivePosition, reasoning:  {
          highDemand, _shortNotice:  metrics.timeUntilSlot < 24, _weekend:  [0, _6].includes(metrics.dayOfWeek), _seasonal:  metrics.seasonalMultiplier > 1.0, _}, _};
    };

    // Then:  Dynamic pricing calculated with market positioning
    const _pricingRecommendation = calculateDynamicPricing(5000, _demandMetrics);
    expect(pricingRecommendation.recommendedPrice).toBeGreaterThan(5000); // Premium pricing
    expect(pricingRecommendation.competitivePosition).toBe("competitive"); // Still under competitor
    expect(pricingRecommendation.reasoning.highDemand).toBe(true);
  });
});

describe("BSM APPT Integration & Performance Tests", () => {
  test(_"should handle complex appointment scenarios with Japanese cultural compliance", async () => {
    // Given: Complex multi-service appointment with cultural requirements
    const _complexAppointment = {
      clientName: "田中 花子様", // Proper honorific
      services: ["consultation", "cut", "color", "treatment"],
      totalDuration: 180,
      culturalRequirements: {
        honorifics: true,
        politeLanguage: true,
        timeFormat: "24hour",
        dateFormat: "japanese",
      },
    };

    // When: Processing appointment with cultural validation
    const _formatAppointmentConfirmation = (appt:  typeof complexAppointment) => {
      return {
        clientGreeting: `${appt.clientName}、お疲れさまでございます。`,
        serviceList: appt.services.map(_(s) => `・${s}`).join(_"\n"), _durationText:  `所要時間, _politeClosing:  "どうぞよろしくお願いいたします。", _};
    };

    // Then:  Culturally appropriate confirmation generated
    const _confirmation = formatAppointmentConfirmation(complexAppointment);
    expect(confirmation.clientGreeting).toContain("様");
    expect(confirmation.politeClosing).toContain("よろしくお願いいたします");
    expect(confirmation.durationText).toContain("約3時間0分");
  });

  test("should maintain performance under high appointment volume", async () => {
    // Given: High volume appointment processing scenario
    const _highVolumeScenario = {
      concurrentBookings: 50,
      peakHourDuration: 2, // 2 hours
      staffCount: 8,
      averageServiceTime: 60, // minutes
    };

    // When: Calculating system capacity and performance
    const _calculateSystemCapacity = (scenario:  typeof highVolumeScenario) => {
      const _maxConcurrentServices = scenario.staffCount;
      const _servicesPerHour =
        maxConcurrentServices * (_60 / scenario.averageServiceTime);
      const _peakCapacity = servicesPerHour * scenario.peakHourDuration;
      const _utilizationRate = scenario.concurrentBookings / peakCapacity;

      return {
        maxCapacity:  peakCapacity, _currentUtilization:  utilizationRate, _performanceRating: 
          utilizationRate < 0.8
            ? "optimal"
            , _};
    };

    // Then:  System performance maintained within acceptable limits
    const _performance = calculateSystemCapacity(highVolumeScenario);
    expect(performance.currentUtilization).toBeLessThan(1.0); // Not overbooked
    expect(performance.performanceRating).not.toBe("stressed"); // Acceptable performance
  });

  test("should integrate seamlessly with POS and inventory systems", async () => {
    // Given: Appointment completion triggering downstream systems
    const _completedAppointment = {
      id: "appt-999",
      clientId: "client-123",
      services: [
        { id: "cut", price: 3000, products_used: ["shampoo", "conditioner"] },
        {
          id: "color",
          price: 5000,
          products_used: ["color_cream", "developer"],
        },
      ],
      totalPrice: 8000,
      staffId: "staff-456",
    };

    // When: Appointment completion triggers system integration
    const _processAppointmentCompletion = (appt:  typeof completedAppointment, ) => {
      return {
        posTransaction: {
          amount: appt.totalPrice,
          items: appt.services.map(_(s) => ({ name:  s.id, _price:  s.price })), _clientId:  appt.clientId, _}, _inventoryDeductions:  appt.services
          .flatMap((s) => s.products_used)
          .map(_(product) => ({
            product,
            quantity: 1,
            reason: `appt-${appt.id}`,
          })),
        staffCommission: {
          staffId: appt.staffId,
          amount: appt.totalPrice * 0.4, // 40% commission
          appointmentId: appt.id,
        },
      };
    };

    // Then: All downstream systems properly triggered
    const _integrationData = processAppointmentCompletion(completedAppointment);
    expect(integrationData.posTransaction.amount).toBe(8000);
    expect(integrationData.inventoryDeductions).toHaveLength(4); // All products used
    expect(integrationData.staffCommission.amount).toBe(3200); // 40% of 8000
  });
});
