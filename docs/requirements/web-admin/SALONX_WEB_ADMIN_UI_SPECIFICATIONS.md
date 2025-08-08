# SalonX Web Admin UI Specifications
## Version 1.0 - January 2025

---

## Design System Overview

### Design Principles
1. **Clarity First**: Information hierarchy and clear data presentation
2. **Efficiency**: Minimize clicks for common tasks
3. **Consistency**: Unified experience with tablet POS
4. **Responsiveness**: Desktop-first but mobile-capable
5. **Accessibility**: WCAG 2.1 AA compliance
6. **Japanese-First**: Native Japanese UI patterns

### Visual Language
```scss
// Brand Identity
$brand-primary: #4F46E5;    // Indigo
$brand-secondary: #7C3AED;  // Purple
$brand-accent: #EC4899;     // Pink

// Semantic Colors
$success: #10B981;
$warning: #F59E0B;
$error: #EF4444;
$info: #3B82F6;

// Neutral Palette
$gray-50: #F9FAFB;
$gray-100: #F3F4F6;
$gray-200: #E5E7EB;
$gray-300: #D1D5DB;
$gray-400: #9CA3AF;
$gray-500: #6B7280;
$gray-600: #4B5563;
$gray-700: #374151;
$gray-800: #1F2937;
$gray-900: #111827;
```

---

## Component Library (Shadcn UI)

### Core Components

#### 1. Layout Components

```typescript
// Main Layout Structure
interface LayoutProps {
  sidebar: {
    collapsed: boolean;
    width: 240 | 80; // expanded | collapsed
    position: 'left' | 'right';
  };
  header: {
    height: 64;
    fixed: boolean;
    showBreadcrumbs: boolean;
  };
  content: {
    maxWidth: 1440;
    padding: 24;
    background: string;
  };
}
```

#### 2. Navigation Components

```tsx
// Sidebar Navigation
const navigation = [
  {
    title: 'ダッシュボード',
    icon: LayoutDashboard,
    href: '/dashboard',
    badge: null
  },
  {
    title: '分析・レポート',
    icon: ChartBar,
    href: '/analytics',
    children: [
      { title: '売上分析', href: '/analytics/sales' },
      { title: '顧客分析', href: '/analytics/customers' },
      { title: 'スタッフ実績', href: '/analytics/staff' }
    ]
  },
  {
    title: 'スタッフ管理',
    icon: Users,
    href: '/staff',
    badge: '3' // active staff
  },
  // ... more items
];

// Breadcrumb Component
<Breadcrumb>
  <BreadcrumbList>
    <BreadcrumbItem>
      <BreadcrumbLink href="/">ホーム</BreadcrumbLink>
    </BreadcrumbItem>
    <BreadcrumbSeparator />
    <BreadcrumbItem>
      <BreadcrumbLink href="/staff">スタッフ管理</BreadcrumbLink>
    </BreadcrumbItem>
    <BreadcrumbSeparator />
    <BreadcrumbItem>
      <BreadcrumbPage>田中 美咲</BreadcrumbPage>
    </BreadcrumbItem>
  </BreadcrumbList>
</Breadcrumb>
```

#### 3. Data Display Components

```tsx
// Metric Card Component
interface MetricCardProps {
  title: string;
  value: string | number;
  change?: {
    value: number;
    type: 'increase' | 'decrease';
  };
  icon?: LucideIcon;
  trend?: number[];
  format?: 'currency' | 'number' | 'percentage';
}

<Card>
  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
    <CardTitle className="text-sm font-medium">
      本日の売上
    </CardTitle>
    <DollarSign className="h-4 w-4 text-muted-foreground" />
  </CardHeader>
  <CardContent>
    <div className="text-2xl font-bold">¥256,800</div>
    <p className="text-xs text-muted-foreground">
      <span className="text-green-600">↑ 12.5%</span> 前日比
    </p>
    <div className="h-[80px]">
      <Sparkline data={trendData} />
    </div>
  </CardContent>
</Card>
```

