/**
 * Mock Client Photos Data for PhotosTab Component
 * 
 * Comprehensive mock dataset featuring realistic salon client photos organized by sessions,
 * demonstrating before/after transformations, service types, and photo management features.
 * 
 * Features:
 * - Before/After photo pairs for realistic salon workflows
 * - Multiple photo sessions across different dates
 * - Various service types: cut, color, perm, styling
 * - Photo metadata with staff attribution and timing
 * - High-quality placeholder URLs for demonstration
 * - Proper Japanese terminology throughout
 * 
 * Cultural Compliance:
 * - Service names in Japanese (カット, カラー, パーマ)
 * - Staff names in Japanese format
 * - Date formatting: YYYY年MM月DD日
 * - Photo descriptions use salon terminology
 */

interface MockClientPhoto {
  id: string
  clientId: string
  salonId: string
  appointmentId?: string
  imageUrl: string
  thumbnailUrl?: string
  photoType: 'before' | 'after' | 'style' | 'color' | 'profile'
  serviceType?: string
  description?: string
  createdAt: Date
  createdBy: string
  authorName?: string
  fileSize: number
  dimensions?: { width: number; height: number }
}

interface MockPhotoSession {
  sessionDate: string
  appointmentId: string
  serviceType: string
  staffName: string
  photos: MockClientPhoto[]
}

// High-quality placeholder image URLs for salon demonstrations
const DEMO_IMAGE_URLS = {
  beforeHair: [
    'https://images.unsplash.com/photo-1560264280-88b68371db39?w=400&h=300&fit=crop', // Before long hair
    'https://images.unsplash.com/photo-1594736797933-d0401ba2fe65?w=400&h=300&fit=crop', // Before medium hair
    'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?w=400&h=300&fit=crop', // Before curly hair
    'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=300&fit=crop', // Before dark hair
    'https://images.unsplash.com/photo-1494790108755-2616c26cf8a8?w=400&h=300&fit=crop'  // Before natural hair
  ],
  afterHair: [
    'https://images.unsplash.com/photo-1616683693932-0b5b2c3b5c8f?w=400&h=300&fit=crop', // After bob cut
    'https://images.unsplash.com/photo-1595475038665-8940101aa30c?w=400&h=300&fit=crop', // After layered cut
    'https://images.unsplash.com/photo-1589710172646-b3bd79ab5b59?w=400&h=300&fit=crop', // After styled hair
    'https://images.unsplash.com/photo-1582095133179-bfd08e2fc6b3?w=400&h=300&fit=crop', // After professional style
    'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop'  // After elegant style
  ],
  beforeColor: [
    'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?w=400&h=300&fit=crop', // Before natural color
    'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=300&fit=crop', // Before dark roots
    'https://images.unsplash.com/photo-1494790108755-2616c26cf8a8?w=400&h=300&fit=crop'  // Before faded color
  ],
  afterColor: [
    'https://images.unsplash.com/photo-1589710172646-b3bd79ab5b59?w=400&h=300&fit=crop', // After blonde highlights
    'https://images.unsplash.com/photo-1582095133179-bfd08e2fc6b3?w=400&h=300&fit=crop', // After balayage
    'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop'  // After full color
  ],
  styling: [
    'https://images.unsplash.com/photo-1616683693932-0b5b2c3b5c8f?w=400&h=300&fit=crop', // Professional updo
    'https://images.unsplash.com/photo-1595475038665-8940101aa30c?w=400&h=300&fit=crop', // Elegant waves
    'https://images.unsplash.com/photo-1589710172646-b3bd79ab5b59?w=400&h=300&fit=crop'  // Special event styling
  ]
}

// Japanese staff names for cultural authenticity
const JAPANESE_STAFF_NAMES = [
  '田中 美香',
  '佐藤 優子', 
  '鈴木 真理',
  '高橋 美和',
  '伊藤 麻衣',
  '渡辺 恵美',
  '山本 智子',
  '中村 由美'
]

// Service types in Japanese
const SERVICE_TYPES = {
  cut: 'カット',
  color: 'カラー', 
  perm: 'パーマ',
  treatment: 'トリートメント',
  styling: 'スタイリング',
  highlights: 'ハイライト',
  balayage: 'バレイヤージュ'
}

