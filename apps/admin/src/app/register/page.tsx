/**
 * Registration Page - SalonX Admin Portal
 * New salon owner registration with Japanese compliance
 * 
 * Features:
 * - Salon setup during registration
 * - Japanese cultural compliance validation
 * - Multi-step registration process
 * - Owner account creation with admin privileges
 * - Japanese form validation
 */

'use client'
import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/lib/supabase/auth'
import { JAPANESE_TERMS, isValidJapanesePhone } from '@salonx/japanese-compliance'
import { cn } from '@/lib/utils'
import { AlertCircle, Eye, EyeOff, Loader2, Check, ChevronLeft, ChevronRight } from 'lucide-react'

interface RegisterFormData {
  // User information
  email: string
  password: string
  confirmPassword: string
  familyName: string
  givenName: string
  
  // Salon information
  salonName: string
  salonPhone: string
  salonAddress: string
  
  // Agreement
  agreedToTerms: boolean
}

interface RegisterFormErrors {
  [key: string]: string | undefined
}

export default function RegisterPage() {
  const router = useRouter()
  const { signUp } = useAuth()
  
  const [formData, setFormData] = useState<RegisterFormData>({
    email: '',
    password: '',
    confirmPassword: '',
    familyName: '',
    givenName: '',
    salonName: '',
    salonPhone: '',
    salonAddress: '',
    agreedToTerms: false
  })
  
  const [errors, setErrors] = useState<RegisterFormErrors>({})
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [step, setStep] = useState<'user' | 'salon' | 'terms'>('user')

  const validateUserStep = (): boolean => {
    const newErrors: RegisterFormErrors = {}
    
    // Email validation
    if (!formData.email) {
      newErrors.email = 'メールアドレスを入力してください'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = '有効なメールアドレスを入力してください'
    }
    
    // Password validation
    if (!formData.password) {
      newErrors.password = 'パスワードを入力してください'
    } else if (formData.password.length < 8) {
      newErrors.password = 'パスワードは8文字以上で入力してください'
    }
    
    // Confirm password validation
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'パスワードを再入力してください'
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'パスワードが一致しません'
    }
    
    // Name validation
    if (!formData.familyName) {
      newErrors.familyName = '姓を入力してください'
    }
    
    if (!formData.givenName) {
      newErrors.givenName = '名を入力してください'
    }
    
    // Cultural compliance check for forbidden terms
    const nameText = `${formData.familyName} ${formData.givenName}`.toLowerCase()
    const forbiddenTerms = ['thanos', 'stark', 'rogers', 'romanoff', 'banner', 'barton']
    const violation = forbiddenTerms.find(term => nameText.includes(term.toLowerCase()))
    
    if (violation) {
      newErrors.general = `文化的コンプライアンス違反: "${violation}"は使用できません`
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const validateSalonStep = (): boolean => {
    const newErrors: RegisterFormErrors = {}
    
    // Salon name validation
    if (!formData.salonName) {
      newErrors.salonName = 'サロン名を入力してください'
    }
    
    // Phone validation
    if (!formData.salonPhone) {
      newErrors.salonPhone = '電話番号を入力してください'
    } else if (!isValidJapanesePhone(formData.salonPhone)) {
      newErrors.salonPhone = '有効な日本の電話番号を入力してください（例: 090-1234-5678）'
    }
    
    // Address validation
    if (!formData.salonAddress) {
      newErrors.salonAddress = '住所を入力してください'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const validateTermsStep = (): boolean => {
    const newErrors: RegisterFormErrors = {}
    
    if (!formData.agreedToTerms) {
      newErrors.agreedToTerms = '利用規約に同意してください'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleNext = () => {
    let isValid = false
    
    switch (step) {
      case 'user':
        isValid = validateUserStep()
        if (isValid) setStep('salon')
        break
      case 'salon':
        isValid = validateSalonStep()
        if (isValid) setStep('terms')
        break
      case 'terms':
        handleSubmit()
        break
    }
  }

  const handleBack = () => {
    setErrors({})
    switch (step) {
      case 'salon':
        setStep('user')
        break
      case 'terms':
        setStep('salon')
        break
    }
  }

  const handleSubmit = async () => {
    if (!validateTermsStep()) {
      return
    }

    setIsSubmitting(true)
    setErrors({})

    try {
      // Generate salon ID
      const salonId = `salon_${Date.now()}`
      
      const { error } = await signUp(
        formData.email,
        formData.password,
        {
          familyName: formData.familyName,
          givenName: formData.givenName,
          salonId: salonId,
          role: 'owner'
        }
      )
      
      if (error) {
        setErrors({ general: error.message })
      } else {
        // Success - redirect to dashboard
        router.push('/dashboard?welcome=true')
      }
    } catch (error) {
      console.error('[RegisterPage] Unexpected error:', error)
      setErrors({ 
        general: JAPANESE_TERMS.ui.error 
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleInputChange = (field: keyof RegisterFormData) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
    
    // Clear field-specific errors when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: undefined
      }))
    }
  }

  const getStepTitle = () => {
    switch (step) {
      case 'user':
        return 'アカウント情報'
      case 'salon':
        return 'サロン情報'
      case 'terms':
        return '利用規約'
    }
  }

  const getStepDescription = () => {
    switch (step) {
      case 'user':
        return 'オーナーアカウントを作成します'
      case 'salon':
        return 'サロンの基本情報を入力してください'
      case 'terms':
        return '利用規約をご確認ください'
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 p-4">
      <Card className="w-full max-w-lg">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center">
            SalonX 新規登録
          </CardTitle>
          <CardDescription className="text-center">
            {getStepDescription()}
          </CardDescription>
          
          {/* Step indicator */}
          <div className="flex justify-center items-center gap-2 pt-4">
            <div className={cn(
              "w-8 h-8 rounded-full flex items-center justify-center text-sm",
              step === 'user' ? "bg-primary text-primary-foreground" : "bg-slate-200 dark:bg-slate-700"
            )}>
              1
            </div>
            <div className="w-12 h-0.5 bg-slate-200 dark:bg-slate-700" />
            <div className={cn(
              "w-8 h-8 rounded-full flex items-center justify-center text-sm",
              step === 'salon' ? "bg-primary text-primary-foreground" : "bg-slate-200 dark:bg-slate-700"
            )}>
              2
            </div>
            <div className="w-12 h-0.5 bg-slate-200 dark:bg-slate-700" />
            <div className={cn(
              "w-8 h-8 rounded-full flex items-center justify-center text-sm",
              step === 'terms' ? "bg-primary text-primary-foreground" : "bg-slate-200 dark:bg-slate-700"
            )}>
              3
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
            {errors.general && (
              <div className="flex items-center gap-2 p-3 text-sm text-red-600 bg-red-50 rounded-md">
                <AlertCircle className="h-4 w-4" />
                {errors.general}
              </div>
            )}
            
            {/* User Step */}
            {step === 'user' && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="familyName">姓</Label>
                    <Input
                      id="familyName"
                      value={formData.familyName}
                      onChange={handleInputChange('familyName')}
                      className={cn(
                        errors.familyName && "border-red-500 focus-visible:ring-red-500"
                      )}
                      placeholder="田中"
                      disabled={isSubmitting}
                    />
                    {errors.familyName && (
                      <p className="text-sm text-red-600">{errors.familyName}</p>
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="givenName">名</Label>
                    <Input
                      id="givenName"
                      value={formData.givenName}
                      onChange={handleInputChange('givenName')}
                      className={cn(
                        errors.givenName && "border-red-500 focus-visible:ring-red-500"
                      )}
                      placeholder="太郎"
                      disabled={isSubmitting}
                    />
                    {errors.givenName && (
                      <p className="text-sm text-red-600">{errors.givenName}</p>
                    )}
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="email">メールアドレス</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange('email')}
                    className={cn(
                      errors.email && "border-red-500 focus-visible:ring-red-500"
                    )}
                    placeholder="email@example.com"
                    disabled={isSubmitting}
                    autoComplete="email"
                  />
                  {errors.email && (
                    <p className="text-sm text-red-600">{errors.email}</p>
                  )}
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="password">パスワード</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={formData.password}
                      onChange={handleInputChange('password')}
                      className={cn(
                        errors.password && "border-red-500 focus-visible:ring-red-500",
                        "pr-10"
                      )}
                      placeholder="8文字以上で入力"
                      disabled={isSubmitting}
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700"
                      tabIndex={-1}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-sm text-red-600">{errors.password}</p>
                  )}
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">パスワード（確認）</Label>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      value={formData.confirmPassword}
                      onChange={handleInputChange('confirmPassword')}
                      className={cn(
                        errors.confirmPassword && "border-red-500 focus-visible:ring-red-500",
                        "pr-10"
                      )}
                      placeholder="パスワードを再入力"
                      disabled={isSubmitting}
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700"
                      tabIndex={-1}
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="text-sm text-red-600">{errors.confirmPassword}</p>
                  )}
                </div>
              </>
            )}
            
            {/* Salon Step */}
            {step === 'salon' && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="salonName">サロン名</Label>
                  <Input
                    id="salonName"
                    value={formData.salonName}
                    onChange={handleInputChange('salonName')}
                    className={cn(
                      errors.salonName && "border-red-500 focus-visible:ring-red-500"
                    )}
                    placeholder="ビューティーサロン東京"
                    disabled={isSubmitting}
                  />
                  {errors.salonName && (
                    <p className="text-sm text-red-600">{errors.salonName}</p>
                  )}
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="salonPhone">電話番号</Label>
                  <Input
                    id="salonPhone"
                    value={formData.salonPhone}
                    onChange={handleInputChange('salonPhone')}
                    className={cn(
                      errors.salonPhone && "border-red-500 focus-visible:ring-red-500"
                    )}
                    placeholder="090-1234-5678"
                    disabled={isSubmitting}
                    autoComplete="tel"
                  />
                  {errors.salonPhone && (
                    <p className="text-sm text-red-600">{errors.salonPhone}</p>
                  )}
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="salonAddress">住所</Label>
                  <Input
                    id="salonAddress"
                    value={formData.salonAddress}
                    onChange={handleInputChange('salonAddress')}
                    className={cn(
                      errors.salonAddress && "border-red-500 focus-visible:ring-red-500"
                    )}
                    placeholder="東京都渋谷区..."
                    disabled={isSubmitting}
                    autoComplete="street-address"
                  />
                  {errors.salonAddress && (
                    <p className="text-sm text-red-600">{errors.salonAddress}</p>
                  )}
                </div>
              </>
            )}
            
            {/* Terms Step */}
            {step === 'terms' && (
              <>
                <div className="space-y-4 p-4 bg-slate-50 dark:bg-slate-800 rounded-md max-h-64 overflow-y-auto">
                  <h3 className="font-semibold">利用規約</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    SalonX管理システムの利用規約に同意していただく必要があります。
                  </p>
                  <ul className="text-sm text-slate-600 dark:text-slate-400 space-y-2">
                    <li>• マルチテナント環境でのデータ保護</li>
                    <li>• お客様情報の適切な管理</li>
                    <li>• 日本の個人情報保護法の遵守</li>
                    <li>• システムの適正利用</li>
                  </ul>
                </div>
                
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="agreedToTerms"
                    checked={formData.agreedToTerms}
                    onChange={handleInputChange('agreedToTerms')}
                    className="rounded border-slate-300"
                    disabled={isSubmitting}
                  />
                  <Label 
                    htmlFor="agreedToTerms" 
                    className="text-sm font-normal cursor-pointer"
                  >
                    利用規約に同意します
                  </Label>
                </div>
                {errors.agreedToTerms && (
                  <p className="text-sm text-red-600">{errors.agreedToTerms}</p>
                )}
              </>
            )}
            
            {/* Navigation buttons */}
            <div className="flex justify-between gap-4">
              {step !== 'user' && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleBack}
                  disabled={isSubmitting}
                  className="w-full"
                >
                  <ChevronLeft className="mr-2 h-4 w-4" />
                  戻る
                </Button>
              )}
              
              <Button
                type="button"
                onClick={handleNext}
                disabled={isSubmitting}
                className="w-full"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    処理中...
                  </>
                ) : step === 'terms' ? (
                  <>
                    <Check className="mr-2 h-4 w-4" />
                    登録する
                  </>
                ) : (
                  <>
                    次へ
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </div>
            
            {step === 'user' && (
              <div className="text-center">
                <Link
                  href="/login"
                  className="text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                >
                  すでにアカウントをお持ちですか？ログイン
                </Link>
              </div>
            )}
          </form>
        </CardContent>
      </Card>

      {/* Footer */}
      <div className="text-center mt-6 text-sm text-slate-600 dark:text-slate-400">
        <p>SalonX v1.0.0 - Japanese Salon Management System</p>
        <p className="mt-1">
          Performance Target: Page Load &lt; 2s
        </p>
      </div>
    </div>
  )
}