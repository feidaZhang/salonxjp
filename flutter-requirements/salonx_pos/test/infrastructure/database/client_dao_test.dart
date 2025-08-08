// SalonX POS Client DAO Tests
// Comprehensive tests for client data access operations

import 'package:flutter_test/flutter_test.dart';
import 'package:drift/native.dart';
import 'package:uuid/uuid.dart';

import 'package:salonx_pos/infrastructure/database/drift_database.dart';
import 'package:salonx_pos/infrastructure/database/tables/client_tables.dart';

void main() {
  group('ClientsDao', () {
    late AppDatabase database;
    late ClientsDao clientsDao;
    const uuid = Uuid();
    late String salonId;
    
    setUp(() async {
      database = AppDatabase.forTesting(NativeDatabase.memory());
      clientsDao = ClientsDao(database);
      salonId = uuid.v4();
    });

    tearDown(() async {
      await database.close();
    });

    group('Client Management', () {
      test('should create client with Japanese naming', () async {
        final clientId = uuid.v4();
        final client = ClientsCompanion.insert(
          id: clientId,
          salonId: salonId,
          familyName: '田中',
          givenName: '太郎',
          familyNameFurigana: 'たなか',
          givenNameFurigana: 'たろう',
          phoneNumber: const Value('090-1234-5678'),
          email: const Value('tanaka@example.com'),
          createdAt: DateTime.now(),
          updatedAt: DateTime.now(),
        );

        await clientsDao.createClient(client);
        
        final savedClient = await clientsDao.getClientById(clientId);
        expect(savedClient, isNotNull);
        expect(savedClient!.familyName, equals('田中'));
        expect(savedClient.givenName, equals('太郎'));
        expect(savedClient.salonId, equals(salonId));
      });

      test('should validate Japanese phone number format', () async {
        final clientId = uuid.v4();
        
        // Valid mobile number
        final validClient = ClientsCompanion.insert(
          id: clientId,
          salonId: salonId,
          familyName: '佐藤',
          givenName: '花子',
          familyNameFurigana: 'さとう',
          givenNameFurigana: 'はなこ',
          phoneNumber: const Value('080-1234-5678'),
          createdAt: DateTime.now(),
          updatedAt: DateTime.now(),
        );

        await expectLater(
          clientsDao.createClient(validClient),
          completes,
        );

        // Invalid phone number should throw
        final invalidClient = ClientsCompanion.insert(
          id: uuid.v4(),
          salonId: salonId,
          familyName: '山田',
          givenName: '次郎',
          familyNameFurigana: 'やまだ',
          givenNameFurigana: 'じろう',
          phoneNumber: const Value('123-456'), // Invalid format
          createdAt: DateTime.now(),
          updatedAt: DateTime.now(),
        );

        await expectLater(
          clientsDao.createClient(invalidClient),
          throwsA(isA<ArgumentError>()),
        );
      });

      test('should update client information', () async {
        final clientId = uuid.v4();
        
        // Create initial client
        await clientsDao.createClient(
          ClientsCompanion.insert(
            id: clientId,
            salonId: salonId,
            familyName: '鈴木',
            givenName: '一郎',
            familyNameFurigana: 'すずき',
            givenNameFurigana: 'いちろう',
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        );

        // Update client
        await clientsDao.updateClient(
          clientId,
          const ClientsCompanion(
            email: Value('suzuki@updated.com'),
            totalVisits: Value(5),
            totalSpent: Value(15000.0),
          ),
        );

        final updatedClient = await clientsDao.getClientById(clientId);
        expect(updatedClient!.email, equals('suzuki@updated.com'));
        expect(updatedClient.totalVisits, equals(5));
        expect(updatedClient.totalSpent, equals(15000.0));
      });

      test('should soft delete client', () async {
        final clientId = uuid.v4();
        
        await clientsDao.createClient(
          ClientsCompanion.insert(
            id: clientId,
            salonId: salonId,
            familyName: '高橋',
            givenName: '美咲',
            familyNameFurigana: 'たかはし',
            givenNameFurigana: 'みさき',
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        );

        await clientsDao.deleteClient(clientId);
        
        final deletedClient = await clientsDao.getClientById(clientId);
        expect(deletedClient, isNull, 
               reason: 'Soft deleted client should not be returned');
      });
    });

    group('Client Search', () {
      setUp(() async {
        // Create test clients
        final clients = [
          ClientsCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            familyName: '田中',
            givenName: '太郎',
            familyNameFurigana: 'たなか',
            givenNameFurigana: 'たろう',
            phoneNumber: const Value('090-1111-1111'),
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
          ClientsCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            familyName: '佐藤',
            givenName: '花子',
            familyNameFurigana: 'さとう',
            givenNameFurigana: 'はなこ',
            phoneNumber: const Value('080-2222-2222'),
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
          ClientsCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            familyName: '山田',
            givenName: '次郎',
            familyNameFurigana: 'やまだ',
            givenNameFurigana: 'じろう',
            email: const Value('yamada@example.com'),
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        ];

        for (final client in clients) {
          await clientsDao.createClient(client);
        }
      });

      test('should search by family name', () async {
        final results = await clientsDao.searchClients(salonId, '田中').first;
        
        expect(results.length, equals(1));
        expect(results.first.familyName, equals('田中'));
      });

      test('should search by furigana', () async {
        final results = await clientsDao.searchClients(salonId, 'さとう').first;
        
        expect(results.length, equals(1));
        expect(results.first.familyName, equals('佐藤'));
      });

      test('should search by phone number', () async {
        final results = await clientsDao.searchClients(salonId, '090-1111').first;
        
        expect(results.length, equals(1));
        expect(results.first.phoneNumber, equals('090-1111-1111'));
      });

      test('should search by email', () async {
        final results = await clientsDao.searchClients(salonId, 'yamada@').first;
        
        expect(results.length, equals(1));
        expect(results.first.email, equals('yamada@example.com'));
      });

      test('should return empty results for non-existent search', () async {
        final results = await clientsDao.searchClients(salonId, 'nonexistent').first;
        
        expect(results, isEmpty);
      });
    });

    group('Client Notes', () {
      late String clientId;
      late String staffId;

      setUp(() async {
        clientId = uuid.v4();
        staffId = uuid.v4();
        
        // Create test client
        await clientsDao.createClient(
          ClientsCompanion.insert(
            id: clientId,
            salonId: salonId,
            familyName: '中村',
            givenName: '優子',
            familyNameFurigana: 'なかむら',
            givenNameFurigana: 'ゆうこ',
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        );
      });

      test('should add client note', () async {
        final noteId = uuid.v4();
        final note = ClientNotesCompanion.insert(
          id: noteId,
          clientId: clientId,
          salonId: salonId,
          staffId: staffId,
          content: 'カラーリングのご希望：ブラウン系',
          noteType: 'service',
          createdAt: DateTime.now(),
          updatedAt: DateTime.now(),
        );

        await clientsDao.addClientNote(note);
        
        final notes = await clientsDao.watchClientNotes(clientId).first;
        expect(notes.length, equals(1));
        expect(notes.first.content, equals('カラーリングのご希望：ブラウン系'));
      });

      test('should retrieve notes in chronological order', () async {
        final notes = [
          ClientNotesCompanion.insert(
            id: uuid.v4(),
            clientId: clientId,
            salonId: salonId,
            staffId: staffId,
            content: '初回カウンセリング',
            createdAt: DateTime.now().subtract(const Duration(days: 2)),
            updatedAt: DateTime.now().subtract(const Duration(days: 2)),
          ),
          ClientNotesCompanion.insert(
            id: uuid.v4(),
            clientId: clientId,
            salonId: salonId,
            staffId: staffId,
            content: 'カット完了',
            createdAt: DateTime.now().subtract(const Duration(days: 1)),
            updatedAt: DateTime.now().subtract(const Duration(days: 1)),
          ),
          ClientNotesCompanion.insert(
            id: uuid.v4(),
            clientId: clientId,
            salonId: salonId,
            staffId: staffId,
            content: '次回予約：パーマ',
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        ];

        for (final note in notes) {
          await clientsDao.addClientNote(note);
        }

        final retrievedNotes = await clientsDao.watchClientNotes(clientId).first;
        expect(retrievedNotes.length, equals(3));
        // Should be in reverse chronological order (newest first)
        expect(retrievedNotes.first.content, equals('次回予約：パーマ'));
        expect(retrievedNotes.last.content, equals('初回カウンセリング'));
      });
    });

    group('Client Photos', () {
      late String clientId;
      late String staffId;

      setUp(() async {
        clientId = uuid.v4();
        staffId = uuid.v4();
        
        await clientsDao.createClient(
          ClientsCompanion.insert(
            id: clientId,
            salonId: salonId,
            familyName: '林',
            givenName: '愛',
            familyNameFurigana: 'はやし',
            givenNameFurigana: 'あい',
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        );
      });

      test('should add client photo with consent', () async {
        final photoId = uuid.v4();
        final photo = ClientPhotosCompanion.insert(
          id: photoId,
          clientId: clientId,
          salonId: salonId,
          staffId: staffId,
          photoUrl: '/photos/before_cut.jpg',
          photoType: 'before',
          clientConsent: true,
          description: const Value('カット前'),
          createdAt: DateTime.now(),
          updatedAt: DateTime.now(),
        );

        await clientsDao.addClientPhoto(photo);
        
        final photos = await clientsDao.watchClientPhotos(clientId).first;
        expect(photos.length, equals(1));
        expect(photos.first.photoType, equals('before'));
        expect(photos.first.clientConsent, isTrue);
      });

      test('should handle multiple photos per client', () async {
        final photoTypes = ['before', 'during', 'after'];
        
        for (final type in photoTypes) {
          await clientsDao.addClientPhoto(
            ClientPhotosCompanion.insert(
              id: uuid.v4(),
              clientId: clientId,
              salonId: salonId,
              staffId: staffId,
              photoUrl: '/photos/${type}_photo.jpg',
              photoType: type,
              createdAt: DateTime.now(),
              updatedAt: DateTime.now(),
            ),
          );
        }

        final photos = await clientsDao.watchClientPhotos(clientId).first;
        expect(photos.length, equals(3));
        
        final types = photos.map((p) => p.photoType).toList();
        expect(types, containsAll(['before', 'during', 'after']));
      });
    });

    group('Client Statistics', () {
      setUp(() async {
        // Create test clients with varying data
        final clients = [
          ClientsCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            familyName: '吉田',
            givenName: '美樹',
            familyNameFurigana: 'よしだ',
            givenNameFurigana: 'みき',
            status: 'active',
            totalSpent: 25000.0,
            totalVisits: 5,
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
          ClientsCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            familyName: '加藤',
            givenName: '健太',
            familyNameFurigana: 'かとう',
            givenNameFurigana: 'けんた',
            status: 'active',
            totalSpent: 15000.0,
            totalVisits: 3,
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
          ClientsCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            familyName: '松本',
            givenName: '悠',
            familyNameFurigana: 'まつもと',
            givenNameFurigana: 'ゆう',
            status: 'inactive',
            totalSpent: 8000.0,
            totalVisits: 2,
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        ];

        for (final client in clients) {
          await clientsDao.createClient(client);
        }
      });

      test('should calculate client statistics', () async {
        final stats = await clientsDao.getClientStatistics(salonId);
        
        expect(stats.totalClients, equals(3));
        expect(stats.activeClients, equals(2));
        expect(stats.totalRevenue, equals(48000.0));
        expect(stats.totalVisits, equals(10));
        expect(stats.averageSpendPerClient, equals(24000.0)); // (25000 + 15000) / 2
        expect(stats.averageVisitsPerClient, equals(4.0)); // (5 + 3) / 2
      });
    });

    group('Birthday Tracking', () {
      test('should find upcoming birthdays', () async {
        final now = DateTime.now();
        final upcomingBirthday = DateTime(1990, now.month, now.day + 10);
        final pastBirthday = DateTime(1985, now.month - 2, 15);

        // Create clients with different birthdays
        await clientsDao.createClient(
          ClientsCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            familyName: '近日',
            givenName: '誕生',
            familyNameFurigana: 'きんじつ',
            givenNameFurigana: 'たんじょう',
            birthDate: Value(upcomingBirthday),
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        );

        await clientsDao.createClient(
          ClientsCompanion.insert(
            id: uuid.v4(),
            salonId: salonId,
            familyName: '過去',
            givenName: '誕生',
            familyNameFurigana: 'かこ',
            givenNameFurigana: 'たんじょう',
            birthDate: Value(pastBirthday),
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        );

        final upcomingBirthdays = await clientsDao.watchUpcomingBirthdays(salonId).first;
        expect(upcomingBirthdays.length, equals(1));
        expect(upcomingBirthdays.first.familyName, equals('近日'));
      });
    });

    group('Visit Statistics Update', () {
      test('should update client visit statistics', () async {
        final clientId = uuid.v4();
        
        await clientsDao.createClient(
          ClientsCompanion.insert(
            id: clientId,
            salonId: salonId,
            familyName: '統計',
            givenName: '更新',
            familyNameFurigana: 'とうけい',
            givenNameFurigana: 'こうしん',
            totalVisits: 2,
            totalSpent: 10000.0,
            createdAt: DateTime.now(),
            updatedAt: DateTime.now(),
          ),
        );

        await clientsDao.updateClientVisitStats(clientId, 5500.0);
        
        final updatedClient = await clientsDao.getClientById(clientId);
        expect(updatedClient!.totalVisits, equals(3));
        expect(updatedClient.totalSpent, equals(15500.0));
        expect(updatedClient.lastVisitAt, isNotNull);
      });
    });
  });
}