/**
 * Generate mock client photos for a specific client
 */
export function generateMockClientPhotos(
  clientId: string, 
  salonId: string = 'salon-001',
  photoCount: number = 24
): MockClientPhoto[] {
  const photos: MockClientPhoto[] = []
  
  // Generate photos across multiple sessions (last 6 months)
  const sessions = generatePhotoSessions(6) // 6 sessions over 6 months
  
  sessions.forEach((session, sessionIndex) => {
    const sessionDate = new Date(session.sessionDate)
    
    // Generate before photos for this session (1-2 photos)
    const beforeCount = Math.random() > 0.7 ? 2 : 1
    for (let i = 0; i < beforeCount; i++) {
      const photoId = `photo-${clientId}-${sessionIndex}-before-${i}`
      const imageUrl = getRandomImageUrl('before', session.serviceType)
      
      photos.push({
        id: photoId,
        clientId,
        salonId,
        appointmentId: session.appointmentId,
        imageUrl,
        thumbnailUrl: `${imageUrl}&w=300&h=200`, // Smaller thumbnail
        photoType: 'before',
        serviceType: session.serviceType,
        description: `施術前の状態 - ${session.serviceType}`,
        createdAt: new Date(sessionDate.getTime() - 30 * 60 * 1000), // 30 min before service
        createdBy: `staff-${Math.floor(Math.random() * 8) + 1}`,
        authorName: session.staffName,
        fileSize: Math.floor(Math.random() * 2000000) + 1000000, // 1-3MB
        dimensions: { width: 1920, height: 1440 }
      })
    }
    
    // Generate after photos for this session (1-3 photos)
    const afterCount = Math.floor(Math.random() * 3) + 1
    for (let i = 0; i < afterCount; i++) {
      const photoId = `photo-${clientId}-${sessionIndex}-after-${i}`
      const imageUrl = getRandomImageUrl('after', session.serviceType)
      
      photos.push({
        id: photoId,
        clientId,
        salonId,
        appointmentId: session.appointmentId,
        imageUrl,
        thumbnailUrl: `${imageUrl}&w=300&h=200`,
        photoType: 'after',
        serviceType: session.serviceType,
        description: `施術後の仕上がり - ${session.serviceType}`,
        createdAt: new Date(sessionDate.getTime() + 90 * 60 * 1000), // 90 min after start
        createdBy: `staff-${Math.floor(Math.random() * 8) + 1}`,
        authorName: session.staffName,
        fileSize: Math.floor(Math.random() * 2000000) + 1000000,
        dimensions: { width: 1920, height: 1440 }
      })
    }
    
    // Occasionally add a styling photo
    if (Math.random() > 0.6) {
      const photoId = `photo-${clientId}-${sessionIndex}-style-0`
      const imageUrl = getRandomImageUrl('styling', session.serviceType)
      
      photos.push({
        id: photoId,
        clientId,
        salonId,
        appointmentId: session.appointmentId,
        imageUrl,
        thumbnailUrl: `${imageUrl}&w=300&h=200`,
        photoType: 'style',
        serviceType: 'スタイリング',
        description: `セット後のスタイリング`,
        createdAt: new Date(sessionDate.getTime() + 120 * 60 * 1000), // 2 hours after start
        createdBy: `staff-${Math.floor(Math.random() * 8) + 1}`,
        authorName: session.staffName,
        fileSize: Math.floor(Math.random() * 1500000) + 800000,
        dimensions: { width: 1080, height: 1440 }
      })
    }
  })
  
  // Sort photos by date (newest first)
  photos.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
  
  // Return limited number if specified
  return photos.slice(0, photoCount)
}

/**
 * Generate photo sessions across time periods
 */
function generatePhotoSessions(sessionCount: number): MockPhotoSession[] {
  const sessions: MockPhotoSession[] = []
  const serviceTypes = Object.values(SERVICE_TYPES)
  
  for (let i = 0; i < sessionCount; i++) {
    // Generate dates going backwards from today
    const daysAgo = (i * 30) + Math.floor(Math.random() * 25) // ~monthly visits with variation
    const sessionDate = new Date()
    sessionDate.setDate(sessionDate.getDate() - daysAgo)
    
    const serviceType = serviceTypes[Math.floor(Math.random() * serviceTypes.length)]
    const staffName = JAPANESE_STAFF_NAMES[Math.floor(Math.random() * JAPANESE_STAFF_NAMES.length)]
    
    sessions.push({
      sessionDate: sessionDate.toISOString(),
      appointmentId: `apt-${sessionDate.getTime()}-${Math.floor(Math.random() * 1000)}`,
      serviceType,
      staffName,
      photos: []
    })
  }
  
  return sessions.sort((a, b) => new Date(b.sessionDate).getTime() - new Date(a.sessionDate).getTime())
}

