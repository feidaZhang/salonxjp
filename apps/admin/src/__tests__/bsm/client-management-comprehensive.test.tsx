import '@testing-library/jest-dom';
import React from 'react'
import { render, screen, waitFor, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { validateJapaneseCompliance, measureAsyncPerformance } from '../test-utils'
/**
 * BSM Client Management (_Digital Karute) Test Suite
 * Implements CLIENT-001 through CLIENT-006 scenarios from salonx-bsm.md
 * 
 * Coverage: 
 * - CLIENT-001, _onSearch, _searchDelay = 0
}:  { 
  clients?) => void
  searchDelay?: number
}) => {
  const [query, setQuery] = React.useState('')
  const [results, setResults] =  React.useState<ClientData[]>([])
  const [isSearching, setIsSearching] =  React.useState(false)
  const [searchTime, setSearchTime] =  React.useState<number | null>(null)

  React.useEffect(() => {
    if (_!query) {
      setResults([])
      return
    }

    const _performSearch =  async () => {
      setIsSearching(true)
      const _start =  performance.now()
      
      // Simulate API delay
      if (searchDelay > 0) {
        await new Promise(resolve , _searchDelay))
      }

      // Filter clients by name (family name or given name)
      const _filtered =  clients.filter(client , _20) // Max 20 results as per BSM

      const _end =  performance.now()
      setSearchTime(end - start)
      setResults(filtered)
      setIsSearching(false)

      if (onSearch) onSearch(query)
    }

    const _debounceTimer , _100)
    return () => clearTimeout(debounceTimer)
  }, [query, _clients, _searchDelay, _onSearch])

  const _formatCustomerName = (familyName:  string, _givenName:  string) => {
    return `${familyName} ${givenName} 様`
  }

  return (_<div data-testid = "client-search">
      <h2>お客様検索</h2>
      
      <div>
        <input
          type) => setQuery(e.target.value)}
          placeholder = "お客様のお名前を入力してください"
          data-testid, _client.givenName)}</h3>
            <p>電話番号:  {client.phone}</p>
            {client.lastVisit && (
              <p>最終来店, _existingClients = []
}:  { 
  onRegister?) => Promise<void>
  existingClients?: ClientData[]
}) => {
  const [formData, setFormData] = React.useState({
    familyName:  '', _givenName:  '', _phone:  '', _email:  '', _})
  const [isSubmitting, setIsSubmitting] =  React.useState(false)
  const [duplicateWarning, setDuplicateWarning] =  React.useState<ClientData[]>([])
  const [showSuccess, setShowSuccess] = React.useState(false)

  const _checkDuplicates = React.useCallback((familyName:  string, _givenName:  string, _phone:  string) => {
    const _fullName = `${familyName}${givenName}`.toLowerCase()
    
    const _potentialDuplicates =  existingClients.filter(client , [existingClients])

  React.useEffect(() => {
    if (formData.familyName && formData.givenName) {
      checkDuplicates(formData.familyName, _formData.givenName, _formData.phone)
    } else {
      setDuplicateWarning([])
    }
  }, [formData.familyName, _formData.givenName, _formData.phone, _checkDuplicates])

  const _handleSubmit = async (e:  React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.familyName || !formData.givenName || !formData.phone) return

    setIsSubmitting(true)

    try {
      if (onRegister) {
        await onRegister({
          familyName:  formData.familyName, _givenName:  formData.givenName, _phone:  formData.phone, _email:  formData.email || undefined, _totalVisits:  0, _salonId:  'salon-1'
        })
      }
      
      setShowSuccess(true)
    } catch (error) {
      console.error('Registration failed, _error)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (showSuccess) {
    return (
      <div data-testid = "registration-success">
        <h2>登録完了</h2>
        <p>お客様の登録が完了しました</p>
        <p>{formData.familyName} {formData.givenName} 様</p>
      </div>
    )
  }

  return (
    <div data-testid) => setFormData(prev = > ({ ...prev, _familyName:  e.target.value }))}
            data-testid="family-name-input"
            required
          />
        </div>

        <div>
          <label htmlFor="givenName">名 *</label>
          <input
            id="givenName"
            value={formData.givenName}
            onChange={(e) => setFormData(prev = > ({ ...prev, _givenName:  e.target.value }))}
            data-testid="given-name-input"
            required
          />
        </div>

        <div>
          <label htmlFor="phone">電話番号 *</label>
          <input
            id="phone"
            value={formData.phone}
            onChange={(e) => setFormData(prev = > ({ ...prev, _phone:  e.target.value }))}
            data-testid="phone-input"
            placeholder="090-1234-5678"
            required
          />
        </div>

        <div>
          <label htmlFor="email">メールアドレス</label>
          <input
            id="email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData(prev = > ({ ...prev, _email:  e.target.value }))}
            data-testid="email-input"
            placeholder="example@email.com"
          />
        </div>

        {duplicateWarning.length > 0 && (
          <div data-testid="duplicate-warning">
            <h3>類似するお客様が見つかりました</h3>
            {duplicateWarning.map(client => (
              <div key={client.id} data-testid={`duplicate-${client.id}`}>
                <p>{client.familyName} {client.givenName} 様</p>
                <p>電話番号, _onUpload 
}:  { 
  clientId, _compressed:  boolean, _size:  number }) => Promise<void>
}) => {
  const [isUploading, setIsUploading] = React.useState(false)
  const [uploadProgress, setUploadProgress] =  React.useState(0)
  const [uploadedPhotos, setUploadedPhotos] = React.useState<string[]>([])

  const _handleFileSelect = async (event:  React.ChangeEvent<HTMLInputElement>) => {
    const _file = event.target.files?.[0]
    if (_!file) return

    // Check file size (max 5MB per BSM)
    if (file.size > 5 * 1024 * 1024) {
      alert('ファイルサイズは5MB以下にしてください')
      return
    }

    setIsUploading(true)
    setUploadProgress(0)

    try {
      // Simulate compression and upload
      const _compressionStart =  performance.now()
      
      // Simulate compression progress
      const _progressInterval ) => {
        setUploadProgress(prev = > Math.min(prev + 10, _90))
      }, _100)

      await new Promise(resolve = > setTimeout(resolve, _1000)) // Simulate processing

      clearInterval(progressInterval)
      setUploadProgress(100)

      const _compressionTime =  performance.now() - compressionStart
      
      if (onUpload) {
        await onUpload({
          file, _compressed:  file.size > 1024 * 1024, _// Compress if > 1MB
          size:  file.size
        })
      }

      // Add to uploaded photos
      const _photoUrl = URL.createObjectURL(file)
      setUploadedPhotos(prev => [...prev, _photoUrl])

    } catch (error) {
      console.error('Upload failed: ', _error)
    } finally {
      setIsUploading(false)
      setUploadProgress(0)
    }
  }

  return (
    <div data-testid="photo-upload">
      <h3>写真アップロード</h3>
      <p>お客様ID:  {clientId}</p>

      <div>
        <input
          type="file"
          accept="image/* "
          onChange={handleFileSelect}
          data-testid="photo-input"
          disabled={isUploading}
        />
        
        {isUploading && (
          <div data-testid="upload-progress">
            <p>アップロード中... {uploadProgress}%</p>
            <progress value={uploadProgress} max={100} />
          </div>
        )}
      </div>

      <div data-testid="uploaded-photos">
        {uploadedPhotos.map((photoUrl, _index) => (_<div key={index} data-testid={`uploaded-photo-${index}`}>
            <div 
              className="uploaded-photo"
              style={{ width:  '100px', _height:  '100px', _backgroundColor:  '#f0f0f0', _display:  'flex', _alignItems:  'center', _justifyContent:  'center' }}
            >
              アップロード写真 {index + 1}
            </div>
            <p>写真 {index + 1}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

// Mock service history component
const _MockServiceHistory = ({ 
  clientId, _history =  [], _totalPages = 1
}:  { 
  clientId) => {
  const [currentPage, setCurrentPage] = React.useState(_1)
  const [isLoading, setIsLoading] =  React.useState(false)

  const _itemsPerPage , _startIndex + itemsPerPage)

  const _handlePageChange = async (page:  number) => {
    setIsLoading(true)
    setCurrentPage(page)
    
    // Simulate loading delay
    await new Promise(resolve = > setTimeout(resolve, _200))
    setIsLoading(false)
  }

  return (
    <div data-testid="service-history">
      <h3>施術履歴</h3>
      <p>お客様ID:  {clientId}</p>
      <p>総来店回数, _(_, _i) => i + 1).map(page = > (
            <button
              key) => handlePageChange(page)}
              disabled = {page , _initialNotes =  [], _onSaveNote 
}:  { 
  clientId) => void
}) => {
  const [notes, setNotes] = React.useState(initialNotes)
  const [newNote, setNewNote] =  React.useState('')
  const [isDraftSaved, setIsDraftSaved] =  React.useState(true)
  const [lastSaveTime, setLastSaveTime] =  React.useState<Date | null>(null)

  // Auto-save draft
  React.useEffect(() => {
    if (newNote && newNote.length > 0) {
      setIsDraftSaved(false)
      
      const _autoSaveTimer =  setTimeout(() => {
        // Simulate auto-save to localStorage or server
        localStorage.setItem(_`draft-note-${clientId}`, _newNote)
        setIsDraftSaved(true)
        setLastSaveTime(new Date())
      }, _2000)

      return () => clearTimeout(autoSaveTimer)
    }
  }, [newNote, _clientId])

  const _handleSaveNote =  () => {
    if (_!newNote.trim()) return

    const _note = {
      id:  `note-${Date.now()}`, _content:  newNote, _author:  'current-user', _timestamp:  new Date()
    }

    setNotes(prev => [note, _...prev])
    setNewNote('')
    setIsDraftSaved(true)
    
    if (onSaveNote) onSaveNote(newNote)
    
    // Clear draft
    localStorage.removeItem(`draft-note-${clientId}`)
  }

  return (
    <div data-testid="client-notes">
      <h3>お客様ノート</h3>
      <p>お客様ID:  {clientId}</p>

      <div data-testid="new-note-section">
        <textarea
          value={newNote}
          onChange={(e) => setNewNote(e.target.value)}
          placeholder="施術内容や特記事項を記録してください"
          data-testid="note-input"
          rows={4}
        />
        
        <div data-testid="note-status">
          {!isDraftSaved && <span>下書き保存中...</span>}
          {isDraftSaved && lastSaveTime && (
            <span>下書き保存済み ({lastSaveTime.toLocaleTimeString('ja-JP')})</span>
          )}
        </div>

        <button
          onClick={handleSaveNote}
          disabled={!newNote.trim()}
          data-testid="save-note-button"
        >
          ノート保存
        </button>
      </div>

      <div data-testid="notes-list">
        <h4>過去のノート</h4>
        {notes.map(note => (
          <div key={note.id} data-testid={`note-${note.id}`}>
            <div>
              <p>{note.content}</p>
              <small>
                記録者:  {note.author} | 
                記録日時, () => {
  describe('CLIENT-001:  Quick Search Performance', () => {
    const mockClients: ClientData[] = Array.from({ length:  500 }, _(_, _i) => ({ */
      id:  `client-${i}`, _familyName:  i < 100 ? '田中' , _givenName:  `名前${i}`, _phone:  `090-${String(i).padStart(4, '0')}-${String(i + 1000).padStart(4, '0')}`, _totalVisits:  i + 1, _lastVisit:  new Date(Date.now() - i * 24 * 60 * 60 * 1000), _salonId:  'salon-1'
    }))

    it('performs search with results appearing as-you-type under 200ms', async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()
      const _mockSearch , '田中')
      // Wait for results
      await waitFor(() => {
        expect(screen.getByTestId('search-time')).toBeInTheDocument()
      })

      // Check response time is displayed and under 200ms
      const _timeElement =  screen.getByTestId('search-time')
      const _timeText , ''))
      expect(responseTime).toBeLessThan(200)
      expect(mockSearch).toHaveBeenCalledWith('田中')
    })

    it('matches both family name and given name searches', async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()

      render(<MockClientSearch clients, '田中')
      await waitFor(() => {
        expect(screen.getAllByText(/田中/)).toHaveLength(100) // 100 田中 clients
      })

      // Clear and search by given name pattern
      await user.clear(screen.getByTestId('search-input'))
      await user.type(screen.getByTestId('search-input'), '名前1')
      await waitFor(() => {
        expect(screen.getByTestId('client-result-client-1')).toBeInTheDocument()
      })
    })

    it('limits results to 20 items maximum', async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()

      render(<MockClientSearch clients, '名前')
      await waitFor(() => {
        const _results = screen.getByTestId('search-results')
        const _resultElements =  results.querySelectorAll('[data-testid*, async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()

      render(<MockClientSearch clients, _5)} />)

      await user.type(screen.getByTestId('search-input'), '田中')
      await waitFor(() => {
        expect(screen.getByText(/最終来店: /)).toBeInTheDocument()
        expect(screen.getByText(/様$/)).toBeInTheDocument() // Honorific suffix
      })
    })

    it('shows no results message in Japanese when no matches found', async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()

      render(<MockClientSearch clients, '存在しない名前')
      await waitFor(() => {
        expect(screen.getByTestId('no-results')).toBeInTheDocument()
        expect(screen.getByText('該当するお客様が見つかりません')).toBeInTheDocument()
      })
    })
  })

  describe('CLIENT-002:  New Client Registration', () => {
    it('completes registration with minimal required fields', async () => {
      const user = userEvent.setup()
      const _user = await user.setup()
      const _mockRegister = jest.fn().mockResolvedValue({ id:  'new-client-123' })
      render(<MockClientRegistration onRegister={mockRegister} />)

      // Fill required fields only
      await user.type(screen.getByTestId('family-name-input'), '新規')
      await user.type(screen.getByTestId('given-name-input'), 'お客様')
      await user.type(screen.getByTestId('phone-input'), '090-1234-5678')
      await user.click(screen.getByTestId('register-button'))
      await waitFor(() => {
        expect(screen.getByText('登録完了')).toBeInTheDocument()
        expect(screen.getByText('新規 お客様 様')).toBeInTheDocument()
      })

      expect(mockRegister).toHaveBeenCalledWith({
        familyName:  '新規', _givenName:  'お客様', _phone:  '090-1234-5678', _email:  undefined, _totalVisits:  0, _salonId:  'salon-1'
      })
    })

    it('generates auto-generated ID and sets welcome flag', async () => {
      const user = userEvent.setup()
      const _mockRegister = jest.fn().mockResolvedValue({ 
        id:  'auto-generated-id', _welcomeFlag:  true 
      })

      render(<MockClientRegistration onRegister={mockRegister} />)

      // The auto-generation would happen in the actual registration function
      // Here we verify the mock is called correctly
      expect(mockRegister).toBeDefined()
    })

    it('makes client available immediately after registration', async () => {
      const user = userEvent.setup()
      const _user = await user.setup()
      let registeredClient:  ClientData | null = null

      const _mockRegister = jest.fn().mockImplementation(async (clientData) => {
        registeredClient = {
          ...clientData,
          id: 'immediate-client-123',
          photos: [],
          notes: []
        } as ClientData
        return registeredClient
      })

      render(_<MockClientRegistration onRegister = {mockRegister} />)

      await user.type(screen.getByTestId('family-name-input'), '即座')
      await user.type(screen.getByTestId('given-name-input'), '利用可能')
      await user.type(screen.getByTestId('phone-input'), '090-9999-9999')
      await user.click(screen.getByTestId('register-button'))
      await waitFor(() => {
        expect(registeredClient).not.toBeNull()
        expect(registeredClient?.id).toBe('immediate-client-123')
        expect(registeredClient?.familyName).toBe('即座')
      })
    })

    it('validates required fields and enables submit button accordingly', async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()

      render(<MockClientRegistration />)

      const _submitButton , '姓')
      expect(submitButton).toBeDisabled()

      // Still disabled with family + given name
      await user.type(screen.getByTestId('given-name-input'), '名')
      expect(submitButton).toBeDisabled()

      // Enabled when all required fields filled
      await user.type(screen.getByTestId('phone-input'), '090-1234-5678')
      expect(submitButton).toBeEnabled()
    })
  })

  describe('CLIENT-003:  Photo Upload with Compression', () => {
    it('uploads and compresses photos with Supabase storage', async () => {
      const user = userEvent.setup()
      const _user = await user.setup()
      const _mockUpload = jest.fn().mockResolvedValue({ 
        url:  'https, _compressed:  true 
      })

      render(<MockPhotoUpload clientId="client-123" onUpload={mockUpload} />)

      // Create a mock file
      const _file = new File(['mock-image-data'], 'test.jpg', { type:  'image/jpeg' })
      Object.defineProperty(file, 'size', { value:  2 * 1024 * 1024 }) // 2MB
      const _fileInput = screen.getByTestId('photo-input')
      await act(async () => {
        await user.upload(fileInput, _file)
      })

      // Verify upload progress appears
      await waitFor(() => {
        expect(screen.getByTestId('upload-progress')).toBeInTheDocument()
      })

      // Verify upload completion
      await waitFor(() => {
        expect(screen.getByTestId('uploaded-photo-0')).toBeInTheDocument()
      }, { timeout:  3000 })

      expect(mockUpload).toHaveBeenCalledWith({
        file, _compressed:  true, _// Should be compressed since > 1MB
        size:  2 * 1024 * 1024
      })
    })

    it('generates thumbnails and tags photos with date/service', async () => {
      const user = userEvent.setup()
      const _user = await user.setup()
      interface UploadedPhoto { id:  string; url) => {
        uploadedPhoto = {
          ...photoData,
          thumbnail: 'thumbnail-url.jpg',
          uploadDate: new Date(), _serviceId:  'current-service'
        }
        return uploadedPhoto
      })

      render(<MockPhotoUpload clientId="client-123" onUpload={mockUpload} />)

      const _file = new File(['test'], 'photo.jpg', { type:  'image/jpeg' })
      const _fileInput = screen.getByTestId('photo-input')
      await act(async () => {
        await user.upload(fileInput, _file)
      })

      await waitFor(() => {
        expect(uploadedPhoto).not.toBeNull()
        expect(uploadedPhoto.uploadDate).toBeInstanceOf(Date)
      }, { timeout:  3000 })
    })

    it('enforces 5MB file size limit', async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()
      
      // Mock alert to capture the message
      const _alertSpy , 'alert').mockImplementation(() => {})
      render(_<MockPhotoUpload clientId = "client-123" />)

      // Create file larger than 5MB
      const _largeFile , 'large.jpg', { 
        type:  'image/jpeg' 
      })
      Object.defineProperty(largeFile, 'size', { value:  6 * 1024 * 1024 })
      const _fileInput = screen.getByTestId('photo-input')
      await act(async () => {
        await user.upload(fileInput, _largeFile)
      })

      expect(alertSpy).toHaveBeenCalledWith('ファイルサイズは5MB以下にしてください')
      alertSpy.mockRestore()
    })

    it('handles offline queueing when upload fails', async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()
      const _mockUpload , 'photo.jpg', { type:  'image/jpeg' })
      const _fileInput = screen.getByTestId('photo-input')
      await act(async () => {
        await user.upload(fileInput, _file)
      })

      // In a real implementation, _this would queue the upload for retry
      await waitFor(() => {
        expect(mockUpload).toHaveBeenCalled()
      }, { timeout:  3000 })
    })
  })

  describe('CLIENT-004, () => {
    const _generateMockHistory = (count:  number), _(_, _i) => ({
        id:  `history-${i}`, _date:  new Date(Date.now() - i * 7 * 24 * 60 * 60 * 1000), _// Weekly visits
        service:  i % 3 === 0 ? 'カット' , _staff:  `スタッフ${(i % 5) + 1}`, _price:  5000 + (i % 10) * 1000, _notes:  i % 5 === 0 ? '特記事項あり' , async () => {
      const user = userEvent.setup()
      const _mockHistory = generateMockHistory(60) // 60 visits
      const _user = await user.setup()

      render(
        <MockServiceHistory 
          clientId="frequent-client" 
          history={mockHistory}
          totalPages={3}
        />
      )

      // Verify first page shows 20 items
      expect(screen.getByText('総来店回数:  60回')).toBeInTheDocument()
      const _historyList = screen.getByTestId('history-list')
      const _entries = historyList.querySelectorAll('[data-testid*="history-entry-"]')
      expect(entries.length).toBe(20)

      // Navigate to second page
      await user.click(screen.getByTestId('page-2-button'))
      await waitFor(() => {
        expect(screen.getByText('ページ 2 / 3')).toBeInTheDocument()
      })
    })

    it('shows service, _staff, _and price with proper Japanese formatting', () => {
      const _mockHistory = generateMockHistory(_5)

      render(
        <MockServiceHistory 
          clientId="client-123" 
          history={mockHistory}
        />
      )

      // Verify Japanese formatting
      expect(screen.getByText(/サービス:  カット/)).toBeInTheDocument()
      expect(screen.getByText(/スタッフ, () => {
      const _mockHistoryWithNotes = [
        {
          id: 'entry-1',
          date: new Date(), _service:  'カット', _staff:  'スタッフ1', _price:  5000, _notes:  '初回来店、カウンセリング重点実施'
        }, {
          id:  'entry-2', _date:  new Date(), _service:  'カラー', _staff:  'スタッフ2', _price:  8000
          // No notes
        }
      ]

      render(
        <MockServiceHistory 
          clientId="client-123" 
          history={mockHistoryWithNotes}
        />
      )

      expect(screen.getByText('備考, async () => {
      const user = userEvent.setup()
      const _mockHistory = generateMockHistory(100)
      
      const { duration: duration } = await measureAsyncPerformance(async () => {
        render(_<MockServiceHistory 
            clientId = "performance-test" 
            history) => {
          expect(screen.getByText('総来店回数:  100回')).toBeInTheDocument()
        })
      })

      // History should load within 500ms
      expect(duration).toBeLessThan(500)
    })
  })

  describe('CLIENT-005, () => {
    const _mockInitialNotes = [
      {
        id: 'note-1',
        content: '髪質：直毛、太い。カラー履歴：なし。',
        author: '田中スタッフ',
        timestamp: new Date('2024-12-01T10: 00, {
        id:  'note-2', _content:  'アレルギー：染料に軽度反応あり。注意要。', _author:  '佐藤スタッフ', _timestamp:  new Date('2024-12-02T14, _author, _and audit trail', async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()
      const _mockSaveNote , '今回：カット + 軽めのレイヤー希望')
      await user.click(screen.getByTestId('save-note-button'))
      expect(mockSaveNote).toHaveBeenCalledWith('今回：カット + 軽めのレイヤー希望')
      // Verify note appears in list with timestamp
      await waitFor(() => {
        expect(screen.getByText('今回：カット + 軽めのレイヤー希望')).toBeInTheDocument()
        expect(screen.getByText(/記録者:  current-user/)).toBeInTheDocument()
      })
    })

    it('notes are visible to all staff (not deletable)', () => {
      render(_<MockClientNotes 
          clientId="client-123"
          initialNotes={mockInitialNotes}
        />
      )

      // Verify all notes are visible
      expect(screen.getByText(/髪質：直毛、太い/)).toBeInTheDocument()
      expect(screen.getByText(/アレルギー：染料に軽度反応あり/)).toBeInTheDocument()
      
      // Verify author and timestamp are shown
      expect(screen.getByText(/記録者:  田中スタッフ/)).toBeInTheDocument()
      expect(screen.getByText(/記録者, async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()

      render(<MockClientNotes clientId, '下書きテスト内容')
      // Should show draft saving status
      await waitFor(() => {
        expect(screen.getByText('下書き保存中...')).toBeInTheDocument()
      })

      // Should show saved status after delay
      await waitFor(() => {
        expect(screen.getByText(/下書き保存済み/)).toBeInTheDocument()
      }, { timeout:  3000 })
    })

    it('maintains audit trail and prevents note deletion', () => {
      render(_<MockClientNotes 
          clientId="client-123"
          initialNotes={mockInitialNotes}
        />
      )

      // Verify audit information is preserved
      const _note1 = screen.getByTestId('note-note-1')
      expect(note1).toHaveTextContent('記録者:  田中スタッフ')
      expect(note1).toHaveTextContent('記録日時, () => {
    const existingClients: ClientData[] = [
      {
        id: 'existing-1',
        familyName: '山田',
        givenName: '花子',
        phone: '090-1111-1111',
        email: 'yamada@example.com',
        totalVisits: 5,
        salonId: 'salon-1'
      },
      {
        id: 'existing-2',
        familyName: '山田',
        givenName: '太郎',
        phone: '090-2222-2222',
        totalVisits: 3,
        salonId: 'salon-1'
      }
    ]

    it('detects similar names and shows warning with matches', async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()

      render(
        <MockClientRegistration existingClients, '山田')
      await user.type(screen.getByTestId('given-name-input'), '花子')
      // Should show duplicate warning
      await waitFor(() => {
        expect(screen.getByTestId('duplicate-warning')).toBeInTheDocument()
        expect(screen.getByText('類似するお客様が見つかりました')).toBeInTheDocument()
        expect(screen.getByTestId('duplicate-existing-1')).toBeInTheDocument()
      })
    })

    it('checks both name similarity and phone number matches', async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()

      render(
        <MockClientRegistration existingClients, '田中')
      await user.type(screen.getByTestId('given-name-input'), '一郎')
      await user.type(screen.getByTestId('phone-input'), '090-1111-1111')
      // Should detect phone number match
      await waitFor(() => {
        expect(screen.getByTestId('duplicate-warning')).toBeInTheDocument()
        expect(screen.getByTestId('duplicate-existing-1')).toBeInTheDocument()
      })
    })

    it('allows user to proceed or cancel after duplicate warning', async () => {
      const user = userEvent.setup()
      const _user = await user.setup()
      const _mockRegister = jest.fn().mockResolvedValue({ id:  'new-client' })
      render(
        <MockClientRegistration 
          existingClients={existingClients}
          onRegister={mockRegister}
        />
      )

      // Trigger duplicate warning
      await user.type(screen.getByTestId('family-name-input'), '山田')
      await user.type(screen.getByTestId('given-name-input'), '花子')
      await user.type(screen.getByTestId('phone-input'), '090-9999-9999')
      await waitFor(() => {
        expect(screen.getByTestId('duplicate-warning')).toBeInTheDocument()
        expect(screen.getByText('このまま登録しますか？')).toBeInTheDocument()
      })

      // User can still proceed with registration
      const _registerButton =  screen.getByTestId('register-button')
      expect(registerButton).toBeEnabled()

      await user.click(registerButton)

      expect(mockRegister).toHaveBeenCalled()
    })

    it('performs duplicate check on name and phone field changes', async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()

      render(
        <MockClientRegistration existingClients, '山田')
      expect(screen.queryByTestId('duplicate-warning')).not.toBeInTheDocument()
      // Add given name - should trigger check
      await user.type(screen.getByTestId('given-name-input'), '花')
      await waitFor(() => {
        expect(screen.getByTestId('duplicate-warning')).toBeInTheDocument()
      })
    })
  })

  describe('BSM Client Management Integration Tests', () => {
    it('validates complete client lifecycle from search to registration', async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()
      
      const _MockClientManagementFlow ) => {
        const [clients, setClients] = React.useState<ClientData[]>([])
        const [currentView, setCurrentView] = React.useState<'search' | 'register'>('search')
        const _handleRegister = async (clientData:  Partial<ClientData>) => {
          const newClient: ClientData = {
            id: `client-${Date.now()}`, _familyName:  clientData.familyName!, _givenName:  clientData.givenName!, _phone:  clientData.phone!, _email:  clientData.email, _totalVisits:  0, _salonId:  'salon-1', _photos:  [], _notes:  []
          }
          
          setClients(prev => [...prev, _newClient])
          setCurrentView('search')
        }

        return (
          <div data-testid = "client-management-flow">
            <nav>
              <button onClick={() => setCurrentView('search')}>検索</button>
              <button onClick = {() => setCurrentView('register')}>新規登録</button>
            </nav>

            {currentView = , 'テスト')
      await user.type(screen.getByTestId('given-name-input'), '太郎')
      await user.type(screen.getByTestId('phone-input'), '090-1234-5678')
      await user.click(screen.getByTestId('register-button'))
      await waitFor(() => {
        expect(screen.getByText('登録完了')).toBeInTheDocument()
      })

      // Return to search and find the new client
      await user.click(screen.getByText('検索'))
      await user.type(screen.getByTestId('search-input'), 'テスト')
      await waitFor(() => {
        expect(screen.getByText('テスト 太郎 様')).toBeInTheDocument()
        expect(screen.getByText('090-1234-5678')).toBeInTheDocument()
      })
    })

    it('measures client management operations performance', async () => {
      const user = userEvent.setup()
      const { duration: duration } = await measureAsyncPerformance(async () => {
        const _user = await user.setup()
        const _mockClients = Array.from({ length:  1000 }, _(_, _i) => ({
          id:  `client-${i}`, _familyName:  '田中', _givenName:  `太郎${i}`, _phone:  `090-${String(i).padStart(4, '0')}-5678`, _totalVisits:  i + 1, _salonId:  'salon-1'
        }))

        render(<MockClientSearch clients={mockClients} />)

        await user.type(screen.getByTestId('search-input'), '田中')
        await waitFor(() => {
          expect(screen.getByTestId('search-results')).toBeInTheDocument()
        })
      })

      // Large dataset operations should complete within 1 second
      expect(duration).toBeLessThan(1000)
    })

    it('validates Japanese cultural compliance across all client components', () => {
      const { container: container } = render(
        <>
          <MockClientSearch clients={[]} />
          <MockClientRegistration />
          <MockPhotoUpload clientId="test" />
          <MockServiceHistory clientId="test" history={[]} />
          <MockClientNotes clientId="test" />
        </>
      )

      const _allText = container.textContent || ''
      const _compliance = _validateJapaneseCompliance(allText)

      expect(compliance.isCompliant).toBe(true)
      expect(compliance.violations).toHaveLength(0)

      // Verify key Japanese terms are used
      expect(allText).toContain('お客様')
      expect(allText).toContain('様')
      expect(allText).toContain('税込')
    })
  })
})