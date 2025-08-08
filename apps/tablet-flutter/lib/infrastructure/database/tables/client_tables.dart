// SalonX POS Client Tables
// Customer management with Japanese cultural compliance

import 'package:drift/drift.dart';
import '../drift_database.dart';

/// Clients table with Japanese naming conventions
@DataClassName('Client')
class Clients extends Table {
  /// Unique client identifier
  TextColumn get id => text()();
  
  /// Salon ID for multi-tenant isolation
  TextColumn get salonId => text()();
  
  /// Family name (姓) - Japanese naming convention
  TextColumn get familyName => text()();
  
  /// Given name (名) - Japanese naming convention  
  TextColumn get givenName => text()();
  
  /// Furigana for family name (reading)
  TextColumn get familyNameFurigana => text()();
  
  /// Furigana for given name (reading)
  TextColumn get givenNameFurigana => text()();
  
  /// Phone number in Japanese format
  TextColumn get phoneNumber => text().nullable()();
  
  /// Email address
  TextColumn get email => text().nullable()();
  
  /// Birth date for age calculation and birthday promotions
  DateTimeColumn get birthDate => dateTime().nullable()();
  
  /// Gender: male, female, other, prefer_not_to_say
  TextColumn get gender => text().nullable()();
  
  /// Address for delivery or emergency contact
  TextColumn get address => text().nullable()();
  
  /// Postal code in Japanese format (XXX-XXXX)
  TextColumn get postalCode => text().nullable()();
  
  /// Emergency contact name
  TextColumn get emergencyContactName => text().nullable()();
  
  /// Emergency contact phone
  TextColumn get emergencyContactPhone => text().nullable()();
  
  /// Client notes (private staff notes)
  TextColumn get notes => text().nullable()();
  
  /// Allergies or special requirements
  TextColumn get allergies => text().nullable()();
  
  /// Preferred communication method: phone, email, line
  TextColumn get preferredContact => text().nullable()();
  
  /// LINE ID for Japanese communication
  TextColumn get lineId => text().nullable()();
  
  /// Client tags for categorization
  TextColumn get tags => text().nullable()(); // JSON array
  
  /// Total visits count
  IntColumn get totalVisits => integer().withDefault(const Constant(0))();
  
  /// Total spent amount
  RealColumn get totalSpent => real().withDefault(const Constant(0.0))();
  
  /// Last visit date
  DateTimeColumn get lastVisitAt => dateTime().nullable()();
  
  /// Client status: active, inactive, blocked
  TextColumn get status => text().withDefault(const Constant('active'))();
  
  /// Marketing opt-in consent
  BoolColumn get marketingOptIn => boolean().withDefault(const Constant(true))();
  
  /// Data processing consent (GDPR-like)
  BoolColumn get dataProcessingConsent => boolean().withDefault(const Constant(true))();
  
  /// When client record was created
  DateTimeColumn get createdAt => dateTime()();
  
  /// When client record was last updated
  DateTimeColumn get updatedAt => dateTime()();
  
  /// Soft delete timestamp
  DateTimeColumn get deletedAt => dateTime().nullable()();
  
  @override
  Set<Column> get primaryKey => {id};
}

/// Client notes for detailed service history
@DataClassName('ClientNote')
class ClientNotes extends Table {
  /// Unique note identifier
  TextColumn get id => text()();
  
  /// Client reference
  TextColumn get clientId => text().references(Clients, #id)();
  
  /// Salon ID for multi-tenant isolation
  TextColumn get salonId => text()();
  
  /// Staff member who created the note
  TextColumn get staffId => text()();
  
  /// Note content with Japanese text support
  TextColumn get content => text()();
  
  /// Note type: service, consultation, complaint, compliment
  TextColumn get noteType => text().withDefault(const Constant('service'))();
  
  /// Privacy level: private (staff only), shared (visible to client)
  TextColumn get privacyLevel => text().withDefault(const Constant('private'))();
  
  /// Associated appointment ID if relevant
  TextColumn get appointmentId => text().nullable()();
  
  /// Tags for categorization
  TextColumn get tags => text().nullable()(); // JSON array
  
  /// When note was created
  DateTimeColumn get createdAt => dateTime()();
  
  /// When note was last updated
  DateTimeColumn get updatedAt => dateTime()();
  
  @override
  Set<Column> get primaryKey => {id};
}

/// Client photos for before/after documentation
@DataClassName('ClientPhoto')
class ClientPhotos extends Table {
  /// Unique photo identifier
  TextColumn get id => text()();
  
