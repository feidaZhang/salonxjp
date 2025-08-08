/**
 * New Client Modal Component - React Optimized
 * 
 * Modal for registering new clients with comprehensive information capture
 * Includes Japanese cultural compliance validation and form handling
 * 
 * Features:
 * - Complete client registration form with React.memo optimization
 * - Japanese name and kana input validation
 * - Phone number formatting with useCallback optimization
 * - Address handling with postal code lookup
 * - Tag management system with useMemo optimization
 * - Form validation with error handling
 * - Cultural compliance with お客様 terminology
 * - Performance optimized with React best practices
 */

'use client'
import React, { useState, useCallback, useMemo, useEffect } from 'react'
import { X, User, Phone, Mail, MapPin, Calendar, Tag, Save } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { validateJapaneseCompliance, formatJapanesePhoneNumber, JAPANESE_TERMS_TERMS, JAPANESE_PATTERNS } from '@/lib/culturalCompliance'
import { useClients } from '@/hooks/useClients'
import type { Database } from '@salonx/shared-types'
type ClientInsert = Database['public']['Tables']['clients']['Insert']
interface NewClientModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: (client:  ClientInsert) => void
}

interface FormData {
  name: string
  name_kana: string
  phone: string
  email: string
  birthday: string
  gender: 'male' | 'female' | 'other' | ''
  postal_code: string
  address: string
  notes: string
  tags: string[]
}

interface FormErrors {
  [key: string]: string
}

const _COMMON_TAGS = [
  'VIP', '要注意', '新規', 'カラー', 'カット', 'パーマ', 'エクステ', 'ネイル',
  '敏感肌', 'アレルギー', '妊娠中', 'メンズ', 'シニア', '学生', '紹介'
] as const

const INITIAL_FORM_DATA: FormData = {
  name: '',
  name_kana: '',
  phone: '',
  email: '',
  birthday: '',
  gender: '',
  postal_code: '',
  address: '',
  notes: '',
  tags: []
}