#### 4. Form Components

```tsx
// Japanese Form Field
interface FormFieldProps {
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
}

<div className="space-y-2">
  <Label htmlFor="customer-name">
    お客様名 <span className="text-red-500">*</span>
  </Label>
  <Input
    id="customer-name"
    placeholder="例：田中 太郎"
    className={cn(
      "font-japanese",
      error && "border-red-500"
    )}
  />
  {hint && (
    <p className="text-sm text-muted-foreground">{hint}</p>
  )}
  {error && (
    <p className="text-sm text-red-500">{error}</p>
  )}
</div>
```

#### 5. Data Table Component

```tsx
// Advanced Data Table with Filtering
<DataTable
  columns={[
    {
      accessorKey: "name",
      header: "スタッフ名",
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <Avatar className="h-8 w-8">
            <AvatarImage src={row.original.avatar} />
            <AvatarFallback>{getInitials(row.original.name)}</AvatarFallback>
          </Avatar>
          <span>{row.original.name}</span>
        </div>
      )
    },
    {
      accessorKey: "revenue",
      header: "本月売上",
      cell: ({ row }) => formatCurrency(row.getValue("revenue"))
    },
    {
      accessorKey: "utilization",
      header: "稼働率",
      cell: ({ row }) => (
        <Progress value={row.getValue("utilization")} className="w-[60px]" />
      )
    }
  ]}
  data={staffData}
  pagination
  sorting
  filtering
  export
/>
```

---

## Page Layouts

### 1. Dashboard Layout

```tsx
// Dashboard Grid Layout
<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
  {/* Metric Cards */}
  <MetricCard title="本日の売上" value={revenue} />
  <MetricCard title="予約数" value={bookings} />
  <MetricCard title="新規顧客" value={newCustomers} />
  <MetricCard title="平均単価" value={averageSpend} />
</div>

<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7 mt-4">
  {/* Revenue Chart */}
  <Card className="col-span-4">
    <CardHeader>
      <CardTitle>売上推移</CardTitle>
    </CardHeader>
    <CardContent>
      <RevenueChart data={revenueData} />
    </CardContent>
  </Card>
  
  {/* Staff Performance */}
  <Card className="col-span-3">
    <CardHeader>
      <CardTitle>スタッフ実績</CardTitle>
    </CardHeader>
    <CardContent>
      <StaffPerformanceList staff={staffData} />
    </CardContent>
  </Card>
</div>
```

### 2. List View Layout

```tsx
// Staff List Page
<div className="space-y-4">
  {/* Page Header */}
  <div className="flex items-center justify-between">
    <div>
      <h1 className="text-3xl font-bold tracking-tight">スタッフ管理</h1>
      <p className="text-muted-foreground">
        スタッフの情報とスケジュールを管理
      </p>
    </div>
    <Button>
      <Plus className="mr-2 h-4 w-4" />
      新規スタッフ追加
    </Button>
  </div>
  
  {/* Filters */}
  <div className="flex items-center space-x-2">
    <Input
      placeholder="スタッフを検索..."
      className="max-w-sm"
    />
    <Select>
      <SelectTrigger className="w-[180px]">
        <SelectValue placeholder="役職" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">全て</SelectItem>
        <SelectItem value="stylist">スタイリスト</SelectItem>
        <SelectItem value="assistant">アシスタント</SelectItem>
      </SelectContent>
    </Select>
  </div>
  
  {/* Data Table */}
  <DataTable columns={columns} data={data} />
</div>
```

### 3. Detail View Layout

