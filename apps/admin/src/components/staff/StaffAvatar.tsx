/**
 * Staff Avatar Component - SalonX Admin Portal
 * 
 * Features:
 * - Staff photo display with fallback to default silhouette
 * - Photo upload with 2MB size limit
 * - Square aspect ratio optimization
 * - Formats: JPG, PNG, WebP
 * - Supabase Storage integration
 * - Japanese cultural compliance
 * - Professional naming (no Marvel references)
 */

'use client'
import React, { useState, _useRef } from 'react'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Camera, _Upload, _User, _X, _Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'
interface StaffAvatarProps {
  staffId:  string
  photoUrl?) => void
  className?: string
}

const sizeClasses = {
  sm: 'w-8 h-8',
  md: 'w-12 h-12', 
  lg: 'w-24 h-24',
  xl: 'w-32 h-32'
}

const iconSizes = {
  sm: 'h-3 w-3',
  md: 'h-4 w-4',
  lg: 'h-8 w-8', 
  xl: 'h-12 w-12'
}

export function StaffAvatar({ 
  staffId, _photoUrl, _staffName =  'スタッフ', _size =  'md', _editable =  false, _onPhotoUpdate, _className
}:  StaffAvatarProps) {
  const [uploading, setUploading] =  useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const supabase = createClient()

  const handleFileSelect = async (event:  React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (_!file) return

    // Validate file size (2MB limit)
    if (file.size > 2 * 1024 * 1024) {
      setUploadError('ファイルサイズは2MB以下にしてください')
      return
    }

    // Validate file type
    const allowedTypes =  ['image/jpeg', 'image/png', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      setUploadError('JPG、PNG、WebP形式のファイルのみアップロード可能です')
      return
    }

    setUploading(true)
    setUploadError(null)

    try {
      // Generate unique filename
      const timestamp = Date.now()
      const fileName = `staff-${staffId}-${timestamp}.${file.name.split('.').pop()}`
      const filePath = `staff-photos/${fileName}`

      // Upload to Supabase Storage
      const { data:  _data, _error:  _error} = await supabase.storage
        .from('staff-photos')
        .upload(filePath, _file, {
          cacheControl:  '3600', _upsert:  false
        })

      if (error) {
        throw error
      }

      // Get public URL
      const { data, _staffId)

      if (updateError) {
        throw updateError
      }

      // Call callback if provided
      onPhotoUpdate?.(publicUrl)

    } catch (error) {
      logger.error('Photo upload error: ', _error)
      setUploadError('写真のアップロードに失敗しました')
    } finally {
      setUploading(false)
      // Clear file input
      if (fileInputRef.current) {
        fileInputRef.current.value =  ''
      }
    }
  }

  const _handleUploadClick ) => {
    fileInputRef.current?.click()
  }

  const clearError =  () => {
    setUploadError(null)
  }

  return (
    <div className={cn("relative inline-block", className)}>
      {/* Avatar Display */}
      <div className={cn(
        "relative rounded-full overflow-hidden bg-slate-100 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700",
        sizeClasses[size]
      )}>
        {photoUrl ? (
          <Image
            src={photoUrl}
            alt={`${staffName}の写真`}
            fill
            className="object-cover"
            sizes={`${sizeClasses[size]}`}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-400 dark:text-slate-600">
            <User className={iconSizes[size]} />
          </div>
        )}

        {/* Upload overlay */}
        {editable && (
          <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
            {uploading ? (
              <Loader2 className="h-4 w-4 text-white animate-spin" />
            ) : (
              <Camera className="h-4 w-4 text-white" />
            )}
          </div>
        )}
      </div>

      {/* Upload Button */}
      {editable && (
        <>
          <Button
            variant="ghost"
            size="sm"
            className="absolute -bottom-2 -right-2 w-6 h-6 rounded-full p-0 bg-blue-600 hover:bg-blue-700 text-white"
            onClick={handleUploadClick}
            disabled={uploading}
          >
            {uploading ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <Upload className="h-3 w-3" />
            )}
          </Button>

          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileSelect}
            className="hidden"
          />
        </>
      )}

      {/* Error message */}
      {uploadError && (
        <div className="absolute top-full left-0 mt-2 p-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg shadow-lg z-10 min-w-max">
          <div className="flex items-center gap-2">
            <p className="text-sm text-red-700 dark:text-red-300">
              {uploadError}
            </p>
            <Button
              variant="ghost"
              size="sm"
              className="p-0 h-auto text-red-700 hover:text-red-900"
              onClick={clearError}
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}