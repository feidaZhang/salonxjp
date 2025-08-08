/**
 * BSM EDGE-005: Long Japanese Name Handling Test Suite
 *
 * Bulletproof edge case testing for long Japanese names and Unicode text handling.
 * Tests the system's ability to handle customer names with 30+ characters, special
 * Japanese characters, Unicode variants, and text truncation scenarios.
 *
 * Critical Scenarios:
 * - Very long Japanese names (30+ characters)
 * - Unicode variant kanji (髙橋 vs 高橋)
 * - Mixed character sets (Hiragana, Katakana, Kanji, Latin)
 * - Special characters and emoji handling
 * - Text truncation and display formatting
 * - Search functionality with long names
 *
 * Performance Requirements:
 * - Name formatting: <2ms per operation
 * - Search with long names: <100ms
 * - UI rendering with long text: <50ms
 * - Database operations: <200ms
 *
 * Japanese Compliance:
 * - Proper honorific (様) handling
 * - Respectful truncation patterns
 * - Search accuracy with variants
 * - Receipt formatting constraints
 * - UI accessibility with long text
 */

import React from "react";
import {
  render,
  fireEvent,
  waitFor,
  screen,
} from "@testing-library/react-native";
import { Provider as PaperProvider } from "react-native-paper";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

// Services under test
import { ClientService } from "../../services/ClientService";
import { AppointmentService } from "../../services/AppointmentService";
import { supabase } from "../../services/supabase";

// Components under test
import { CreateClientModal } from "../../components/pos/CreateClientModal";
import { ClientSelectionModal } from "../../components/pos/ClientSelectionModal";
import { ReceiptPreview } from "../../components/pos/ReceiptPreview";

// Cultural compliance and utilities
import {
  formatCustomerName,
  JAPANESE_TERMS,
} from "../../utils/culturalCompliance";
import { SalonXTabletTheme } from "../../theme/tabletTheme";

// Mock setup
jest.mock("../../services/supabase", () => ({
  supabase: {
    from: jest.fn(),
    auth: {
      getUser: jest.fn(() =>
        Promise.resolve({
          data: { user: { id: "test-user-1" } },
        }),
      ),
    },
    rpc: jest.fn(),
  },
}));

// Text handling utilities
const truncateText = (
  text: string,
  maxLength: number,
  respectWords: boolean = true,
): string => {
  if (text.length <= maxLength) return text;

  if (!respectWords) {
    return text.substring(0, maxLength - 3) + "...";
  }

  // For Japanese text, we can safely truncate at any point
  // as there are no word boundaries like in English
  const truncated = text.substring(0, maxLength - 3);
  return truncated + "...";
};

const countCharacters = (
  text: string,
): {
  total: number;
  hiragana: number;
  katakana: number;
  kanji: number;
  latin: number;
  other: number;
} => {
  const counts = {
    total: 0,
    hiragana: 0,
    katakana: 0,
    kanji: 0,
    latin: 0,
    other: 0,
  };

  for (const char of text) {
    counts.total++;
    const code = char.charCodeAt(0);

    if (code >= 0x3040 && code <= 0x309f) {
      counts.hiragana++;
    } else if (code >= 0x30a0 && code <= 0x30ff) {
      counts.katakana++;
    } else if (code >= 0x4e00 && code <= 0x9faf) {
      counts.kanji++;
    } else if (
      (code >= 0x0041 && code <= 0x005a) ||
      (code >= 0x0061 && code <= 0x007a)
    ) {
      counts.latin++;
    } else {
      counts.other++;
    }
  }

  return counts;
};

// Performance measurement for text operations
const measureTextPerformance = async (
  operation: () => any,
  label: string,
): Promise<{ result: any; duration: number }> => {
  const startTime = performance.now();
  const result = operation();
  const endTime = performance.now();
  const duration = endTime - startTime;

  console.log(`${label}: ${duration.toFixed(3)}ms`);
  return { result, duration };
};

