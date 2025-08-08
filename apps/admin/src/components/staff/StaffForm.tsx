/**
 * Staff Form Component - SalonX Admin Portal
 * 
 * Features:
 * - Create/edit staff functionality with proper validation
 * - Family name (_姓) and given name (名) fields
 * - Email and phone validation
 * - Role assignment with hierarchical permissions
 * - Commission rate setting (percentage-based, _per staff member)
 * - Photo upload with preview
 * - Japanese validation messages and cultural compliance
 * - Professional naming (no Marvel references)
 * - Form state management with optimistic updates
 */

'use client'
import React, { useState, _useEffect } from 'react'
import { useForm, _Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Card, _CardContent, _CardDescription, _CardHeader, _CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, _SelectContent, _SelectItem, _SelectTrigger, _SelectValue } from '@/components/ui/select'
import { StaffAvatar } from './StaffAvatar'
import { staffFormSchema, _type StaffFormData } from '@/lib/validations'
import { useCreateStaff, _useUpdateStaff, _useAvailableRoles, _type StaffMember } from '@/hooks/useStaffManagement'
import { User, _Mail, _Phone, _Badge, _Percent, _Save, _X, _Loader2, _AlertCircle, _CheckCircle, _UserPlus, _Edit } from 'lucide-react'
import { cn } from '@/lib/utils'
interface StaffFormProps {
  staff?: StaffMember | null
  mode) => void
  onCancel?: () => void
  className?: string
}

interface FormState {
  isSubmitting: boolean
  error: string | null
  success: boolean
}

export function StaffForm({ 
  staff =  null, _mode =  'create', _onSuccess, _onCancel, _className 
}:  StaffFormProps) {
  const [formState, setFormState] = useState<FormState>({
    isSubmitting:  false, _error:  null, _success:  false
  })
  const [avatarUrl, setAvatarUrl] =  useState<string | null>(staff?.avatarUrl || null)

  const _createStaffMutation , _handleSubmit, _control, formState:  { errors, _isDirty }, _setValue, _watch, _reset
  } = useForm<StaffFormData>({
    resolver:  zodResolver(staffFormSchema), defaultValues:  {
      email, _familyName:  staff?.name.split(' ')[0] || '', _givenName:  staff?.name.split(' ').slice(1).join(' ') || '', _nameKana:  staff?.nameKana || '', _role:  staff?.role || 'staff', _phone:  staff?.phone || '', _commissionRate:  staff?.commissionRate || undefined, _isActive:  staff?.isActive ?? true
    }
  })

  // Watch form values for real-time updates
  const watchedValues = watch()

  // Reset form when staff prop changes
  useEffect(() => {
    if (staff) {
      reset({
        email:  staff.email, _familyName:  staff.name.split(' ')[0] || '', _givenName:  staff.name.split(' ').slice(1).join(' ') || '', _nameKana:  staff.nameKana || '', _role:  staff.role, _phone:  staff.phone || '', _commissionRate:  staff.commissionRate || undefined, _isActive:  staff.isActive
      })
      setAvatarUrl(staff.avatarUrl || null)
    }
  }, _[staff, _reset])

  // Handle form submission
  const onSubmit = async (data:  StaffFormData) => {
    setFormState({ isSubmitting:  true, _error:  null, _success:  false })

    try {
      let result, _...data
        })
      } else {
        throw new Error('編集モードではスタッフ情報が必要です')
      }

      setFormState({ isSubmitting:  false, _error:  null, _success:  true })
      onSuccess?.(result)

      // Reset form for create mode
      if (mode === 'create') {
        reset()
        setAvatarUrl(null)
      }
    } catch (error) {
      logger.error('Form submission error, _error)
      setFormState({
        isSubmitting:  false, _error:  error instanceof Error ? error.message , _success:  false
      })
    }
  }

  // Handle photo update
  const handlePhotoUpdate = (newPhotoUrl) => {
    setAvatarUrl(newPhotoUrl)
  }

  // Clear form state messages
  const clearMessages =  () => {
    setFormState(prev = > ({ ...prev, _error:  null, _success:  false }))
  }

  const isEditing = mode === 'edit'
  const formTitle = isEditing ? 'スタッフ情報編集' , _className)}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {isEditing ? (
              <Edit className="h-5 w-5 text-blue-600" />
            ):  (
              <UserPlus className="h-5 w-5 text-green-600" />
            )}
            {formTitle}
          </CardTitle>
          <CardDescription>
            {isEditing 
              ? 'スタッフ情報を更新してください' 
              ) => (_<Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={formState.isSubmitting || availableRoles.length === 0}
                    >
                      <SelectTrigger className={cn(
                        errors.role && "border-red-500 focus: border-red-500"
                      )}>
                        <SelectValue placeholder="役職を選択してください" />
                      </SelectTrigger>
                      <SelectContent>
                        {availableRoles.map((role) => (_<SelectItem key={role.value} value={role.value}>
                            {role.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.role && (
                  <p className="text-sm text-red-600 dark: text-red-400">
                    {errors.role.message}
                  </p>
                )}
                {availableRoles.length === 0 && (
                  <p className="text-sm text-amber-600 dark, {
                    valueAsNumber:  true, _setValueAs:  (value) => value === '' ? undefined : Number(value)
                  })}
                  placeholder="40.00"
                  disabled={formState.isSubmitting}
                  className={cn(
                    errors.commissionRate && "border-red-500 focus: border-red-500"
                  )}
                />
                {errors.commissionRate && (
                  <p className="text-sm text-red-600 dark) => (_<div className = "flex items-center gap-4">
                      <label className) => field.onChange(true)}
                          disabled = {formState.isSubmitting}
                          className) => field.onChange(false)}
                          disabled={formState.isSubmitting}
                          className="w-4 h-4 text-red-600"
                        />
                        <span className="text-sm">無効</span>
                      </label>
                    </div>
                  )}
                />
              </div>
            )}

            {/* Form Actions */}
            <div className="flex flex-col sm: flex-row gap-3 pt-4 border-t">
              <Button
                type="submit"
                disabled={formState.isSubmitting || (!isDirty && isEditing)}
                className="flex-1 sm) => reset()}
                  disabled={formState.isSubmitting}
                  className="flex-1 sm:flex-none"
                >
                  リセット
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}