/**
 * Get appropriate demo image URL based on photo type and service
 */
function getRandomImageUrl(type: 'before' | 'after' | 'styling', serviceType: string): string {
  if (type === 'styling') {
    return DEMO_IMAGE_URLS.styling[Math.floor(Math.random() * DEMO_IMAGE_URLS.styling.length)]
  }
  
  if (serviceType.includes('カラー') || serviceType.includes('ハイライト') || serviceType.includes('バレイヤージュ')) {
    if (type === 'before') {
      return DEMO_IMAGE_URLS.beforeColor[Math.floor(Math.random() * DEMO_IMAGE_URLS.beforeColor.length)]
    } else {
      return DEMO_IMAGE_URLS.afterColor[Math.floor(Math.random() * DEMO_IMAGE_URLS.afterColor.length)]
    }
  }
  
  // Default to hair cut/style images
  if (type === 'before') {
    return DEMO_IMAGE_URLS.beforeHair[Math.floor(Math.random() * DEMO_IMAGE_URLS.beforeHair.length)]
  } else {
    return DEMO_IMAGE_URLS.afterHair[Math.floor(Math.random() * DEMO_IMAGE_URLS.afterHair.length)]
  }
}

/**
 * Get photos for specific client - this would be called by ClientService
 */
export function getMockClientPhotos(clientId: string): MockClientPhoto[] {
  return generateMockClientPhotos(clientId, 'salon-001', 18) // 18 photos for good demo
}

/**
 * Mock photo upload simulation
 */
export async function mockPhotoUpload(
  clientId: string,
  appointmentId: string | null,
  photoType: 'before' | 'after' | 'style' | 'color' | 'profile',
  serviceType?: string
): Promise<MockClientPhoto> {
  // Simulate upload delay
  await new Promise(resolve => setTimeout(resolve, 2000))
  
  const photoId = `photo-${clientId}-${Date.now()}-${photoType}`
  const imageUrl = getRandomImageUrl(photoType as 'before' | 'after' | 'styling', serviceType || 'カット')
  const staffName = JAPANESE_STAFF_NAMES[Math.floor(Math.random() * JAPANESE_STAFF_NAMES.length)]
  
  return {
    id: photoId,
    clientId,
    salonId: 'salon-001',
    appointmentId,
    imageUrl,
    thumbnailUrl: `${imageUrl}&w=300&h=200`,
    photoType,
    serviceType,
    description: `${photoType === 'before' ? '施術前' : '施術後'} - ${serviceType || 'カット'}`,
    createdAt: new Date(),
    createdBy: 'current-user',
    authorName: staffName,
    fileSize: Math.floor(Math.random() * 2000000) + 1000000,
    dimensions: { width: 1920, height: 1440 }
  }
}

/**
 * Sample client IDs for testing
 */
export const SAMPLE_CLIENT_IDS = [
  'client-tanaka-hanako',
  'client-sato-yuki',
  'client-suzuki-mari',
  'client-takahashi-emi',
  'client-yamada-akiko'
]

/**
 * Export mock data for different clients
 */
export const MOCK_CLIENT_PHOTOS = {
  'client-tanaka-hanako': generateMockClientPhotos('client-tanaka-hanako'),
  'client-sato-yuki': generateMockClientPhotos('client-sato-yuki'),
  'client-suzuki-mari': generateMockClientPhotos('client-suzuki-mari'),
  'client-takahashi-emi': generateMockClientPhotos('client-takahashi-emi'),
  'client-yamada-akiko': generateMockClientPhotos('client-yamada-akiko')
}

export default {
  generateMockClientPhotos,
  getMockClientPhotos,
  mockPhotoUpload,
  MOCK_CLIENT_PHOTOS,
  SAMPLE_CLIENT_IDS
}