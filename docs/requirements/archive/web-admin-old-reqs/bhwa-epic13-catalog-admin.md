# PRD: EPIC 13 - Product & Service Catalog Administration (Web Admin)

**Product:** BeautyHub (ビューティーハブ) - Web Admin Portal
**Document Version:** 1.0
**Date:** June 19, 2025
**Status:** Draft for Review
**Author:** Chief Technology Officer (CTO)

---

## 0. Notes for Implementation
* **Technology Stack:** Built using **React/Next.js with TypeScript**. Use Shadcn UI as the primary component library with Tailwind CSS.
* **Styling & Design System:** All UI components must adhere to the BeautyHub design system with adaptations for desktop-first Web Admin.
* **Language for Development:** All UI text, labels, and messages will be developed in **Japanese first** (日本語優先).
* **Modality:** This epic is exclusively for the **Web Admin Portal (Desktop)** accessed by salon owners/admins only.
* **Access Control:** Features require admin authentication with catalog management permissions.

## 1. Epic Overview

This epic provides comprehensive product and service catalog administration through the Web Admin portal, significantly extending the iPad's read-only capabilities. It enables salon owners to manage product variants with unique SKUs, create service bundles with prerequisites and discounts, track purchase costs using weighted average method, generate and manage purchase orders with vendor relationships, conduct inventory audits with variance reporting, bulk import/export catalog data, and generate professional price lists. The system maintains historical cost data for accurate P&L calculations while preparing for future multi-location inventory transfers.

---

## 2. Features within this Epic

### Feature 13.1: Advanced Product Management with Variants
* **Feature Description & User Goal:** Manage products with multiple variants, each having unique SKUs and attributes.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Variant Types (Default):
1. **サイズ** (Size) - Weight/volume options
2. **カラー** (Color) - Color variations
3. **香り** (Scent) - Fragrance options
4. **髪質** (Hair Type) - Dry/Oily/Damaged
5. **配合** (Formula) - Regular/Organic/Sensitive
6. **カスタム** (Custom) - User-defined

#### Component Specification (`Screen: Product Details` - Web Admin):

| Element Type | Content/Label (Japanese First) | Key Attributes/Behavior |
|:-------------|:------------------------------|:------------------------|
| **Basic Information** | | |
| Product Name | 商品名 | Master product name |
| Brand | ブランド | Auto-complete |
| Category | カテゴリー | Hierarchical selector |
| Description | 商品説明 | Rich text editor |
| **Variant Section** | バリエーション | Expandable |
| Variant Type | バリエーションタイプ | Multi-select |
| **Variant Grid** | | |
| Headers | バリエーション \| SKU \| 価格 \| 在庫 \| 原価 | |
| Add Variant | + バリエーションを追加 | Opens row editor |
| **Variant Row Editor** | | |
| - Size | サイズ: [Input] ml/g | Custom units |
| - Color | カラー: [Color picker] | With name |
| - Scent | 香り: [Dropdown] | Predefined + custom |
| - SKU | SKU: [Auto-generated] | Editable |
| - Price | 販売価格 | Per variant |
| - Cost | 仕入原価 | For margin calc |
| - Stock | 初期在庫 | Current quantity |
| **Custom Variant Type** | | |
| Type Name | タイプ名 | User-defined |
| Options | オプション値 | Comma separated |
| **Bulk Actions** | | |
| Update Prices | 価格一括更新 | Modal with options |
| Copy Product | 商品を複製 | With variants |

#### SKU Generation Logic:
```typescript
// Auto-generate SKU based on pattern
function generateSKU(product: Product, variant: Variant): string {
  const brand = product.brand.substring(0, 4).toUpperCase();
  const category = product.category.substring(0, 4).toUpperCase();
  const variantCode = variant.type.substring(0, 2) + variant.value.substring(0, 2);
  const uniqueId = generateUniqueId(4);
  
  return `${brand}-${category}-${variantCode}-${uniqueId}`;
  // Example: LORE-SHMP-SI25-A1B2
}
```

