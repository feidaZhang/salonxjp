/**
 * POS Left Panel - Services/Products Selection
 * Left section of the 3-panel POS layout
 * Optimized for Japanese salon workflows with 60fps performance
 */

import React, { useState, useCallback, useMemo, memo, useEffect } from "react";
import { View, StyleSheet, FlatList, Dimensions, Alert } from "react-native";
import { Text, Card, Badge } from "react-native-paper";
import { JapaneseText } from "../../theme/japaneseFonts";
import { SalonXTabletTheme } from "../../theme/tabletTheme";
import { formatPrice } from "../../utils/culturalCompliance";
import { TabletButton } from "../ui/TabletButton";
import { moderateScale } from "react-native-size-matters";
import * as Haptics from "expo-haptics";
import InventoryService, {
  type ProductInventory,
} from "../../services/InventoryService";

// Import types from database
import type { Database } from "../../../../../supabase/database.types";
type Service = Database["public"]["Tables"]["services"]["Row"];
type Product = Database["public"]["Tables"]["products"]["Row"];

// Screen dimensions for responsive layout
const { width, height } = Dimensions.get("window");
const isLandscape = width > height;

// POS item types for unified handling with inventory integration
export interface POSItem {
  id: string;
  name: string;
  price: number;
  type: "service" | "product";
  duration?: number; // Only for services
  category?: string;
  // BSM POS-002: Real-time inventory fields
  currentStock?: number;
  minimumStock?: number;
  isTrackable?: boolean;
  stockStatus?: "available" | "low" | "out" | "negative";
}

// Component props with enhanced inventory support
interface POSLeftPanelProps {
  services: Service[];
  products: Product[];
  onAddToCart: (item: POSItem) => void;
  disabled?: boolean;
  // BSM POS-002: Real-time inventory checking
  onInventoryCheck?: (productId: string, quantity: number) => Promise<boolean>;
}