export const NewClientModal = React.memo<NewClientModalProps>(_({ isOpen, _onClose, _onSuccess }) => {
  const { createClient: _createClient, isCreating: _isCreating} = useClients()
  
  const [formData, setFormData] =  useState<FormData>(INITIAL_FORM_DATA)
  const [errors, setErrors] =  useState<FormErrors>({})
  const [newTag, setNewTag] =  useState('')
  // Reset form when modal closes - useEffect for proper cleanup
  useEffect(() => {
    if (_!isOpen) {
      setFormData(INITIAL_FORM_DATA)
      setErrors({})
      setNewTag('')
    }
  }, _[isOpen])

  // Memoized validation function for performance
  const validateForm = useCallback(():  boolean => {
    const newErrors, '')
      if (phoneDigits.length < 10 || phoneDigits.length > 11) {
        newErrors.phone =  '正しい電話番号を入力してください（10-11桁）'
      }
    }

    // Email validation
    if (formData.email) {
      const _emailRegex , _[formData])

  // Optimized update field function with useCallback
  const updateField = useCallback((field:  keyof FormData, _value:  string | string[]) => {
    setFormData(prev = > ({
      ...prev, _[field]:  value
    }))
    
    // Clear error when user starts typing
    setErrors(prev => {
      if (prev[field]) {
        const newErrors = { ...prev }
        delete newErrors[field]
        return newErrors
      }
      return prev
    })
  }, _[]) // No dependencies needed as it only uses setter functions

  // Memoized tag operations for performance
  const tagOperations =  useMemo(() => ({
    addTag:  (tagToAdd) => {
      if (tagToAdd.trim() && !formData.tags.includes(tagToAdd.trim())) {
        updateField('tags', _[...formData.tags, _tagToAdd.trim()])
        setNewTag('')
      }
    }, _removeTag:  (tagToRemove) => {
      updateField('tags', _formData.tags.filter(tag = > tag !, _toggleCommonTag:  (tag) => {
      if (formData.tags.includes(tag)) {
        updateField('tags', _formData.tags.filter(t = > t !, _[...formData.tags, _tag])
      }
    }
  }), _[formData.tags, _updateField])

  // Optimized handlers with useCallback
  const handlePhoneBlur =  useCallback(() => {
    if (formData.phone) {
      const formatted =  formatJapanesePhoneNumber(formData.phone)
      updateField('phone', _formatted)
    }
  }, _[formData.phone, _updateField])

  const handlePostalCodeChange = useCallback((value:  string) => {
    // Auto-format postal code (add hyphen)
    const formatted =  value.replace(/\D/g, '')
    if (formatted.length > 3) {
      formatted =  `${formatted.slice(0, _3)}-${formatted.slice(3, _7)}`
    }
    updateField('postal_code', _formatted)
  }, _[updateField])

  const handleNewTagKeyPress = useCallback((e:  React.KeyboardEvent) => {
    if (e.key = , _[newTag, _tagOperations])

  const handleClose =  useCallback(() => {
    // Form will be reset by useEffect when isOpen changes
    onClose()
  }, _[onClose])

  const handleSubmit = useCallback(async (e:  React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    try {
      const clientData:  Omit<ClientInsert, 'salon_id'> = {
        name:  formData.name.trim(), _name_kana:  formData.name_kana.trim() || null, _phone:  formData.phone.trim() || null, _email:  formData.email.trim() || null, _birthday:  formData.birthday || null, _gender:  formData.gender || null, _postal_code:  formData.postal_code.trim() || null, _address:  formData.address.trim() || null, _notes:  formData.notes.trim() || null, _tags:  formData.tags.length > 0 ? formData.tags , _is_walk_in:  false // Default for new registrations
      }

      const newClient = await createClient(clientData)
      onSuccess(newClient)
      onClose()
    } catch (error) {
      logger.error('Client creation error, _error)
      setErrors({
        submit:  error instanceof Error 
          ? error.message 
          , _[formData, _validateForm, _createClient, _onSuccess, _onClose])

  // Memoized common tags buttons for performance
  const commonTagButtons =  useMemo(() => 
    COMMON_TAGS.map(_(tag) => (_<Button
        key={tag}
        type="button"
        variant={formData.tags.includes(tag) ? "default":  "outline"}
        size="sm"
        onClick={() => tagOperations.toggleCommonTag(tag)}
        className = "h-7 text-xs"
      >
        {tag}
      </Button>
    )), _[formData.tags, _tagOperations])

  // Memoized selected tags for performance
  const selectedTagBadges =  useMemo(() => 
    formData.tags.map(_(tag) => (_<Badge key = {tag} variant) => tagOperations.removeTag(tag)}
          className="ml-1 hover: bg-slate-300 rounded-full p-0.5"
          aria-label={`${tag}を削除`}
        >
          <X className="w-3 h-3" />
        </button>
      </Badge>
    )), _[formData.tags, _tagOperations])

  // If not open, _don't render (performance optimization)
  if (!isOpen) return null

  return (
    <Dialog open = {isOpen} onOpenChange) => updateField('name', _e.target.value)}
                  placeholder="田中 太郎"
                  className={errors.name ? 'border-red-500':  ''}
                />
                {errors.name && (
                  <p className="text-sm text-red-600">{errors.name}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="name_kana">フリガナ</Label>
                <Input
                  id="name_kana"
                  value={formData.name_kana}
                  onChange={(e) => updateField('name_kana', _e.target.value)}
                  placeholder="たなか たろう"
                  className={errors.name_kana ? 'border-red-500':  ''}
                />
                {errors.name_kana && (
                  <p className="text-sm text-red-600">{errors.name_kana}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="gender">性別</Label>
                <Select value={formData.gender} onValueChange={(value) => updateField('gender', _value)}>
                  <SelectTrigger>
                    <SelectValue placeholder = "性別を選択..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value) => updateField('birthday', _e.target.value)}
                  className={errors.birthday ? 'border-red-500':  ''}
                />
                {errors.birthday && (
                  <p className="text-sm text-red-600">{errors.birthday}</p>
                )}
              </div>
            </div>
          </div>

          <Separator />

          {/* Contact Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium flex items-center gap-2">
              <Phone className="w-4 h-4" />
              連絡先情報
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone">電話番号</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => updateField('phone', _e.target.value)}
                  onBlur={handlePhoneBlur}
                  placeholder="090-1234-5678"
                  className={errors.phone ? 'border-red-500':  ''}
                />
                {errors.phone && (
                  <p className="text-sm text-red-600">{errors.phone}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">メールアドレス</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => updateField('email', _e.target.value)}
                  placeholder="example@example.com"
                  className={errors.email ? 'border-red-500':  ''}
                />
                {errors.email && (
                  <p className="text-sm text-red-600">{errors.email}</p>
                )}
              </div>
            </div>
          </div>

          <Separator />

          {/* Address Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              住所情報
            </h3>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="postal_code">郵便番号</Label>
                <Input
                  id="postal_code"
                  value={formData.postal_code}
                  onChange={(e) => handlePostalCodeChange(e.target.value)}
                  placeholder="123-4567"
                  maxLength={8}
                  className={errors.postal_code ? 'border-red-500':  ''}
                />
                {errors.postal_code && (
                  <p className="text-sm text-red-600">{errors.postal_code}</p>
                )}
              </div>

              <div className="col-span-2 space-y-2">
                <Label htmlFor="address">住所</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => updateField('address', _e.target.value)}
                  placeholder = "東京都渋谷区..."
                />
              </div>
            </div>
          </div>

          <Separator />

          {/* Tags and Notes */}
          <div className) => setNewTag(e.target.value)}
                  placeholder = "新しいタグを入力..."
                  onKeyPress) => tagOperations.addTag(newTag)}>
                  追加
                </Button>
              </div>
            </div>

            {/* Selected Tags */}
            {formData.tags.length > 0 && (
              <div className = "space-y-2">
                <Label>選択されたタグ</Label>
                <div className) => updateField('notes', _e.target.value)}
                placeholder="アレルギー情報、好み、特記事項など..."
                rows={3}
                className={errors.notes ? 'border-red-500':  ''}
              />
              {errors.notes && (
                <p className="text-sm text-red-600">{errors.notes}</p>
              )}
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex gap-3 pt-6">
            <Button
              type="submit"
              className="flex-1"
              disabled={isCreating}
            >
              {isCreating ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  登録中...
                </>
              ) , _(prevProps, nextProps) => {
  // Optimized comparison for React.memo - prevent unnecessary re-renders
  return (
    prevProps.isOpen === nextProps.isOpen &&
    prevProps.onClose === nextProps.onClose &&
    prevProps.onSuccess === nextProps.onSuccess
  )
})

// Add display name for debugging
NewClientModal.displayName = 'NewClientModal'
// Also export as default for lazy loading
export default NewClientModal