#### Hierarchical Category Management:

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Category Tree** | カテゴリー管理 | Visual tree view |
| Root Categories | ヘアケア / スキンケア / etc | Expandable |
| - Subcategories | シャンプー / トリートメント | Nestable |
| -- Sub-subcategories | 保湿 / ダメージケア | 3 levels max |
| **Category Editor** | | |
| Name | カテゴリー名 | Required |
| Parent | 親カテゴリー | Dropdown |
| Image | カテゴリー画像 | Optional upload |
| Description | 説明文 | SEO friendly |
| Custom Fields | カスタム属性 | Key-value pairs |

---

### Feature 13.2: Service Bundles & Prerequisites
* **Feature Description & User Goal:** Create service packages with discounts and manage service dependencies.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Bundle Features:
- Unlimited services per bundle
- Fixed or percentage discounts
- Clear display of included services
- Prerequisite enforcement

#### Component Specification (`Screen: Service Bundle Editor` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Bundle Information** | | |
| Bundle Name | バンドル名 | e.g., "新規限定セット" |
| Description | 説明 | Customer-facing |
| Valid Period | 有効期間 | Optional date range |
| **Included Services** | 含まれるサービス | |
| Service Selector | サービスを追加 | Multi-select |
| Service List | Draggable order | Shows duration sum |
| - Service Name | Individual prices shown | |
| - Remove | ✕ button | Per service |
| **Pricing Options** | | |
| Original Total | 通常価格: ¥25,000 | Auto-calculated |
| Discount Type | 割引タイプ | Fixed/Percentage |
| Discount Amount | 割引額 | ¥ or % |
| Bundle Price | セット価格: ¥20,000 | Final price |
| Savings Display | お得: ¥5,000 (20%OFF) | Auto-calculated |
| **Display Settings** | | |
| Show Contents | 内容を表示 | Always ON |
| Highlight Savings | 割引を強調 | Toggle |

#### Service Prerequisites:

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Prerequisites** | 前提条件 | In service editor |
| Require Service | 必須サービス | Service selector |
| Condition Type | 条件タイプ | |
| - Must Complete | 完了必須 | Before booking |
| - Recommend | 推奨 | Soft warning |
| Customer Message | 顧客向けメッセージ | Shows in booking |
| Example | "カラーの前にパッチテストが必要です" | |

---

### Feature 13.3: Purchase Order Management
* **Feature Description & User Goal:** Create and track purchase orders with vendor management.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### PO Workflow:
1. Create PO → Draft status
2. Send to vendor → Sent status  
3. Receive goods → Partial/Received
4. Update inventory → Completed

#### Component Specification (`Screen: Purchase Orders` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **PO List** | 発注書一覧 | Filterable table |
| Columns | PO番号 \| 仕入先 \| 日付 \| 合計 \| 状態 | |
| Status Filters | 下書き / 送信済 / 一部受領 / 完了 | Quick filters |
| **Create PO** | + 新規発注書 | Opens editor |
| **PO Editor** | | |
| PO Number | 発注番号 | Auto-generated |
| Vendor Select | 仕入先 | + Add new option |
| Order Date | 発注日 | Today default |
| Expected Date | 納期予定日 | Required |
| **Product Lines** | | |
| Product Search | 商品を追加 | Auto-complete |
| Line Items | SKU \| 商品名 \| 数量 \| 単価 \| 小計 | |
| - Quantity | 発注数量 | Number input |
| - Unit Cost | 仕入単価 | Current/override |
| **Totals** | | |
| Subtotal | 小計 | Auto-calculated |
| Tax | 消費税 (10%) | |
| Total | 合計金額 | Bold display |
| **Actions** | | |
| Save Draft | 下書き保存 | |
| Send to Vendor | 仕入先に送信 | Email/Print |