```tsx
// Customer Detail Page
<div className="space-y-6">
  {/* Profile Header */}
  <Card>
    <CardContent className="p-6">
      <div className="flex items-start justify-between">
        <div className="flex items-center space-x-4">
          <Avatar className="h-20 w-20">
            <AvatarImage src={customer.avatar} />
            <AvatarFallback>{getInitials(customer.name)}</AvatarFallback>
          </Avatar>
          <div>
            <h2 className="text-2xl font-bold">{customer.name}</h2>
            <p className="text-muted-foreground">{customer.nameKana}</p>
            <div className="flex items-center space-x-4 mt-2">
              <Badge>{customer.category}</Badge>
              <span className="text-sm">最終来店: {lastVisit}</span>
            </div>
          </div>
        </div>
        <Button variant="outline">編集</Button>
      </div>
    </CardContent>
  </Card>
  
  {/* Tabs */}
  <Tabs defaultValue="overview">
    <TabsList className="grid w-full grid-cols-5">
      <TabsTrigger value="overview">概要</TabsTrigger>
      <TabsTrigger value="history">来店履歴</TabsTrigger>
      <TabsTrigger value="photos">写真</TabsTrigger>
      <TabsTrigger value="notes">メモ</TabsTrigger>
      <TabsTrigger value="preferences">好み</TabsTrigger>
    </TabsList>
    
    <TabsContent value="overview">
      {/* Overview content */}
    </TabsContent>
    {/* Other tab contents */}
  </Tabs>
</div>
```

### 4. Form Layout

```tsx
// Service Edit Form
<form className="space-y-8">
  <Card>
    <CardHeader>
      <CardTitle>基本情報</CardTitle>
      <CardDescription>
        サービスの基本的な情報を入力してください
      </CardDescription>
    </CardHeader>
    <CardContent className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="service-name">サービス名 *</Label>
          <Input id="service-name" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="service-category">カテゴリー *</Label>
          <Select>
            <SelectTrigger id="service-category">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="cut">カット</SelectItem>
              <SelectItem value="color">カラー</SelectItem>
              <SelectItem value="perm">パーマ</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </CardContent>
  </Card>
  
  <Card>
    <CardHeader>
      <CardTitle>料金設定</CardTitle>
    </CardHeader>
    <CardContent className="space-y-4">
      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="price">料金（税込）*</Label>
          <Input
            id="price"
            type="number"
            placeholder="¥"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="duration">所要時間（分）*</Label>
          <Input
            id="duration"
            type="number"
            placeholder="60"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="cleanup">準備時間（分）</Label>
          <Input
            id="cleanup"
            type="number"
            placeholder="10"
          />
        </div>
      </div>
    </CardContent>
  </Card>
  
  <div className="flex justify-end space-x-2">
    <Button variant="outline">キャンセル</Button>
    <Button type="submit">保存</Button>
  </div>
</form>
```

---

## Data Visualization

### 1. Chart Components

```tsx
// Revenue Trend Chart
<ResponsiveContainer width="100%" height={350}>
  <LineChart data={data}>
    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
    <XAxis
      dataKey="date"
      tickFormatter={(date) => format(date, 'M/d')}
      className="text-xs"
    />
    <YAxis
      tickFormatter={(value) => `¥${value.toLocaleString()}`}
      className="text-xs"
    />
    <Tooltip
      formatter={(value) => [`¥${value.toLocaleString()}`, '売上']}
      labelFormatter={(date) => format(date, 'yyyy年M月d日')}
    />
    <Line
      type="monotone"
      dataKey="revenue"
      stroke="#4F46E5"
      strokeWidth={2}
      dot={false}
    />
    <Area
      type="monotone"
      dataKey="revenue"
      stroke="#4F46E5"
      fill="#4F46E5"
      fillOpacity={0.1}
    />
  </LineChart>
</ResponsiveContainer>
```

### 2. Service Distribution Pie Chart