  /// Client reference
  TextColumn get clientId => text().references(Clients, #id)();
  
  /// Salon ID for multi-tenant isolation
  TextColumn get salonId => text()();
  
  /// Staff member who took the photo
  TextColumn get staffId => text()();
  
  /// Photo file path or URL
  TextColumn get photoUrl => text()();
  
  /// Thumbnail URL for performance
  TextColumn get thumbnailUrl => text().nullable()();
  
  /// Photo type: before, after, during, consultation
  TextColumn get photoType => text()();
  
  /// Associated service or appointment
  TextColumn get appointmentId => text().nullable()();
  
  /// Photo description
  TextColumn get description => text().nullable()();
  
  /// Photo tags for categorization
  TextColumn get tags => text().nullable()(); // JSON array
  
  /// Client consent for using photo
  BoolColumn get clientConsent => boolean().withDefault(const Constant(false))();
  
  /// Marketing usage consent
  BoolColumn get marketingConsent => boolean().withDefault(const Constant(false))();
  
  /// File size in bytes
  IntColumn get fileSizeBytes => integer().nullable()();
  
  /// Image dimensions (JSON: {width, height})
  TextColumn get dimensions => text().nullable()();
  
  /// When photo was taken
  DateTimeColumn get createdAt => dateTime()();
  
  /// When photo metadata was updated
  DateTimeColumn get updatedAt => dateTime()();
  
  /// Soft delete for photo removal
  DateTimeColumn get deletedAt => dateTime().nullable()();
  
  @override
  Set<Column> get primaryKey => {id};
}

/// Data access object for client operations
@DriftAccessor(tables: [Clients, ClientNotes, ClientPhotos])
class ClientsDao extends DatabaseAccessor<AppDatabase> with _$ClientsDaoMixin {
  ClientsDao(AppDatabase db) : super(db);

  /// Search clients by name, phone, or email with Japanese text support
  Stream<List<Client>> searchClients(String salonId, String query) {
    final searchQuery = '%${query.toLowerCase()}%';
    
    return (select(clients)
          ..where((tbl) => tbl.salonId.equals(salonId))
          ..where((tbl) => tbl.deletedAt.isNull())
          ..where((tbl) => 
              tbl.familyName.lower().like(searchQuery) |
              tbl.givenName.lower().like(searchQuery) |
              tbl.familyNameFurigana.lower().like(searchQuery) |
              tbl.givenNameFurigana.lower().like(searchQuery) |
              tbl.phoneNumber.like(searchQuery) |
              tbl.email.lower().like(searchQuery))
          ..orderBy([
            (tbl) => OrderingTerm(expression: tbl.familyName),
            (tbl) => OrderingTerm(expression: tbl.givenName),
          ]))
        .watch();
  }

  /// Get all active clients for a salon
  Stream<List<Client>> watchActiveClients(String salonId) {
    return (select(clients)
          ..where((tbl) => tbl.salonId.equals(salonId))
          ..where((tbl) => tbl.status.equals('active'))
          ..where((tbl) => tbl.deletedAt.isNull())
          ..orderBy([
            (tbl) => OrderingTerm(expression: tbl.familyName),
            (tbl) => OrderingTerm(expression: tbl.givenName),
          ]))
        .watch();
  }

  /// Get client by ID
  Future<Client?> getClientById(String clientId) {
    return (select(clients)
          ..where((tbl) => tbl.id.equals(clientId))
          ..where((tbl) => tbl.deletedAt.isNull()))
        .getSingleOrNull();
  }

  /// Create new client with Japanese naming validation
  Future<void> createClient(ClientsCompanion client) async {
    // Validate Japanese phone number format if provided
    if (client.phoneNumber.present) {
      final phone = client.phoneNumber.value;
      if (phone != null && phone.isNotEmpty) {
        if (!_isValidJapanesePhoneNumber(phone)) {
          throw ArgumentError('Invalid Japanese phone number format');
        }
      }
    }
    
    await into(clients).insert(client);
  }

  /// Update client information
  Future<void> updateClient(String clientId, ClientsCompanion updates) async {
    await (update(clients)..where((tbl) => tbl.id.equals(clientId)))
        .write(updates.copyWith(updatedAt: Value(DateTime.now())));
  }

  /// Soft delete client
  Future<void> deleteClient(String clientId) async {
    await (update(clients)..where((tbl) => tbl.id.equals(clientId)))
        .write(ClientsCompanion(
          deletedAt: Value(DateTime.now()),
          updatedAt: Value(DateTime.now()),
        ));
  }

