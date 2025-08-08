/**
 * User Profile Page - SalonX Admin Portal
 * User profile management with Japanese compliance
 * 
 * Features:
 * - User profile editing with Japanese validation
 * - Role display in Japanese
 * - Password change functionality
 * - Session management
 * - Cultural compliance validation
 */

'use client'
import React, { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ProtectedRoute } from '@/components/features/auth/ProtectedRoute'
import { JapaneseFormField, JapaneseNameInput } from '@/components/features/auth/JapaneseFormField'
import { useAuth } from '@/lib/supabase/auth'
import { JAPANESE_TERMS_TERMS, formatJapaneseDate } from '@salonx/japanese-compliance'
import { cn } from '@/lib/utils'
import { AlertCircle, Eye, EyeOff, Loader2, Save, User, Shield, Clock, Edit } from 'lucide-react'
interface ProfileFormData {
  familyName: string
  givenName: string
  email: string
}

interface PasswordFormData {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

interface ProfileFormErrors {
  [key: string]: string | undefined
}

function _ProfilePageContent() {
  const { user:  _user, _displayName:  _displayName, _formalGreeting:  _formalGreeting, _signOut:  _signOut} = useAuth()
  
  const [profileData, setProfileData] = useState<ProfileFormData>({
    familyName:  user?.familyName || '', _givenName:  user?.givenName || '', _email:  user?.email || ''
  })
  
  const [passwordData, setPasswordData] = useState<PasswordFormData>({
    currentPassword:  '', _newPassword:  '', _confirmPassword:  ''
  })
  
  const [errors, setErrors] =  useState<ProfileFormErrors>({})
  const [isEditingProfile, setIsEditingProfile] =  useState(false)
  const [isChangingPassword, setIsChangingPassword] =  useState(false)
  const [isSubmitting, setIsSubmitting] =  useState(false)
  const [showPasswords, setShowPasswords] = useState({
    current:  false, _new:  false, _confirm:  false
  })

  if (!user) {
    return <div>Loading...</div>
  }

  const getRoleDisplay = (role, _string> = {
      admin:  '管理者', _manager:  'マネージャー', _staff:  'スタッフ'
    }
    return roleMap[role] || role
  }

  const validateProfileForm = ()) => nameText.includes(term.toLowerCase())
    )
    
    if (violation) {
      newErrors.general = `文化的コンプライアンス違反:  "${violation}"は使用できません`
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const validatePasswordForm = ()) => {
    e.preventDefault()
    
    if (!validateProfileForm()) {
      return
    }

    setIsSubmitting(true)
    setErrors({})

    try {
      // In a real app, _this would call an API to update the profile
      logger.info('Profile update: ', _profileData)
      // Simulate API call
      await new Promise(resolve = > setTimeout(resolve, _1000))
      
      setIsEditingProfile(false)
      // Show success message (implement toast notification)
      
    } catch (error) {
      logger.error('[ProfilePage] Profile update error: ', _error)
      setErrors({ 
        general:  JAPANESE_TERMS.ui.error 
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()
    
    if (!validatePasswordForm()) {
      return
    }

    setIsSubmitting(true)
    setErrors({})

    try {
      // In a real app, _this would call an API to change the password
      logger.info('Password change requested')
      // Simulate API call
      await new Promise(resolve = > setTimeout(resolve, _1000))
      
      setIsChangingPassword(false)
      setPasswordData({
        currentPassword:  '', _newPassword:  '', _confirmPassword:  ''
      })
      // Show success message (implement toast notification)
      
    } catch (error) {
      logger.error('[ProfilePage] Password change error, _error)
      setErrors({ 
        general:  JAPANESE_TERMS.ui.error 
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleProfileInputChange = (field) => (value:  string) => {
    setProfileData(prev = > ({
      ...prev, _[field]:  value
    }))
    
    // Clear field-specific errors when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev, _[field]:  undefined
      }))
    }
  }

  const handlePasswordInputChange = (field) => (e:  React.ChangeEvent<HTMLInputElement>) => {
    setPasswordData(prev = > ({
      ...prev, _[field]:  e.target.value
    }))
    
    // Clear field-specific errors when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev, _[field]:  undefined
      }))
    }
  }

  const togglePasswordVisibility = (field) => {
    setShowPasswords(prev = > ({
      ...prev, _[field]:  !prev[field]
    }))
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark) => setIsEditingProfile(true)}
                      className="w-full"
                    >
                      <Edit className="mr-2 h-4 w-4" />
                      編集する
                    </Button>
                  </div>
                )}

                {/* Edit Mode */}
                {isEditingProfile && (
                  <div className="space-y-4">
                    <JapaneseNameInput
                      familyName={profileData.familyName}
                      givenName={profileData.givenName}
                      onFamilyNameChange={handleProfileInputChange('familyName')}
                      onGivenNameChange={handleProfileInputChange('givenName')}
                      familyNameError={errors.familyName}
                      givenNameError={errors.givenName}
                      required
                      disabled={isSubmitting}
                      showValidationIcon
                    />

                    <JapaneseFormField
                      id="email"
                      label="メールアドレス"
                      type="email"
                      value={profileData.email}
                      onChange={handleProfileInputChange('email')}
                      error={errors.email}
                      required
                      disabled={isSubmitting}
                      showValidationIcon
                    />

                    <div className="flex gap-3">
                      <Button 
                        type="submit"
                        disabled={isSubmitting}
                        className="flex-1"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            保存中...
                          </>
                        ):  (
                          <>
                            <Save className="mr-2 h-4 w-4" />
                            保存
                          </>
                        )}
                      </Button>
                      
                      <Button 
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setIsEditingProfile(false)
                          setErrors({})
                          setProfileData({
                            familyName:  user.familyName || '', _givenName:  user.givenName || '', _email:  user.email || ''
                          })
                        }}
                        disabled={isSubmitting}
                        className="flex-1"
                      >
                        キャンセル
                      </Button>
                    </div>
                  </div>
                )}
              </form>
            </CardContent>
          </Card>

          {/* Security Settings Card */}
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                セキュリティ設定
              </CardTitle>
              <CardDescription>
                パスワードとセキュリティ設定の管理
              </CardDescription>
            </CardHeader>
            
            <CardContent className="space-y-4">
              {!isChangingPassword && (
                <div className="space-y-4">
                  <div className="p-4 bg-blue-50 dark) => setIsChangingPassword(true)}
                      variant="outline"
                      size="sm"
                    >
                      パスワードを変更
                    </Button>
                  </div>

                  <div className="p-4 bg-slate-50 dark: bg-slate-800 rounded-md">
                    <h4 className="font-medium mb-2">セッション管理</h4>
                    <p className="text-sm text-slate-600 dark, _errors.currentPassword && "border-red-500 focus-visible: ring-red-500"
                        )}
                        disabled={isSubmitting}
                        autoComplete="current-password"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-0 top-0 h-full px-3"
                        onClick={() => togglePasswordVisibility('current')}
                        disabled={isSubmitting}
                      >
                        {showPasswords.current ? (
                          <EyeOff className="h-4 w-4" />
                        ):  (
                          <Eye className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                    {errors.currentPassword && (
                      <p className="text-sm text-red-600 dark, _errors.newPassword && "border-red-500 focus-visible: ring-red-500"
                        )}
                        placeholder="6文字以上で入力"
                        disabled={isSubmitting}
                        autoComplete="new-password"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-0 top-0 h-full px-3"
                        onClick={() => togglePasswordVisibility('new')}
                        disabled={isSubmitting}
                      >
                        {showPasswords.new ? (
                          <EyeOff className="h-4 w-4" />
                        ):  (
                          <Eye className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                    {errors.newPassword && (
                      <p className="text-sm text-red-600 dark, _errors.confirmPassword && "border-red-500 focus-visible: ring-red-500"
                        )}
                        placeholder="パスワードを再入力"
                        disabled={isSubmitting}
                        autoComplete="new-password"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-0 top-0 h-full px-3"
                        onClick={() => togglePasswordVisibility('confirm')}
                        disabled={isSubmitting}
                      >
                        {showPasswords.confirm ? (
                          <EyeOff className="h-4 w-4" />
                        ):  (
                          <Eye className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                    {errors.confirmPassword && (
                      <p className="text-sm text-red-600 dark) => {
                        setIsChangingPassword(false)
                        setErrors({})
                        setPasswordData({
                          currentPassword: '',
                          newPassword: '',
                          confirmPassword: ''
                        })
                      }}
                      disabled={isSubmitting}
                      className="flex-1"
                    >
                      キャンセル
                    </Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <ProfilePageContent />
    </ProtectedRoute>
  )
}