```tsx
<ResponsiveContainer width="100%" height={300}>
  <PieChart>
    <Pie
      data={serviceData}
      cx="50%"
      cy="50%"
      labelLine={false}
      label={renderCustomLabel}
      outerRadius={80}
      fill="#8884d8"
      dataKey="value"
    >
      {serviceData.map((entry, index) => (
        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
      ))}
    </Pie>
    <Tooltip formatter={(value) => `¥${value.toLocaleString()}`} />
    <Legend />
  </PieChart>
</ResponsiveContainer>
```

### 3. Staff Performance Bar Chart

```tsx
<ResponsiveContainer width="100%" height={300}>
  <BarChart data={staffPerformance}>
    <CartesianGrid strokeDasharray="3 3" />
    <XAxis dataKey="name" />
    <YAxis />
    <Tooltip />
    <Bar dataKey="revenue" fill="#4F46E5" />
    <Bar dataKey="target" fill="#E5E7EB" />
  </BarChart>
</ResponsiveContainer>
```

---

## Responsive Design

### Breakpoints

```scss
// Tailwind Breakpoints
$breakpoints: (
  'sm': 640px,   // Mobile landscape
  'md': 768px,   // Tablet portrait
  'lg': 1024px,  // Tablet landscape / Small desktop
  'xl': 1280px,  // Desktop
  '2xl': 1536px  // Large desktop
);
```

### Mobile Adaptation

```tsx
// Responsive Grid
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
  {/* Cards stack on mobile, 2 columns on tablet, 4 on desktop */}
</div>

// Responsive Navigation
<Sheet> {/* Mobile sidebar as sheet */}
  <SheetTrigger asChild>
    <Button variant="ghost" size="icon" className="md:hidden">
      <Menu className="h-6 w-6" />
    </Button>
  </SheetTrigger>
  <SheetContent side="left">
    <MobileNavigation />
  </SheetContent>
</Sheet>

// Responsive Table
<div className="overflow-x-auto">
  <Table className="min-w-[600px]">
    {/* Table scrolls horizontally on small screens */}
  </Table>
</div>
```

---

## Interaction Patterns

### 1. Loading States

```tsx
// Skeleton Loading
<div className="space-y-4">
  <Skeleton className="h-32 w-full" />
  <div className="grid grid-cols-2 gap-4">
    <Skeleton className="h-20" />
    <Skeleton className="h-20" />
  </div>
</div>

// Spinner Loading
<div className="flex items-center justify-center h-64">
  <Loader2 className="h-8 w-8 animate-spin" />
  <span className="ml-2">読み込み中...</span>
</div>
```

### 2. Error States

```tsx
// Error Alert
<Alert variant="destructive">
  <AlertCircle className="h-4 w-4" />
  <AlertTitle>エラー</AlertTitle>
  <AlertDescription>
    データの読み込みに失敗しました。もう一度お試しください。
  </AlertDescription>
</Alert>

// Empty State
<div className="flex flex-col items-center justify-center h-64 text-center">
  <Package className="h-12 w-12 text-muted-foreground mb-4" />
  <h3 className="text-lg font-semibold">データがありません</h3>
  <p className="text-muted-foreground mt-2">
    まだ登録されているデータがありません
  </p>
  <Button className="mt-4">
    <Plus className="mr-2 h-4 w-4" />
    新規追加
  </Button>
</div>
```

### 3. Confirmation Dialogs

```tsx
// Delete Confirmation
<AlertDialog>
  <AlertDialogTrigger asChild>
    <Button variant="destructive">削除</Button>
  </AlertDialogTrigger>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogTitle>本当に削除しますか？</AlertDialogTitle>
      <AlertDialogDescription>
        この操作は取り消すことができません。
        すべての関連データも削除されます。
      </AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel>キャンセル</AlertDialogCancel>
      <AlertDialogAction className="bg-destructive">
        削除する
      </AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>
```

### 4. Toast Notifications

