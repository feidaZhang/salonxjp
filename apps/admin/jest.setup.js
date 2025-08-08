import '@testing-library/jest-dom'

// Comprehensive react-dom mocking for Radix UI components
jest.mock('react-dom', () => {
  const actualReactDOM = jest.requireActual('react-dom')
  return {
    ...actualReactDOM,
    createPortal: jest.fn((element) => element),
    findDOMNode: jest.fn(),
    flushSync: jest.fn(fn => fn()),
    unstable_batchedUpdates: jest.fn(fn => fn()),
  }
})

// Mock react-dom/client for React 18 compatibility - simplified approach
jest.mock('react-dom/client', () => ({
  createRoot: jest.fn(() => ({
    render: jest.fn(),
    unmount: jest.fn(),
  })),
  hydrateRoot: jest.fn(),
}))

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useRouter() {
    return {
      push: jest.fn(),
      replace: jest.fn(),
      prefetch: jest.fn(),
      back: jest.fn(),
      forward: jest.fn(),
      refresh: jest.fn(),
    }
  },
  useSearchParams() {
    return new URLSearchParams()
  },
  usePathname() {
    return ''
  },
}))

// Set test environment variables
process.env.NODE_ENV = 'test'
process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test.supabase.co'
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-anon-key'
process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-service-key'

// Mock Supabase client with comprehensive methods
const mockSupabaseClient = {
  auth: {
    getSession: jest.fn().mockResolvedValue({ 
      data: { 
        session: { 
          user: { id: 'test-user', email: 'test@salon.jp' },
          access_token: 'test-token' 
        } 
      }, 
      error: null 
    }),
    getUser: jest.fn().mockResolvedValue({ 
      data: { 
        user: { id: 'test-user', email: 'test@salon.jp' } 
      }, 
      error: null 
    }),
    signOut: jest.fn().mockResolvedValue({ error: null }),
    signInWithPassword: jest.fn().mockResolvedValue({ 
      data: { user: { id: 'test-user' } }, 
      error: null 
    }),
    onAuthStateChange: jest.fn(() => ({ data: { subscription: { unsubscribe: jest.fn() } } })),
  },
  from: jest.fn(() => ({
    select: jest.fn().mockReturnThis(),
    insert: jest.fn().mockReturnThis(),
    update: jest.fn().mockReturnThis(),
    delete: jest.fn().mockReturnThis(),
    eq: jest.fn().mockReturnThis(),
    neq: jest.fn().mockReturnThis(),
    gt: jest.fn().mockReturnThis(),
    gte: jest.fn().mockReturnThis(),
    lt: jest.fn().mockReturnThis(),
    lte: jest.fn().mockReturnThis(),
    like: jest.fn().mockReturnThis(),
    ilike: jest.fn().mockReturnThis(),
    in: jest.fn().mockReturnThis(),
    is: jest.fn().mockReturnThis(),
    order: jest.fn().mockReturnThis(),
    limit: jest.fn().mockReturnThis(),
    range: jest.fn().mockReturnThis(),
    single: jest.fn().mockResolvedValue({ data: null, error: null }),
    maybeSingle: jest.fn().mockResolvedValue({ data: null, error: null }),
  })),
  channel: jest.fn(() => ({
    on: jest.fn().mockReturnThis(),
    subscribe: jest.fn(),
    unsubscribe: jest.fn(),
  })),
  storage: {
    from: jest.fn(() => ({
      upload: jest.fn().mockResolvedValue({ data: null, error: null }),
      download: jest.fn().mockResolvedValue({ data: null, error: null }),
      remove: jest.fn().mockResolvedValue({ data: null, error: null }),
      list: jest.fn().mockResolvedValue({ data: [], error: null }),
      getPublicUrl: jest.fn().mockReturnValue({ data: { publicUrl: 'https://test.com/image.jpg' } }),
    })),
  },
}

jest.mock('@/lib/supabase/client', () => ({
  createClient: jest.fn(() => mockSupabaseClient),
}))

jest.mock('@/lib/supabase/server', () => ({
  createClient: jest.fn(() => mockSupabaseClient),
}))

// Mock custom SalonX packages
jest.mock('@salonx/japanese-compliance', () => ({
  formatCurrency: jest.fn((amount) => `¥${amount.toLocaleString()}`),
  formatJapaneseDateVariants: jest.fn(() => ({
    standard: '2025年01月01日',
    dayOfWeek: '2025年01月01日(水)'
  })),
  validateJapaneseText: jest.fn(() => ({ isValid: true, errors: [] })),
  formatCustomerName: jest.fn((family, given) => `${family} ${given} 様`),
}))