#### Vendor Management:

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Vendor List** | 仕入先管理 | Separate screen |
| **Vendor Details** | | |
| Company Name | 会社名 | Required |
| Contact Person | 担当者名 | |
| Phone | 電話番号 | |
| Email | メールアドレス | For PO sending |
| Address | 住所 | Full address |
| Payment Terms | 支払条件 | Net 30, etc. |
| Notes | 備考 | Internal notes |

#### Receiving Process:

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Receive Goods** | 商品受領 | From PO list |
| PO Summary | Shows ordered items | Read-only |
| **Receiving Grid** | | |
| Item | 商品名 | From PO |
| Ordered | 発注数 | Display only |
| Received | 受領数 | Input field |
| Variance | 差異 | Auto-calculated |
| **Partial Receipt** | 一部受領 | If not all received |
| Notes | 受領メモ | For variances |
| Update Inventory | 在庫を更新 | Adds to stock |

---

### Feature 13.4: Inventory Audit & Cost Tracking
* **Feature Description & User Goal:** Conduct inventory audits and track purchase costs for P&L.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Audit Features:
- Variance reporting
- Approval workflow for discrepancies
- Historical cost tracking
- Weighted average cost calculation

#### Component Specification (`Screen: Inventory Audit` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Start Audit** | 棚卸を開始 | Creates snapshot |
| Audit Date | 棚卸日 | Today default |
| **Count Entry** | | |
| Product List | All products shown | By category |
| System Count | システム在庫 | Current quantity |
| Physical Count | 実地棚卸数 | Input field |
| Variance | 差異 | Auto-calculated |
| Variance % | 差異率 | Percentage |
| **Variance Report** | 差異レポート | After counting |
| Total Items | 総アイテム数: 245 | |
| No Variance | 一致: 230 (94%) | Green |
| With Variance | 差異あり: 15 (6%) | Red |
| **Approval Required** | 承認が必要 | For variances |
| Variance Details | Product list with differences | |
| Reason | 理由を選択 | Damage/Loss/Error |
| Notes | 説明 | Required field |
| Approve | 差異を承認 | Updates inventory |

#### Cost Tracking (Weighted Average):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Cost History** | 原価履歴 | Per product |
| Purchase Date | 仕入日 | From PO |
| Quantity | 数量 | Units purchased |
| Unit Cost | 単価 | At purchase |
| Total Cost | 合計原価 | Qty × Unit |
| **Current Cost** | 現在原価 | Weighted average |
| Calculation | (Σ(数量×単価)) ÷ 総数量 | Auto-calculated |
| Last Updated | 最終更新 | Timestamp |

```typescript
// Weighted Average Cost Calculation
interface CostCalculation {
  calculateWeightedAverage(purchases: Purchase[]): number {
    let totalCost = 0;
    let totalQuantity = 0;
    
    purchases.forEach(purchase => {
      totalCost += purchase.quantity * purchase.unitCost;
      totalQuantity += purchase.quantity;
    });
    
    return totalCost / totalQuantity;
  }
}
```

---

### Feature 13.5: Bulk Import/Export & Price Lists
* **Feature Description & User Goal:** Import catalog data and generate professional price lists.
* **Modality:** Web Admin Portal
* **Priority:** MVP Must-Have

#### Import Features:
- Products with variants
- Services with durations
- Validation and error reporting

#### Component Specification (`Modal: Bulk Import` - Web Admin):

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Import Type** | インポートタイプ | Radio selection |
| - Products | 商品 | With variants |
| - Services | サービス | With staff |
| **File Upload** | | |
| Choose File | CSVファイルを選択 | .csv only |
| Template | テンプレートをダウンロード | Sample format |
| **Mapping** | | |
| Auto-detect | 自動マッピング | Column matching |
| Manual Map | 手動調整 | If needed |
| **Validation** | | |
| Preview | プレビュー (最初の10行) | |
| Errors | エラー: 5行 | Red highlight |
| Warnings | 警告: 12行 | Yellow highlight |
| **Import Options** | | |
| Update Existing | 既存を更新 | By SKU match |
| Skip Duplicates | 重複をスキップ | Default |
| **Results** | | |
| Success | 成功: 95件 | |
| Failed | 失敗: 5件 | Download errors |