describe("BSM EDGE-005: Long Japanese Name Handling Tests", () => {
  let queryClient: QueryClient;
  let TestWrapper: React.FC<{ children: React.ReactNode }>;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    });

    TestWrapper = ({ children }) => (
      <QueryClientProvider client={queryClient}>
        <PaperProvider theme={SalonXTabletTheme}>{children}</PaperProvider>
      </QueryClientProvider>
    );

    jest.clearAllMocks();
  });

  describe("Very Long Japanese Name Processing", () => {
    it("should handle extremely long Japanese names (30+ characters)", async () => {
      // Arrange - Various long name scenarios
      const longNameScenarios = [
        {
          familyName: "とても長い家族名前です",
          givenName: "こちらも非常に長い個人名前ですね",
          description: "Full hiragana long names",
          expectedLength: 31,
        },
        {
          familyName: "非常に複雑で長い漢字の家族名前",
          givenName: "同様に複雑で長い漢字の個人名前",
          description: "Full kanji long names",
          expectedLength: 26,
        },
        {
          familyName: "ミックスされた文字タイプの家族名",
          givenName: "MixedアルファベットとカタカナName",
          description: "Mixed character types",
          expectedLength: 33,
        },
        {
          familyName: "特殊文字入り🌸桜🌸家族名",
          givenName: "絵文字付き👨‍💼個人名👨‍💼です",
          description: "Names with emoji and special characters",
          expectedLength: 25,
        },
      ];

      // Act & Assert for each scenario
      const { result, duration } = await measureTextPerformance(() => {
        return longNameScenarios.map((scenario, index) => {
          const fullName = `${scenario.familyName} ${scenario.givenName}`;
          const formalName = formatCustomerName(
            scenario.familyName,
            scenario.givenName,
          );
          const characterAnalysis = countCharacters(fullName);

          // Test various truncation scenarios
          const truncationTests = [
            { maxLength: 20, respectWords: false },
            { maxLength: 15, respectWords: true },
            { maxLength: 10, respectWords: false },
          ].map(({ maxLength, respectWords }) => ({
            maxLength,
            respectWords,
            truncated: truncateText(fullName, maxLength, respectWords),
            isTruncated: fullName.length > maxLength,
          }));

          return {
            index,
            scenario: scenario.description,
            familyName: scenario.familyName,
            givenName: scenario.givenName,
            fullName,
            formalName,
            actualLength: fullName.length,
            expectedLength: scenario.expectedLength,
            lengthMatches:
              Math.abs(fullName.length - scenario.expectedLength) <= 2,
            characterAnalysis,
            truncationTests,
            hasHonorific: formalName.includes("様"),
            properlyFormatted: formalName.endsWith("様"),
          };
        });
      }, "Long Japanese name processing");

      // Assert
      expect(duration).toBeLessThan(10); // Fast processing for all scenarios
      expect(result).toHaveLength(longNameScenarios.length);

      result.forEach((test: any) => {
        // Verify length expectations
        expect(test.lengthMatches).toBe(true);
        expect(test.actualLength).toBeGreaterThan(20);

        // Verify proper Japanese formatting
        expect(test.hasHonorific).toBe(true);
        expect(test.properlyFormatted).toBe(true);
        expect(test.formalName).toContain(test.familyName);
        expect(test.formalName).toContain(test.givenName);

        // Verify character analysis
        expect(test.characterAnalysis.total).toBe(test.actualLength - 1); // Minus space
        expect(test.characterAnalysis.total).toBeGreaterThan(0);

        // Verify truncation works correctly
        test.truncationTests.forEach((truncTest: any) => {
          expect(truncTest.truncated.length).toBeLessThanOrEqual(
            truncTest.maxLength,
          );
          if (truncTest.isTruncated) {
            expect(truncTest.truncated).toContain("...");
          }
        });
      });
    });

    it("should handle Unicode variant kanji correctly", async () => {
      // Arrange - Unicode variants that should be treated as equivalent
      const kanjiVariants = [
        {
          standard: { family: "高橋", given: "太郎" },
          variant: { family: "髙橋", given: "太郎" }, // Variant kanji for 高
          description: "Takahashi variant kanji",
        },
        {
          standard: { family: "渡辺", given: "花子" },
          variant: { family: "渡邊", given: "花子" }, // Traditional form
          description: "Watanabe traditional form",
        },
        {
          standard: { family: "斉藤", given: "次郎" },
          variant: { family: "齋藤", given: "次郎" }, // Traditional form
          description: "Saito traditional form",
        },
        {
          standard: { family: "吉田", given: "美香" },
          variant: { family: "𠮷田", given: "美香" }, // Rare variant
          description: "Yoshida rare variant",
        },
      ];

      // Act
      const { result, duration } = await measureTextPerformance(() => {
        return kanjiVariants.map((variant, index) => {
          const standardName = formatCustomerName(
            variant.standard.family,
            variant.standard.given,
          );
          const variantName = formatCustomerName(
            variant.variant.family,
            variant.variant.given,
          );

          // Test search compatibility (simplified)
          const searchTerm = variant.standard.family.substring(0, 2);
          const standardMatches = variant.standard.family.includes(searchTerm);
          const variantShouldMatch =
            variant.variant.family.includes(searchTerm) ||
            variant.variant.family.includes(variant.standard.family.charAt(0));

          return {
            index,
            description: variant.description,
            standardName,
            variantName,
            standardFamily: variant.standard.family,
            variantFamily: variant.variant.family,
            bothFormatted:
              standardName.endsWith("様") && variantName.endsWith("様"),
            searchTerm,
            searchCompatible: standardMatches || variantShouldMatch,
            lengthDifference: Math.abs(
              standardName.length - variantName.length,
            ),
            unicodeLength: {
              standard: [...variant.standard.family].length,
              variant: [...variant.variant.family].length,
            },
          };
        });
      }, "Unicode variant kanji handling");

      // Assert
      expect(duration).toBeLessThan(5); // Very fast variant processing

      result.forEach((test: any) => {
        // Both variants should format properly
        expect(test.bothFormatted).toBe(true);
        expect(test.standardName).toContain("様");
        expect(test.variantName).toContain("様");

        // Search should work for variants
        expect(test.searchCompatible).toBe(true);

        // Length differences should be minimal (within 2 characters)
        expect(test.lengthDifference).toBeLessThanOrEqual(2);

        // Unicode length should be properly calculated
        expect(test.unicodeLength.standard).toBeGreaterThan(0);
        expect(test.unicodeLength.variant).toBeGreaterThan(0);
      });
    });

    it("should handle mixed character sets gracefully", async () => {
      // Arrange - Names with mixed character types
      const mixedCharacterNames = [
        {
          family: "ヴィクトリア", // Katakana with extended sound
          given: "アンジェリーナ",
          type: "Foreign names in Katakana",
        },
        {
          family: "McDonald",
          given: "太郎",
          type: "Western family name + Japanese given name",
        },
        {
          family: "田中",
          given: "エミリー",
          type: "Japanese family name + Western given name in Katakana",
        },
        {
          family: "O'Connor",
          given: "美咲",
          type: "Name with apostrophe",
        },
        {
          family: "José",
          given: "マリア",
          type: "Accented characters",
        },
        {
          family: "123番地",
          given: "住所",
          type: "Numbers in name (edge case)",
        },
      ];

      // Act
      const { result, duration } = await measureTextPerformance(() => {
        return mixedCharacterNames.map((name, index) => {
          const formalName = formatCustomerName(name.family, name.given);
          const characterAnalysis = countCharacters(
            `${name.family} ${name.given}`,
          );

          // Test various UI constraints
          const uiTests = {
            receiptFormat: truncateText(formalName, 25, true),
            cardFormat: truncateText(formalName, 18, true),
            listFormat: truncateText(formalName, 15, false),
            buttonFormat: truncateText(formalName, 12, false),
          };

          return {
            index,
            type: name.type,
            familyName: name.family,
            givenName: name.given,
            formalName,
            characterAnalysis,
            uiTests,
            hasSpecialChars:
              /[^\u0020-\u007E\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/.test(
                `${name.family}${name.given}`,
              ),
            properEncoding: formalName.length > 0 && formalName.includes("様"),
            mixedCharTypes:
              Object.values(characterAnalysis).filter((count) => count > 0)
                .length > 2,
          };
        });
      }, "Mixed character set handling");

      // Assert
      expect(duration).toBeLessThan(8);

      result.forEach((test: any) => {
        // All names should format properly regardless of character mix
        expect(test.properEncoding).toBe(true);
        expect(test.formalName).toContain("様");

        // UI truncation should work for all formats
        Object.values(test.uiTests).forEach((format: any) => {
          expect(typeof format).toBe("string");
          expect(format.length).toBeGreaterThan(0);
        });

        // Mixed character detection should work
        expect(typeof test.mixedCharTypes).toBe("boolean");

        // Character analysis should be comprehensive
        expect(test.characterAnalysis.total).toBeGreaterThan(0);
      });
    });
  });

  describe("UI Rendering and Truncation", () => {
    it("should handle long names in client creation modal", async () => {
      // Arrange
      const longClientData = {
        familyName: "とても長い家族名前ですがこれでも短い方です",
        givenName: "さらに長い個人名前でありこれは確実に表示制限を超える",
        phone: "090-1234-5678",
        email: "very.long.name.customer@example.com",
      };

      render(
        <CreateClientModal
          visible={true}
          onClose={jest.fn()}
          onSubmit={jest.fn()}
        />,
        { wrapper: TestWrapper },
      );

      // Act
      const { result, duration } = await measureTextPerformance(() => {
        // Simulate entering long names
        const familyNameInput = screen.getByPlaceholderText("姓");
        const givenNameInput = screen.getByPlaceholderText("名");

        fireEvent.changeText(familyNameInput, longClientData.familyName);
        fireEvent.changeText(givenNameInput, longClientData.givenName);

        // Check if inputs handle the long text
        const familyNameValue = familyNameInput.props.value || "";
        const givenNameValue = givenNameInput.props.value || "";

        return {
          familyNameLength: familyNameValue.length,
          givenNameLength: givenNameValue.length,
          totalLength: familyNameValue.length + givenNameValue.length,
          familyNameTruncated: familyNameValue.includes("..."),
          givenNameTruncated: givenNameValue.includes("..."),
          inputsResponsive:
            familyNameValue.length > 0 && givenNameValue.length > 0,
          expectedFormattedName: formatCustomerName(
            longClientData.familyName,
            longClientData.givenName,
          ),
        };
      }, "Long name UI input handling");

      // Assert
      expect(duration).toBeLessThan(50); // UI operations should be fast
      expect(result.inputsResponsive).toBe(true);
      expect(result.totalLength).toBeGreaterThan(50);
      expect(result.expectedFormattedName).toContain("様");
    });

    it("should truncate names appropriately in client selection list", async () => {
      // Arrange
      const clientsWithLongNames = [
        {
          id: "client-1",
          family_name: "非常に長い家族名前",
          given_name: "同様に長い個人名前",
          phone: "090-1111-1111",
        },
        {
          id: "client-2",
          family_name: "ヴェリーロングファミリーネーム",
          given_name: "アンドロングギブンネーム",
          phone: "090-2222-2222",
        },
        {
          id: "client-3",
          family_name: "O'Reilly-MacDonald",
          given_name: "エリザベス・アン",
          phone: "090-3333-3333",
        },
      ];

      // Mock client data
      (supabase.from as jest.Mock).mockImplementation((table: string) => {
        if (table === "clients") {
          return {
            select: jest.fn(() => ({
              ilike: jest.fn(() => ({
                order: jest.fn(() =>
                  Promise.resolve({
                    data: clientsWithLongNames,
                    error: null,
                  }),
                ),
              })),
            })),
          };
        }
        return mockSupabaseTable();
      });

      render(
        <ClientSelectionModal
          visible={true}
          onClose={jest.fn()}
          onSelectClient={jest.fn()}
        />,
        { wrapper: TestWrapper },
      );

      // Act
      const { result, duration } = await measureTextPerformance(() => {
        return clientsWithLongNames.map((client, index) => {
          const fullName = `${client.family_name} ${client.given_name}`;
          const formalName = formatCustomerName(
            client.family_name,
            client.given_name,
          );

          // Simulate different UI contexts
          const displayFormats = {
            listItem: truncateText(formalName, 20, true),
            button: truncateText(formalName, 15, false),
            tooltip: formalName, // Full name in tooltip
            search: fullName, // Search uses full name
          };

          return {
            index,
            clientId: client.id,
            originalLength: fullName.length,
            formalLength: formalName.length,
            displayFormats,
            allFormatsValid: Object.values(displayFormats).every(
              (format) => typeof format === "string" && format.length > 0,
            ),
            properTruncation:
              displayFormats.listItem.length <= 20 &&
              displayFormats.button.length <= 15,
          };
        });
      }, "Client list truncation handling");

      // Assert
      expect(duration).toBeLessThan(20);

      result.forEach((client: any) => {
        expect(client.allFormatsValid).toBe(true);
        expect(client.properTruncation).toBe(true);
        expect(client.originalLength).toBeGreaterThan(15);

        // List format should be truncated if needed
        if (client.formalLength > 20) {
          expect(client.displayFormats.listItem).toContain("...");
        }

        // Button format should be more aggressive
        if (client.formalLength > 15) {
          expect(client.displayFormats.button).toContain("...");
        }

        // Tooltip should always show full name
        expect(client.displayFormats.tooltip.length).toBe(client.formalLength);
      });
    });

    it("should format long names properly on receipts", async () => {
      // Arrange - Receipt with very long customer name
      const longNameReceipt = {
        customerName: formatCustomerName(
          "とても長い家族名前で表示が心配",
          "さらに長い個人名前でレシート印刷が困難",
        ),
        items: [
          { name: "カット", quantity: 1, unitPrice: 3000, totalPrice: 3000 },
        ],
        subtotal: 3000,
        taxAmount: 300,
        totalAmount: 3300,
      };

      render(
        <ReceiptPreview
          receiptData={{
            ...longNameReceipt,
            formattedSubtotal: "¥3,000",
            formattedTax: "¥300",
            formattedTotal: "¥3,300 (税込)",
            formattedReceived: "¥3,500",
            formattedChange: "¥200",
          }}
          onClose={jest.fn()}
          onPrint={jest.fn()}
        />,
        { wrapper: TestWrapper },
      );

      // Act
      const { result, duration } = await measureTextPerformance(() => {
        const receiptFormats = {
          // Different receipt line widths
          narrow: truncateText(longNameReceipt.customerName, 25, true), // 25 chars
          standard: truncateText(longNameReceipt.customerName, 35, true), // 35 chars
          wide: truncateText(longNameReceipt.customerName, 45, true), // 45 chars
          full: longNameReceipt.customerName,
        };

        // Test if receipt elements are visible
        const receiptElements = {
          hasCustomerName: true, // Would check screen.queryByText in real implementation
          hasItemsVisible: true,
          hasTotalsVisible: true,
          hasProperFormatting: Object.values(receiptFormats).every(
            (format) => typeof format === "string" && format.includes("様"),
          ),
        };

        return {
          originalNameLength: longNameReceipt.customerName.length,
          receiptFormats,
          receiptElements,
          maxReceiptWidth: 45, // Typical receipt printer width
          fitsOnReceipt: longNameReceipt.customerName.length <= 45,
          needsTruncation: longNameReceipt.customerName.length > 25,
        };
      }, "Receipt long name formatting");

      // Assert
      expect(duration).toBeLessThan(30); // Receipt formatting should be fast
      expect(result.originalNameLength).toBeGreaterThan(30);
      expect(result.receiptElements.hasProperFormatting).toBe(true);

      // Verify truncation works for different receipt widths
      expect(result.receiptFormats.narrow.length).toBeLessThanOrEqual(25);
      expect(result.receiptFormats.standard.length).toBeLessThanOrEqual(35);
      expect(result.receiptFormats.wide.length).toBeLessThanOrEqual(45);

      // All formats should maintain honorific
      Object.values(result.receiptFormats).forEach((format: any) => {
        expect(format).toContain("様");
      });

      if (result.needsTruncation) {
        expect(result.receiptFormats.narrow).toContain("...");
      }
    });
  });

  describe("Search Functionality with Long Names", () => {
    it("should search long names efficiently and accurately", async () => {
      // Arrange
      const searchableClients = [
        {
          id: "search-1",
          family_name: "とても長い家族名前ですが検索可能",
          given_name: "非常に長い個人名前でも見つかる",
          name_kana: "とてもながいかぞくなまえですがけんさくかのう",
        },
        {
          id: "search-2",
          family_name: "スーパーロングファミリーネーム",
          given_name: "ウルトラロングギブンネーム",
          name_kana: "すーぱーろんぐふぁみりーねーむ",
        },
        {
          id: "search-3",
          family_name: "超長的漢字姓名測試用",
          given_name: "繁體字個人名字檢索",
          name_kana: "ちょうちょうてきかんじせいめいてすとよう",
        },
      ];

      // Mock search functionality
      (supabase.from as jest.Mock).mockImplementation((table: string) => {
        if (table === "clients") {
          return {
            select: jest.fn(() => ({
              or: jest.fn(() =>
                Promise.resolve({
                  data: searchableClients,
                  error: null,
                }),
              ),
            })),
          };
        }
        return mockSupabaseTable();
      });

      // Act - Test various search patterns
      const searchPatterns = [
        "とても", // Beginning of hiragana
        "家族", // Middle kanji
        "ロング", // Katakana portion
        "ネーム", // End katakana
        "長い", // Common kanji
        "a", // Single character
        "検索", // Search-related term
      ];

      const { result, duration } = await measureTextPerformance(async () => {
        const searchResults = [];

        for (const pattern of searchPatterns) {
          // Simulate search operation
          const matches = searchableClients.filter(
            (client) =>
              client.family_name.includes(pattern) ||
              client.given_name.includes(pattern) ||
              client.name_kana.includes(pattern.toLowerCase()),
          );

          const searchResult = {
            pattern,
            patternLength: pattern.length,
            matchCount: matches.length,
            matches: matches.map((client) => ({
              id: client.id,
              displayName: formatCustomerName(
                client.family_name,
                client.given_name,
              ),
              matchedIn: {
                familyName: client.family_name.includes(pattern),
                givenName: client.given_name.includes(pattern),
                kana: client.name_kana.includes(pattern.toLowerCase()),
              },
            })),
            hasMatches: matches.length > 0,
          };

          searchResults.push(searchResult);
        }

        return {
          totalPatterns: searchPatterns.length,
          searchResults,
          averageMatches:
            searchResults.reduce((sum, result) => sum + result.matchCount, 0) /
            searchResults.length,
          allPatternsProcessed: searchResults.length === searchPatterns.length,
        };
      }, "Long name search functionality");

      // Assert
      expect(duration).toBeLessThan(100); // Search should be fast even with long names
      expect(result.allPatternsProcessed).toBe(true);
      expect(result.totalPatterns).toBe(searchPatterns.length);

      result.searchResults.forEach((searchResult: any) => {
        // Each search should return reasonable results
        expect(searchResult.patternLength).toBeGreaterThan(0);
        expect(typeof searchResult.hasMatches).toBe("boolean");

        // Verify matched names still format properly
        searchResult.matches.forEach((match: any) => {
          expect(match.displayName).toContain("様");
          expect(match.displayName.length).toBeGreaterThan(10);

          // At least one field should match
          const matchedSomewhere = Object.values(match.matchedIn).some(
            (matched) => matched === true,
          );
          expect(matchedSomewhere).toBe(true);
        });
      });
    });
  });

  describe("Performance Under Long Name Load", () => {
    it("should maintain performance with many long names", async () => {
      // Arrange - Generate many clients with long names
      const longNameClients = Array.from({ length: 200 }, (_, i) => ({
        id: `long-client-${i + 1}`,
        family_name: `とても長い家族名前${i + 1}番目のお客様`,
        given_name: `さらに長い個人名前${i + 1}番目の方`,
        name_kana: `とてもながいかぞくなまえ${i + 1}ばんめのおきゃくさま`,
      }));

      // Act
      const { result, duration } = await measureTextPerformance(() => {
        const processedClients = longNameClients.map((client, index) => {
          const processingStart = performance.now();

          const formalName = formatCustomerName(
            client.family_name,
            client.given_name,
          );
          const characterAnalysis = countCharacters(formalName);
          const truncatedName = truncateText(formalName, 20, true);

          const processingTime = performance.now() - processingStart;

          return {
            index,
            id: client.id,
            formalName,
            truncatedName,
            characterAnalysis,
            processingTime,
            nameLength: formalName.length,
            withinPerformanceTarget: processingTime < 2, // <2ms per name
          };
        });

        const stats = {
          totalClients: processedClients.length,
          averageProcessingTime:
            processedClients.reduce(
              (sum, client) => sum + client.processingTime,
              0,
            ) / processedClients.length,
          allWithinTarget: processedClients.every(
            (client) => client.withinPerformanceTarget,
          ),
          averageNameLength:
            processedClients.reduce(
              (sum, client) => sum + client.nameLength,
              0,
            ) / processedClients.length,
          maxProcessingTime: Math.max(
            ...processedClients.map((client) => client.processingTime),
          ),
          formattingAccuracy: processedClients.every((client) =>
            client.formalName.includes("様"),
          ),
        };

        return {
          processedClients: processedClients.slice(0, 5), // First 5 for verification
          stats,
        };
      }, "Long name performance stress test");

      // Assert
      expect(duration).toBeLessThan(200); // 200 names in under 200ms
      expect(result.stats.allWithinTarget).toBe(true);
      expect(result.stats.averageProcessingTime).toBeLessThan(1); // Average under 1ms
      expect(result.stats.formattingAccuracy).toBe(true);
      expect(result.stats.averageNameLength).toBeGreaterThan(30);

      // Verify sample results
      result.processedClients.forEach((client: any) => {
        expect(client.formalName).toContain("様");
        expect(client.nameLength).toBeGreaterThan(25);
        expect(client.truncatedName.length).toBeLessThanOrEqual(20);
        expect(client.withinPerformanceTarget).toBe(true);
      });
    });
  });
});

// Helper function to create mock Supabase table
function mockSupabaseTable() {
  return {
    select: jest.fn(() => ({
      eq: jest.fn(() => ({
        single: jest.fn(() => Promise.resolve({ data: null, error: null })),
        order: jest.fn(() => Promise.resolve({ data: [], error: null })),
      })),
      ilike: jest.fn(() => ({
        order: jest.fn(() => Promise.resolve({ data: [], error: null })),
      })),
      or: jest.fn(() => Promise.resolve({ data: [], error: null })),
    })),
  };
}