jest.mock('@salonx/shared-types', () => ({
  BusinessHoursType: {},
  StaffRole: {},
  AppointmentStatus: {},
}))

jest.mock('@salonx/ui-theme', () => ({
  tokens: {
    borderRadius: { lg: '8px' },
    colors: { primary: '#000' },
    spacing: { md: '16px' },
  },
}))

// Mock React Query
jest.mock('@tanstack/react-query', () => {
  const actual = jest.requireActual('@tanstack/react-query')
  return {
    ...actual,
    useQuery: jest.fn(() => ({
      data: undefined,
      isLoading: false,
      error: null,
      refetch: jest.fn(),
    })),
    useMutation: jest.fn(() => ({
      mutate: jest.fn(),
      isLoading: false,
      error: null,
    })),
    useQueryClient: jest.fn(() => ({
      invalidateQueries: jest.fn(),
      setQueryData: jest.fn(),
      getQueryData: jest.fn(),
    })),
    QueryClient: jest.fn().mockImplementation(() => ({
      invalidateQueries: jest.fn(),
      setQueryData: jest.fn(),
      getQueryData: jest.fn(),
    })),
    QueryClientProvider: ({ children }) => children,
  }
})

// Mock Recharts components to avoid canvas issues
jest.mock('recharts', () => ({
  BarChart: ({ children }) => {
    const React = require('react')
    return React.createElement('div', { 'data-testid': 'bar-chart' }, children)
  },
  Bar: ({ name }) => {
    const React = require('react')
    return React.createElement('div', { 'data-testid': `bar-${name}` })
  },
  XAxis: () => {
    const React = require('react')
    return React.createElement('div', { 'data-testid': 'x-axis' })
  },
  YAxis: () => {
    const React = require('react')
    return React.createElement('div', { 'data-testid': 'y-axis' })
  },
  CartesianGrid: () => {
    const React = require('react')
    return React.createElement('div', { 'data-testid': 'cartesian-grid' })
  },
  Tooltip: () => {
    const React = require('react')
    return React.createElement('div', { 'data-testid': 'tooltip' })
  },
  ResponsiveContainer: ({ children }) => {
    const React = require('react')
    return React.createElement('div', { 'data-testid': 'responsive-container' }, children)
  },
  Legend: () => {
    const React = require('react')
    return React.createElement('div', { 'data-testid': 'legend' })
  }
}))

// Mock CSS imports
jest.mock('*.css', () => ({}))
jest.mock('*.scss', () => ({}))
jest.mock('*.sass', () => ({}))

// Mock localStorage and sessionStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
  length: 0,
  key: jest.fn(),
}

const sessionStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
  length: 0,
  key: jest.fn(),
}

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
})

Object.defineProperty(window, 'sessionStorage', {
  value: sessionStorageMock,
})

// Global test utilities
global.mockConsole = () => {
  const originalConsole = console
  beforeEach(() => {
    global.console = {
      ...originalConsole,
      log: jest.fn(),
      warn: jest.fn(),
      error: jest.fn(),
    }
  })
  afterEach(() => {
    global.console = originalConsole
  })
}

// Performance mock for environments that don't support it
if (typeof performance === 'undefined') {
  global.performance = {
    now: jest.fn(() => Date.now()),
    mark: jest.fn(),
    measure: jest.fn(),
    getEntriesByName: jest.fn(() => []),
    getEntriesByType: jest.fn(() => []),
    clearMarks: jest.fn(),
    clearMeasures: jest.fn(),
    // Mock Chrome memory API for testing
    memory: {
      usedJSHeapSize: 1000000, // 1MB mock
      totalJSHeapSize: 2000000, // 2MB mock
      jsHeapSizeLimit: 4000000, // 4MB mock
    }
  }
} else if (!performance.memory) {
  // Add memory mock to existing performance object
  Object.defineProperty(performance, 'memory', {
    value: {
      usedJSHeapSize: 1000000, // 1MB mock
      totalJSHeapSize: 2000000, // 2MB mock  
      jsHeapSizeLimit: 4000000, // 4MB mock
    },
    writable: true,
    configurable: true
  })
}

// Mock garbage collection for memory tests
if (typeof global.gc === 'undefined') {
  global.gc = jest.fn()
}

// Set test timezone to ensure consistent date/time testing
process.env.TZ = 'Asia/Tokyo'