```tsx
// Success Toast
toast({
  title: "保存完了",
  description: "変更が正常に保存されました",
  variant: "success",
});

// Error Toast
toast({
  title: "エラー",
  description: "保存に失敗しました。もう一度お試しください。",
  variant: "destructive",
});

// Info Toast with Action
toast({
  title: "在庫アラート",
  description: "カラー剤の在庫が少なくなっています",
  action: (
    <ToastAction altText="在庫を確認">
      確認
    </ToastAction>
  ),
});
```

---

## Typography System

### Font Configuration

```css
/* Japanese Font Stack */
.font-japanese {
  font-family: 
    "Noto Sans JP",
    "Hiragino Sans",
    "Hiragino Kaku Gothic ProN",
    "メイリオ",
    "Meiryo",
    sans-serif;
}

/* Monospace for Numbers */
.font-mono {
  font-family:
    "SF Mono",
    "Monaco",
    "Inconsolata",
    "Fira Code",
    monospace;
}
```

### Text Styles

```tsx
// Heading Styles
<h1 className="text-4xl font-bold tracking-tight">見出し1</h1>
<h2 className="text-3xl font-semibold tracking-tight">見出し2</h2>
<h3 className="text-2xl font-semibold">見出し3</h3>
<h4 className="text-xl font-medium">見出し4</h4>

// Body Text
<p className="text-base leading-7">本文テキスト</p>
<p className="text-sm text-muted-foreground">補助テキスト</p>
<p className="text-xs text-muted-foreground">キャプション</p>

// Emphasis
<strong className="font-semibold">重要</strong>
<em className="italic">強調</em>
<mark className="bg-yellow-200">ハイライト</mark>
```

---

## Icons & Imagery

### Icon Library (Lucide React)

```tsx
// Common Icons
import {
  LayoutDashboard,  // ダッシュボード
  Users,           // スタッフ
  Calendar,        // カレンダー
  ShoppingCart,    // POS
  Package,         // 在庫
  BarChart3,       // 分析
  Settings,        // 設定
  Bell,           // 通知
  Search,         // 検索
  Plus,           // 追加
  Edit,           // 編集
  Trash2,         // 削除
  Download,       // ダウンロード
  Upload,         // アップロード
  ChevronLeft,    // 戻る
  ChevronRight,   // 進む
} from 'lucide-react';
```

### Image Handling

```tsx
// Customer Photo Gallery
<div className="grid grid-cols-2 md:grid-cols-3 gap-4">
  {photos.map((photo) => (
    <div key={photo.id} className="relative aspect-square">
      <Image
        src={photo.url}
        alt={photo.caption}
        fill
        className="object-cover rounded-lg"
      />
      <div className="absolute bottom-0 left-0 right-0 p-2 bg-black/50 text-white text-xs rounded-b-lg">
        {format(photo.date, 'yyyy年M月d日')}
      </div>
    </div>
  ))}
</div>
```

---

## Accessibility

### ARIA Labels

```tsx
// Accessible Form
<div role="form" aria-label="スタッフ情報編集">
  <label htmlFor="staff-name" className="sr-only">
    スタッフ名
  </label>
  <Input
    id="staff-name"
    aria-label="スタッフ名"
    aria-required="true"
    aria-invalid={!!errors.name}
    aria-describedby="name-error"
  />
  {errors.name && (
    <p id="name-error" role="alert" className="text-sm text-red-500">
      {errors.name}
    </p>
  )}
</div>
```

### Keyboard Navigation

```tsx
// Keyboard Shortcuts
useEffect(() => {
  const handleKeyPress = (e: KeyboardEvent) => {
    // Cmd/Ctrl + S to save
    if ((e.metaKey || e.ctrlKey) && e.key === 's') {
      e.preventDefault();
      handleSave();
    }
    // Escape to close modal
    if (e.key === 'Escape') {
      handleClose();
    }
  };
  
  window.addEventListener('keydown', handleKeyPress);
  return () => window.removeEventListener('keydown', handleKeyPress);
}, []);
```

### Focus Management