  /// Get client notes
  Stream<List<ClientNote>> watchClientNotes(String clientId) {
    return (select(clientNotes)
          ..where((tbl) => tbl.clientId.equals(clientId))
          ..orderBy([
            (tbl) => OrderingTerm(expression: tbl.createdAt, mode: OrderingMode.desc),
          ]))
        .watch();
  }

  /// Add client note
  Future<void> addClientNote(ClientNotesCompanion note) async {
    await into(clientNotes).insert(note);
  }

  /// Get client photos
  Stream<List<ClientPhoto>> watchClientPhotos(String clientId) {
    return (select(clientPhotos)
          ..where((tbl) => tbl.clientId.equals(clientId))
          ..where((tbl) => tbl.deletedAt.isNull())
          ..orderBy([
            (tbl) => OrderingTerm(expression: tbl.createdAt, mode: OrderingMode.desc),
          ]))
        .watch();
  }

  /// Add client photo
  Future<void> addClientPhoto(ClientPhotosCompanion photo) async {
    await into(clientPhotos).insert(photo);
  }

  /// Get clients with upcoming birthdays (within next 30 days)
  Stream<List<Client>> watchUpcomingBirthdays(String salonId) {
    final now = DateTime.now();
    final thirtyDaysFromNow = now.add(const Duration(days: 30));
    
    return (select(clients)
          ..where((tbl) => tbl.salonId.equals(salonId))
          ..where((tbl) => tbl.status.equals('active'))
          ..where((tbl) => tbl.deletedAt.isNull())
          ..where((tbl) => tbl.birthDate.isNotNull())
          ..orderBy([
            (tbl) => OrderingTerm(expression: tbl.birthDate),
          ]))
        .watch()
        .map((clients) {
          return clients.where((client) {
            if (client.birthDate == null) return false;
            
            final birthday = DateTime(
              now.year,
              client.birthDate!.month,
              client.birthDate!.day,
            );
            
            // Handle birthday that already passed this year
            final birthdayThisYear = birthday.isBefore(now)
                ? DateTime(now.year + 1, birthday.month, birthday.day)
                : birthday;
            
            return birthdayThisYear.isBefore(thirtyDaysFromNow);
          }).toList();
        });
  }

  /// Get client statistics
  Future<ClientStatistics> getClientStatistics(String salonId) async {
    final allClients = await (select(clients)
          ..where((tbl) => tbl.salonId.equals(salonId))
          ..where((tbl) => tbl.deletedAt.isNull()))
        .get();

    final activeClients = allClients.where((c) => c.status == 'active').length;
    final totalSpent = allClients.fold<double>(0, (sum, c) => sum + c.totalSpent);
    final totalVisits = allClients.fold<int>(0, (sum, c) => sum + c.totalVisits);

    return ClientStatistics(
      totalClients: allClients.length,
      activeClients: activeClients,
      totalRevenue: totalSpent,
      totalVisits: totalVisits,
      averageSpendPerClient: activeClients > 0 ? totalSpent / activeClients : 0,
      averageVisitsPerClient: activeClients > 0 ? totalVisits / activeClients : 0,
    );
  }

  /// Update client visit statistics
  Future<void> updateClientVisitStats(String clientId, double spentAmount) async {
    final client = await getClientById(clientId);
    if (client != null) {
      await updateClient(
        clientId,
        ClientsCompanion(
          totalVisits: Value(client.totalVisits + 1),
          totalSpent: Value(client.totalSpent + spentAmount),
          lastVisitAt: Value(DateTime.now()),
        ),
      );
    }
  }

  /// Validate Japanese phone number format
  bool _isValidJapanesePhoneNumber(String phoneNumber) {
    final digits = phoneNumber.replaceAll(RegExp(r'\D'), '');
    
    // Mobile: 070/080/090-XXXX-XXXX (11 digits)
    if (digits.length == 11 && digits.startsWith(RegExp(r'0[789]0'))) {
      return true;
    }
    
    // Landline: 0X-XXXX-XXXX or 0XX-XXX-XXXX (10 digits)
    if (digits.length == 10 && digits.startsWith('0')) {
      return true;
    }
    
    return false;
  }
}

/// Client statistics data class
class ClientStatistics {
  const ClientStatistics({
    required this.totalClients,
    required this.activeClients,
    required this.totalRevenue,
    required this.totalVisits,
    required this.averageSpendPerClient,
    required this.averageVisitsPerClient,
  });

  final int totalClients;
  final int activeClients;
  final double totalRevenue;
  final int totalVisits;
  final double averageSpendPerClient;
  final double averageVisitsPerClient;
}