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
import { JAPANESE_TERMS_TERMS, isValidJapanesePhone } from '@salonx/japanese-compliance'
import { cn } from '@/lib/utils'
import { AlertCircle, Eye, EyeOff, Loader2, Check } from 'lucide-react'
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
  const { signUp: signUp } = useAuth()
  
  const [formData, setFormData] = useState<RegisterFormData>({
    email:  '', _password:  '', _confirmPassword:  '', _familyName:  '', _givenName:  '', _salonName:  '', _salonPhone:  '', _salonAddress:  '', _agreedToTerms:  false
  })
  
  const [errors, setErrors] =  useState<RegisterFormErrors>({})
  const [showPassword, setShowPassword] =  useState(false)
  const [showConfirmPassword, setShowConfirmPassword] =  useState(false)
  const [isSubmitting, setIsSubmitting] =  useState(false)
  const [step, setStep] = useState<'user' | 'salon' | 'terms'>('user')
  const validateUserStep = ():  boolean => {
    const newErrors) => nameText.includes(term.toLowerCase())
    )
    
    if (violation) {
      newErrors.general = `文化的コンプライアンス違反:  "${violation}"は使用できません`
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const validateSalonStep = ()) => {
    const isValid = false
    
    switch (step) {
      case 'user': 
        isValid = validateUserStep()
        if (isValid) setStep('salon')
        break
      case 'salon') => {
    setErrors({})
    switch (step) {
      case 'salon': 
        setStep('user')
        break
      case 'terms') => {
    e.preventDefault()
    
    if (!validateTermsStep()) {
      return
    }

    setIsSubmitting(true)
    setErrors({})

    try {
      // Generate salon ID
      const salonId = `salon_${Date.now()}`
      
      const { error: error } = await signUp(
        formData.email, _formData.password, {
          familyName:  formData.familyName, _givenName:  formData.givenName, _salonId, _role:  'admin'
        }
      )
      
      if (error) {
        setErrors({ general, _error)
      setErrors({ 
        general:  JAPANESE_TERMS.ui.error 
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleInputChange = (field) => (e:  React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setFormData(prev = > ({
      ...prev, _[field]:  value
    }))
    
    // Clear field-specific errors when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev, _[field]:  undefined
      }))
    }
  }

  const getStepTitle = () => {
    switch (step) {
      case 'user': 
        return 'アカウント情報'
      case 'salon') => {
    switch (step) {
      case 'user': 
        return 'オーナーのアカウント情報を入力してください'
      case 'salon', _step === 'user' ? "text-blue-600 dark: text-blue-400" , _step === 'salon' ? "text-blue-600 dark: text-blue-400" , _step === 'terms' ? "text-blue-600 dark: text-blue-400" , _errors.password && "border-red-500 focus-visible: ring-red-500"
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
                        onClick={() => setShowPassword(_!showPassword)}
                        disabled={isSubmitting}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ):  (
                          <Eye className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                    {errors.password && (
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
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        disabled={isSubmitting}
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                    {errors.confirmPassword && (
                      <p className="text-sm text-red-600 dark:text-red-400">
                        {errors.confirmPassword}
                      </p>
                    )}
                  </div>
                </>
              )}

              {/* Salon Information Step */}
              {step === 'salon' && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="salonName">
                      サロン名
                      <span className="text-red-500 ml-1">*</span>
                    </Label>
                    <Input
                      id="salonName"
                      value={formData.salonName}
                      onChange={handleInputChange('salonName')}
                      className={cn(
                        errors.salonName && "border-red-500 focus-visible:ring-red-500"
                      )}
                      placeholder="美容室 花"
                      disabled={isSubmitting}
                    />
                    {errors.salonName && (
                      <p className="text-sm text-red-600 dark:text-red-400">
                        {errors.salonName}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="salonPhone">
                      電話番号
                      <span className="text-red-500 ml-1">*</span>
                    </Label>
                    <Input
                      id="salonPhone"
                      type="tel"
                      value={formData.salonPhone}
                      onChange={handleInputChange('salonPhone')}
                      className={cn(
                        errors.salonPhone && "border-red-500 focus-visible:ring-red-500"
                      )}
                      placeholder="03-1234-5678"
                      disabled={isSubmitting}
                    />
                    {errors.salonPhone && (
                      <p className="text-sm text-red-600 dark:text-red-400">
                        {errors.salonPhone}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="salonAddress">
                      住所
                      <span className="text-red-500 ml-1">*</span>
                    </Label>
                    <Input
                      id="salonAddress"
                      value={formData.salonAddress}
                      onChange={handleInputChange('salonAddress')}
                      className={cn(
                        errors.salonAddress && "border-red-500 focus-visible:ring-red-500"
                      )}
                      placeholder="東京都渋谷区..."
                      disabled={isSubmitting}
                    />
                    {errors.salonAddress && (
                      <p className="text-sm text-red-600 dark:text-red-400">
                        {errors.salonAddress}
                      </p>
                    )}
                  </div>
                </>
              )}

              {/* Terms Step */}
              {step === 'terms' && (
                <div className="space-y-4">
                  <div className="border rounded-lg p-4 max-h-48 overflow-y-auto bg-slate-50 dark:bg-slate-800">
                    <h4 className="font-medium mb-2">利用規約</h4>
                    <div className="text-sm text-slate-600 dark:text-slate-400 space-y-2">
                      <p>1. 本システムは日本国内のサロン管理を目的としています。</p>
                      <p>2. {JAPANESE_TERMS.customer}情報は適切に管理し、漏洩しないよう注意してください。</p>
                      <p>3. システムの利用は営業目的に限定されます。</p>
                      <p>4. データのバックアップは定期的に行われますが、データ保護は利用者の責任です。</p>
                      <p>5. 本規約に違反した場合、サービスの利用を停止することがあります。</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-2">
                    <input
                      type="checkbox"
                      id="agreedToTerms"
                      checked={formData.agreedToTerms}
                      onChange={handleInputChange('agreedToTerms')}
                      className="mt-1"
                      disabled={isSubmitting}
                    />
                    <Label 
                      htmlFor="agreedToTerms" 
                      className={cn(
                        "text-sm leading-normal cursor-pointer",
                        errors.agreedToTerms && "text-red-600 dark:text-red-400"
                      )}
                    >
                      上記の利用規約に同意します
                      <span className="text-red-500 ml-1">*</span>
                    </Label>
                  </div>
                  {errors.agreedToTerms && (
                    <p className="text-sm text-red-600 dark:text-red-400">
                      {errors.agreedToTerms}
                    </p>
                  )}
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex gap-3 pt-4">
                {step !== 'user' && (
                  <Button 
                    type="button"
                    variant="outline"
                    onClick={handlePreviousStep}
                    disabled={isSubmitting}
                    className="flex-1"
                  >
                    戻る
                  </Button>
                )}
                
                {step !== 'terms' ? (
                  <Button 
                    type="button"
                    onClick={handleNextStep}
                    disabled={isSubmitting}
                    className="flex-1"
                  >
                    次へ
                  </Button>
                ) : (
                  <Button 
                    type="submit"
                    disabled={isSubmitting || !formData.agreedToTerms}
                    className="flex-1"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        登録中...
                      </>
                    ) : (
                      "登録完了"
                    )}
                  </Button>
                )}
              </div>

              {/* Login Link */}
              <div className="text-center pt-4">
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  すでにアカウントをお持ちですか？{' '}
                  <Link 
                    href="/login"
                    className="text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
                  >
                    ログインはこちら
                  </Link>
                </p>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center mt-6 text-sm text-slate-600 dark:text-slate-400">
          <p>SalonX v1.0.0 - Japanese Salon Management System</p>
        </div>
      </div>
    </div>
  )
}