export const POSLeftPanel: React.FC<POSLeftPanelProps> = memo(
  ({ services, products, onAddToCart, disabled = false, onInventoryCheck }) => {
    // State management
    const [activeTab, setActiveTab] = useState<"services" | "products">(
      "services",
    );
    const [productInventory, setProductInventory] = useState<
      Map<string, ProductInventory>
    >(new Map());
    const [inventoryLoading, setInventoryLoading] = useState(false);

    // BSM POS-002: Load product inventory when products tab becomes active
    useEffect(() => {
      const loadProductInventory = async () => {
        if (
          activeTab === "products" &&
          products.length > 0 &&
          productInventory.size === 0
        ) {
          setInventoryLoading(true);
          try {
            // Load inventory for all trackable products in parallel
            const inventoryPromises = products
              .filter((product) => product.is_trackable)
              .map(async (product) => {
                const inventory = await InventoryService.getProductInventory(
                  product.id,
                );
                return { productId: product.id, inventory };
              });

            const inventoryResults = await Promise.all(inventoryPromises);
            const newInventoryMap = new Map<string, ProductInventory>();

            inventoryResults.forEach(({ productId, inventory }) => {
              if (inventory) {
                newInventoryMap.set(productId, inventory);
              }
            });

            setProductInventory(newInventoryMap);
          } catch (error) {
            console.warn("Failed to load product inventory:", error);
          } finally {
            setInventoryLoading(false);
          }
        }
      };

      loadProductInventory();
    }, [activeTab, products, productInventory.size]);

    // Helper function to determine stock status
    const getStockStatus = useCallback(
      (inventory: ProductInventory | undefined): POSItem["stockStatus"] => {
        if (!inventory || !inventory.isTrackable) return "available";

        if (inventory.currentStock < 0) return "negative";
        if (inventory.currentStock === 0) return "out";
        if (inventory.currentStock <= inventory.minimumStock) return "low";
        return "available";
      },
      [],
    );

    // Transform database items to POS items with performance optimization
    const posServices: POSItem[] = useMemo(
      () =>
        services.map((service) => ({
          id: service.id,
          name: service.name,
          price: service.price,
          type: "service" as const,
          duration: service.duration_minutes,
          category: "サービス",
        })),
      [services],
    );

    // BSM POS-002: Enhanced products with real-time inventory integration
    const posProducts: POSItem[] = useMemo(
      () =>
        products.map((product) => {
          const inventory = productInventory.get(product.id);
          return {
            id: product.id,
            name: product.name,
            price: product.retail_price,
            type: "product" as const,
            category: product.category || "その他",
            // BSM POS-002: Real-time inventory fields
            currentStock: inventory?.currentStock,
            minimumStock: inventory?.minimumStock,
            isTrackable: product.is_trackable,
            stockStatus: getStockStatus(inventory),
          };
        }),
      [products, productInventory, getStockStatus],
    );

    // BSM POS-002: Enhanced item addition with real-time inventory checking
    const handleAddToCart = useCallback(
      async (item: POSItem) => {
        if (disabled) return;

        // BSM POS-002: Real-time stock validation for products
        if (item.type === "product" && item.isTrackable) {
          // Check stock status
          if (item.stockStatus === "out") {
            Alert.alert(
              "在庫切れ",
              `${item.name}の在庫が切れています。\n\n※ 在庫補充後にご利用ください`,
              [{ text: "OK", style: "default" }],
            );
            return;
          }

          if (item.stockStatus === "negative") {
            Alert.alert(
              "在庫不足警告",
              `${item.name}の在庫がマイナス（${item.currentStock || 0}）です。\n\n続行しますか？`,
              [
                { text: "キャンセル", style: "cancel" },
                {
                  text: "続行",
                  style: "destructive",
                  onPress: () => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    onAddToCart(item);
                  },
                },
              ],
            );
            return;
          }

          // Optional: Use custom inventory check callback
          if (onInventoryCheck) {
            const canAdd = await onInventoryCheck(item.id, 1);
            if (!canAdd) {
              Alert.alert(
                "在庫確認エラー",
                `${item.name}の在庫確認中にエラーが発生しました`,
                [{ text: "OK", style: "default" }],
              );
              return;
            }
          }

          // Show low stock warning but allow addition
          if (item.stockStatus === "low") {
            Alert.alert(
              "在庫少量警告",
              `${item.name}の在庫が少なくなっています（残り${item.currentStock}個）。\n\n※ 補充をお勧めします`,
              [
                { text: "キャンセル", style: "cancel" },
                {
                  text: "追加",
                  style: "default",
                  onPress: () => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    onAddToCart(item);
                  },
                },
              ],
            );
            return;
          }
        }

        // Standard item addition for services and available products
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onAddToCart(item);
      },
      [onAddToCart, disabled, onInventoryCheck],
    );

    // Handle tab switching
    const handleTabSwitch = useCallback(
      (tab: "services" | "products") => {
        if (disabled) return;

        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setActiveTab(tab);
      },
      [disabled],
    );

    // BSM POS-002: Enhanced POS Item Component with inventory display
    const POSItemCard = memo(
      ({
        item,
        onAdd,
        disabled,
      }: {
        item: POSItem;
        onAdd: (item: POSItem) => void;
        disabled: boolean;
      }) => {
        const handlePress = useCallback(() => {
          if (!disabled) {
            onAdd(item);
          }
        }, [item, onAdd, disabled]);

        const formattedPrice = useMemo(
          () => formatPrice(item.price, true),
          [item.price],
        );

        // BSM POS-002: Stock badge configuration
        const stockBadge = useMemo(() => {
          if (item.type === "service" || !item.isTrackable) return null;

          switch (item.stockStatus) {
            case "out":
              return { text: "在庫切れ", color: "#f44336" }; // Red
            case "low":
              return { text: `残り${item.currentStock}`, color: "#ff9800" }; // Orange
            case "negative":
              return { text: `${item.currentStock}`, color: "#e91e63" }; // Pink
            default:
              return item.currentStock !== undefined
                ? { text: `在庫${item.currentStock}`, color: "#4caf50" } // Green
                : null;
          }
        }, [item]);

        // Determine if item should be disabled
        const isItemDisabled =
          disabled || (item.type === "product" && item.stockStatus === "out");

        return (
          <Card
            style={[
              styles.itemCard,
              item.stockStatus === "out" && styles.outOfStockCard,
              item.stockStatus === "low" && styles.lowStockCard,
              item.stockStatus === "negative" && styles.negativeStockCard,
            ]}
            mode="outlined"
          >
            <Card.Content style={styles.itemContent}>
              {/* BSM POS-002: Stock badge display */}
              {stockBadge && (
                <View style={styles.stockBadgeContainer}>
                  <Badge
                    size={moderateScale(20)}
                    style={[
                      styles.stockBadge,
                      { backgroundColor: stockBadge.color },
                    ]}
                  >
                    <Text style={styles.stockBadgeText}>{stockBadge.text}</Text>
                  </Badge>
                </View>
              )}

              <View style={styles.itemInfo}>
                <JapaneseText
                  style={[
                    styles.itemName,
                    isItemDisabled && styles.disabledText,
                  ]}
                  weight="medium"
                >
                  {item.name}
                </JapaneseText>
                <Text
                  style={[
                    styles.itemPrice,
                    isItemDisabled && styles.disabledText,
                  ]}
                >
                  {formattedPrice}
                </Text>
                {item.duration && (
                  <Text
                    style={[
                      styles.itemDuration,
                      isItemDisabled && styles.disabledText,
                    ]}
                  >
                    {item.duration}分
                  </Text>
                )}
              </View>

              <TabletButton
                size="medium"
                variant={item.stockStatus === "out" ? "outline" : "primary"}
                onPress={handlePress}
                style={styles.addButton}
                disabled={isItemDisabled}
              >
                {item.stockStatus === "out" ? "在庫切れ" : "追加"}
              </TabletButton>
            </Card.Content>
          </Card>
        );
      },
    );

    // Optimized render function with memoized component
    const renderPOSItem = useCallback(
      ({ item }: { item: POSItem }) => (
        <POSItemCard item={item} onAdd={handleAddToCart} disabled={disabled} />
      ),
      [handleAddToCart, disabled],
    );

    // Get current items based on active tab
    const currentItems = activeTab === "services" ? posServices : posProducts;

    return (
      <View style={styles.container}>
        {/* Tab Selector */}
        <View style={styles.tabContainer}>
          <TabletButton
            size="medium"
            variant={activeTab === "services" ? "primary" : "outline"}
            onPress={() => handleTabSwitch("services")}
            style={[styles.tabButton, styles.tabButtonLeft]}
            fullWidth
            disabled={disabled}
          >
            サービス
          </TabletButton>
          <TabletButton
            size="medium"
            variant={activeTab === "products" ? "primary" : "outline"}
            onPress={() => handleTabSwitch("products")}
            style={[styles.tabButton, styles.tabButtonRight]}
            fullWidth
            disabled={disabled}
          >
            商品
          </TabletButton>
        </View>

        {/* Items Grid - Ultra-Optimized FlatList for 60fps */}
        <FlatList
          data={currentItems}
          renderItem={renderPOSItem}
          keyExtractor={(item) => item.id}
          numColumns={isLandscape ? 3 : 2}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.itemsGrid}
          columnWrapperStyle={isLandscape ? styles.row : undefined}
          // Performance optimizations for 60fps
          removeClippedSubviews={true}
          maxToRenderPerBatch={6} // Reduced for better frame timing
          initialNumToRender={12} // Optimal for tablet viewport
          windowSize={8} // Reduced window size for memory efficiency
          updateCellsBatchingPeriod={50} // 60fps timing
          disableVirtualization={false}
          // iPad-specific optimizations
          scrollEventThrottle={16} // 60fps scroll events
          keyboardShouldPersistTaps="handled"
          // Fixed item layout for virtualization
          getItemLayout={(_, index) => ({
            length: moderateScale(140),
            offset:
              moderateScale(140) * Math.floor(index / (isLandscape ? 3 : 2)),
            index,
          })}
          // Performance monitoring
          onScrollBeginDrag={() => {
            // Cancel any pending haptics to free resources
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          }}
        />
      </View>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SalonXTabletTheme.colors.background,
  },
  tabContainer: {
    flexDirection: "row",
    marginBottom: SalonXTabletTheme.spacing.md,
    backgroundColor: SalonXTabletTheme.colors.surface,
    borderRadius: moderateScale(8),
    padding: SalonXTabletTheme.spacing.xs,
  },
  tabButton: {
    marginVertical: 0,
    flex: 1,
  },
  tabButtonLeft: {
    marginRight: SalonXTabletTheme.spacing.xs,
    borderTopRightRadius: 0,
    borderBottomRightRadius: 0,
  },
  tabButtonRight: {
    marginLeft: SalonXTabletTheme.spacing.xs,
    borderTopLeftRadius: 0,
    borderBottomLeftRadius: 0,
  },
  itemsGrid: {
    paddingBottom: SalonXTabletTheme.spacing.lg,
  },
  row: {
    justifyContent: "space-between",
  },
  itemCard: {
    flex: 1,
    margin: SalonXTabletTheme.spacing.xs,
    minHeight: moderateScale(120),
    maxHeight: moderateScale(140),
    backgroundColor: SalonXTabletTheme.colors.surface,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  itemContent: {
    flex: 1,
    justifyContent: "space-between",
    padding: SalonXTabletTheme.spacing.sm,
  },
  itemInfo: {
    flex: 1,
    justifyContent: "flex-start",
  },
  itemName: {
    fontSize: moderateScale(16),
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: 4,
    lineHeight: moderateScale(20),
  },
  itemPrice: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.primary,
    fontWeight: "600",
    marginBottom: 2,
  },
  itemDuration: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    marginTop: 2,
  },
  addButton: {
    marginTop: SalonXTabletTheme.spacing.sm,
    minHeight: moderateScale(36), // Consistent button height
  },
  // BSM POS-002: Enhanced inventory display styles
  stockBadgeContainer: {
    position: "absolute",
    top: moderateScale(8),
    right: moderateScale(8),
    zIndex: 1,
  },
  stockBadge: {
    minWidth: moderateScale(60),
  },
  stockBadgeText: {
    fontSize: moderateScale(10),
    color: "white",
    fontWeight: "600",
  },
  outOfStockCard: {
    opacity: 0.6,
    borderColor: "#f44336",
    borderWidth: 1,
  },
  lowStockCard: {
    borderColor: "#ff9800",
    borderWidth: 1,
  },
  negativeStockCard: {
    borderColor: "#e91e63",
    borderWidth: 2,
  },
  disabledText: {
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    opacity: 0.6,
  },
});

export default POSLeftPanel;
