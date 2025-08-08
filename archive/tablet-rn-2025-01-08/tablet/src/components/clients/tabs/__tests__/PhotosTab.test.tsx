/**
 * PhotosTab Component Tests
 * Tests for client photo management functionality
 */

import React from 'react'
import { render, fireEvent, waitFor } from '@testing-library/react-native'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Provider as PaperProvider } from 'react-native-paper'
import { PhotosTab } from '../PhotosTab'

// Mock dependencies
jest.mock('../../../../hooks/useClients', () => ({
  useClientPhotos: jest.fn(),
  useUploadClientPhoto: jest.fn()
}))

jest.mock('expo-image-picker', () => ({
  requestCameraPermissionsAsync: jest.fn(),
  requestMediaLibraryPermissionsAsync: jest.fn(),
  launchCameraAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
  MediaTypeOptions: {
    Images: 'Images'
  }
}))

jest.mock('../../../../utils/culturalCompliance')

const createTestQueryClient = () => new QueryClient({
  defaultOptions: {
    queries: { retry: false },
    mutations: { retry: false }
  }
})

const TestWrapper = ({ children }: { children: React.ReactNode }) => {
  const queryClient = createTestQueryClient()
  
  return (
    <QueryClientProvider client={queryClient}>
      <PaperProvider>
        {children}
      </PaperProvider>
    </QueryClientProvider>
  )
}

describe('PhotosTab', () => {
  const mockPhotos = [
    {
      id: '1',
      clientId: 'client-1',
      salonId: 'salon-1',
      appointmentId: 'appt-1',
      imageUrl: 'https://example.com/photo1.jpg',
      thumbnailUrl: 'https://example.com/thumb1.jpg',
      photoType: 'before' as const,
      serviceType: 'Cut & Color',
      description: 'Before photo',
      createdAt: new Date('2024-01-15'),
      createdBy: 'staff-1',
      authorName: 'Test Staff',
      fileSize: 1024000,
      dimensions: { width: 800, height: 600 }
    },
    {
      id: '2',
      clientId: 'client-1',
      salonId: 'salon-1',
      appointmentId: 'appt-1',
      imageUrl: 'https://example.com/photo2.jpg',
      thumbnailUrl: 'https://example.com/thumb2.jpg',
      photoType: 'after' as const,
      serviceType: 'Cut & Color',
      description: 'After photo',
      createdAt: new Date('2024-01-15'),
      createdBy: 'staff-1',
      authorName: 'Test Staff',
      fileSize: 1024000,
      dimensions: { width: 800, height: 600 }
    }
  ]

  beforeEach(() => {
    const { useClientPhotos, useUploadClientPhoto } = require('../../../../hooks/useClients')
    
    useClientPhotos.mockReturnValue({
      data: mockPhotos,
      isLoading: false,
      error: null
    })
    
    useUploadClientPhoto.mockReturnValue({
      mutateAsync: jest.fn().mockResolvedValue({ success: true }),
      isLoading: false
    })
  })

  it('renders loading state correctly', () => {
    const { useClientPhotos } = require('../../../../hooks/useClients')
    useClientPhotos.mockReturnValue({
      data: undefined,
      isLoading: true,
      error: null
    })

    const { getByText } = render(
      <TestWrapper>
        <PhotosTab 
          clientId="client-1" 
          photos={[]}
        />
      </TestWrapper>
    )

    expect(getByText('写真を読み込み中...')).toBeTruthy()
  })

  it('renders error state correctly', () => {
    const { useClientPhotos } = require('../../../../hooks/useClients')
    useClientPhotos.mockReturnValue({
      data: undefined,
      isLoading: false,
      error: new Error('Network error')
    })

    const { getByText } = render(
      <TestWrapper>
        <PhotosTab 
          clientId="client-1" 
          photos={[]}
        />
      </TestWrapper>
    )

    expect(getByText('写真の読み込みに失敗しました')).toBeTruthy()
  })

  it('renders photos grouped by session date', () => {
    const { getByText } = render(
      <TestWrapper>
        <PhotosTab 
          clientId="client-1" 
          photos={mockPhotos}
        />
      </TestWrapper>
    )

    // Should show Japanese formatted date
    expect(getByText(/2024年1月15日/)).toBeTruthy()
    
    // Should show Before and After labels
    expect(getByText('Before')).toBeTruthy()
    expect(getByText('After')).toBeTruthy()
  })

  it('renders empty state when no photos', () => {
    const { useClientPhotos } = require('../../../../hooks/useClients')
    useClientPhotos.mockReturnValue({
      data: [],
      isLoading: false,
      error: null
    })

    const { getByText } = render(
      <TestWrapper>
        <PhotosTab 
          clientId="client-1" 
          photos={[]}
        />
      </TestWrapper>
    )

    expect(getByText('写真がまだありません')).toBeTruthy()
    expect(getByText(/お客様の写真を追加しましょう/)).toBeTruthy()
  })

  it('shows upload FAB button', () => {
    const { getByText } = render(
      <TestWrapper>
        <PhotosTab 
          clientId="client-1" 
          photos={mockPhotos}
        />
      </TestWrapper>
    )

    expect(getByText('写真をアップロード')).toBeTruthy()
  })

  it('renders add photo placeholder cards', () => {
    const { getAllByText } = render(
      <TestWrapper>
        <PhotosTab 
          clientId="client-1" 
          photos={mockPhotos}
        />
      </TestWrapper>
    )

    // Should have multiple "写真を追加" placeholders
    const addPhotoTexts = getAllByText('写真を追加')
    expect(addPhotoTexts.length).toBeGreaterThan(0)
  })

  it('uses Japanese cultural compliance terminology', () => {
    const { useClientPhotos } = require('../../../../hooks/useClients')
    useClientPhotos.mockReturnValue({
      data: [],
      isLoading: false,
      error: null
    })

    const { getByText } = render(
      <TestWrapper>
        <PhotosTab 
          clientId="client-1" 
          photos={[]}
        />
      </TestWrapper>
    )

    // Should use お客様 (okyakusama) instead of forbidden terms
    expect(getByText(/お客様の写真を追加しましょう/)).toBeTruthy()
  })
})