#### Price List Generation:

| Element Type | Content/Label | Key Attributes/Behavior |
|:-------------|:--------------|:------------------------|
| **Price List Builder** | 料金表作成 | |
| Template | テンプレート選択 | Professional layouts |
| **Content Selection** | | |
| Services | サービスを含める | Category filter |
| Products | 商品を含める | Category filter |
| **Customization** | | |
| Header | ヘッダー情報 | Logo, salon info |
| Footer | フッター | Terms, validity |
| Styling | スタイル設定 | Colors, fonts |
| **Export Options** | | |
| Format | フォーマット | PDF/Excel/Print |
| Language | 言語 | Japanese only |
| Generate | 料金表を生成 | Preview first |

---

### Feature 13.6: Multi-Location Preparation
* **Feature Description & User Goal:** Database structure ready for future multi-location inventory.
* **Modality:** Web Admin Portal (Hidden)
* **Priority:** MVP Foundation

#### Schema Preparation:
```typescript
interface InventoryLocation {
  productId: string;
  locationId: string;
  quantity: number;
  lowStockThreshold: number;
  reorderPoint: number;
}

interface StockTransfer {
  id: string;
  fromLocationId: string;
  toLocationId: string;
  items: TransferItem[];
  status: 'pending' | 'in_transit' | 'received';
  createdAt: Date;
}
```

---

## 3. Out of Scope for this Epic (MVP)
* Automated reordering based on stock levels
* Barcode scanning/printing
* Complex pricing rules (time-based, customer-specific)
* Loyalty program integration
* Product recommendations engine
* Inventory forecasting
* Expiration date tracking
* Consignment inventory
* Manufacturing/mixing tracking
* Drop-shipping integration

## 4. Technical Considerations & Dependencies

### Database Schema Extensions:
```sql
-- Product variants
CREATE TABLE product_variants (
  id UUID PRIMARY KEY,
  product_id UUID,
  sku VARCHAR(50) UNIQUE,
  variant_attributes JSONB, -- {size: "250ml", color: "Brown"}
  price DECIMAL(10,2),
  cost DECIMAL(10,2),
  created_at TIMESTAMP
);

-- Purchase orders
CREATE TABLE purchase_orders (
  id UUID PRIMARY KEY,
  po_number VARCHAR(50) UNIQUE,
  vendor_id UUID,
  status VARCHAR(20),
  order_date DATE,
  expected_date DATE,
  total_amount DECIMAL(10,2),
  created_by UUID
);

-- PO line items
CREATE TABLE po_line_items (
  id UUID PRIMARY KEY,
  po_id UUID,
  product_variant_id UUID,
  quantity INTEGER,
  unit_cost DECIMAL(10,2),
  received_quantity INTEGER DEFAULT 0
);

-- Cost history
CREATE TABLE product_cost_history (
  id UUID PRIMARY KEY,
  product_variant_id UUID,
  purchase_date DATE,
  quantity INTEGER,
  unit_cost DECIMAL(10,2),
  po_id UUID
);

-- Service bundles
CREATE TABLE service_bundles (
  id UUID PRIMARY KEY,
  name VARCHAR(255),
  services UUID[],
  discount_type VARCHAR(20),
  discount_value DECIMAL(10,2),
  active BOOLEAN
);
```

### Performance Requirements:
* Variant SKU generation: <100ms
* Bulk import: 500 items/minute
* Price list generation: <5 seconds
* Cost calculation: <1 second per product
* Audit submission: <3 seconds

### Integration Points:
* POS system for real-time stock updates
* Accounting export formats (CSV/QuickBooks)
* Email system for PO sending
* PDF generation for price lists