```tsx
// Focus Trap in Modal
<Dialog>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>新規スタッフ追加</DialogTitle>
    </DialogHeader>
    <div className="space-y-4">
      <Input autoFocus placeholder="名前" />
      {/* Other form fields */}
    </div>
  </DialogContent>
</Dialog>
```

---

## Animation & Transitions

### Micro-animations

```css
/* Smooth Transitions */
.transition-all {
  transition-property: all;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 150ms;
}

/* Hover Effects */
.hover-lift {
  transition: transform 0.2s ease;
}
.hover-lift:hover {
  transform: translateY(-2px);
}

/* Loading Animation */
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
.animate-pulse {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
```

### Page Transitions

```tsx
// Framer Motion Page Transitions
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  exit={{ opacity: 0, y: -20 }}
  transition={{ duration: 0.3 }}
>
  {/* Page content */}
</motion.div>
```

---

## Language Toggle

### Japanese/English Switch

```tsx
// Language Toggle Component
<DropdownMenu>
  <DropdownMenuTrigger asChild>
    <Button variant="ghost" size="icon">
      <Globe className="h-5 w-5" />
    </Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent align="end">
    <DropdownMenuRadioGroup value={language} onValueChange={setLanguage}>
      <DropdownMenuRadioItem value="ja">
        🇯🇵 日本語
      </DropdownMenuRadioItem>
      <DropdownMenuRadioItem value="en">
        🇺🇸 English
      </DropdownMenuRadioItem>
    </DropdownMenuRadioGroup>
  </DropdownMenuContent>
</DropdownMenu>
```

### Internationalization

```tsx
// Translation Hook
const translations = {
  ja: {
    dashboard: 'ダッシュボード',
    revenue: '売上',
    appointments: '予約',
    customers: '顧客',
    staff: 'スタッフ',
    save: '保存',
    cancel: 'キャンセル',
    delete: '削除',
    edit: '編集',
  },
  en: {
    dashboard: 'Dashboard',
    revenue: 'Revenue',
    appointments: 'Appointments',
    customers: 'Customers',
    staff: 'Staff',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
  }
};

function useTranslation() {
  const { language } = useLanguage();
  return translations[language];
}
```

---

## Print Styles

### Report Printing

```css
@media print {
  /* Hide navigation and controls */
  .no-print {
    display: none !important;
  }
  
  /* Adjust layout for paper */
  .print-container {
    width: 100%;
    margin: 0;
    padding: 20mm;
  }
  
  /* Force black text on white */
  * {
    color: #000 !important;
    background: #fff !important;
  }
  
  /* Page breaks */
  .page-break {
    page-break-after: always;
  }
  
  /* Headers on each page */
  thead {
    display: table-header-group;
  }
}
```

---

## Performance Optimization

### Code Splitting

```tsx
// Lazy Loading Pages
const Analytics = lazy(() => import('./pages/Analytics'));
const Reports = lazy(() => import('./pages/Reports'));
const Settings = lazy(() => import('./pages/Settings'));

// Suspense Wrapper
<Suspense fallback={<PageLoader />}>
  <Routes>
    <Route path="/analytics" element={<Analytics />} />
    <Route path="/reports" element={<Reports />} />
    <Route path="/settings" element={<Settings />} />
  </Routes>
</Suspense>
```

### Image Optimization

```tsx
// Next.js Image Component
<Image
  src={imageUrl}
  alt="Description"
  width={800}
  height={600}
  placeholder="blur"
  blurDataURL={blurDataUrl}
  loading="lazy"
  quality={85}
/>
```

### Virtual Scrolling

```tsx
// Virtual List for Large Data Sets
<VirtualList
  height={600}
  itemCount={items.length}
  itemSize={80}
  width="100%"
>
  {({ index, style }) => (
    <div style={style}>
      <CustomerRow customer={items[index]} />
    </div>
  )}
</VirtualList>
```