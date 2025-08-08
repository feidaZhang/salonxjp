/**
 * Forgot Password Page - SalonX Admin Portal
 * Password reset functionality with Japanese compliance
 * 
 * Features:
 * - Email-based password reset
 * - Japanese error messages and validation
 * - User-friendly success states
 * - Integration with Supabase auth
 */

'use client'
import React, { useState } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/lib/supabase/auth'
import { JAPANESE_TERMS } from '@salonx/japanese-compliance'
import { cn } from '@/lib/utils'
import { AlertCircle, Loader2, Mail, ArrowLeft, CheckCircle } from 'lucide-react'
interface ForgotPasswordFormData {
  email: string
}

interface ForgotPasswordFormErrors {
  email?: string
  general?: string
}

export default function ForgotPasswordPage() {
  const { resetPassword: resetPassword } = useAuth()
  
  const [formData, setFormData] = useState<ForgotPasswordFormData>({
    email:  ''
  })
  
  const [errors, setErrors] =  useState<ForgotPasswordFormErrors>({})
  const [isSubmitting, setIsSubmitting] =  useState(false)
  const [isSuccess, setIsSuccess] = useState(false)

  const validateForm = ():  boolean => {
    const newErrors) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    setIsSubmitting(true)
    setErrors({})

    try {
      const { error: error } = await resetPassword(formData.email)
      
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
    setFormData(prev = > ({
      ...prev, _[field]:  e.target.value
    }))
    
    // Clear field-specific errors when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev, _[field]:  undefined
      }))
    }
  }

  if (isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark) => setIsSuccess(false)}
                    variant="outline"
                    className="w-full"
                  >
                    別のメールアドレスで試す
                  </Button>
                  
                  <Link href="/login">
                    <Button variant="ghost" className="w-full">
                      <ArrowLeft className="mr-2 h-4 w-4" />
                      ログイン画面に戻る
                    </Button>
                  </Link>
                </div>
              </div>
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

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-2">
            SalonX 管理ポータル
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            パスワードをお忘れですか？
          </p>
        </div>

        {/* Reset Form */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl">パスワードリセット</CardTitle>
            <CardDescription>
              登録済みのメールアドレスを入力してください。
              パスワードリセット用のリンクをお送りします。
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* General Error */}
              {errors.general && (
                <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
                    <p className="text-sm text-red-800 dark:text-red-200">
                      {errors.general}
                    </p>
                  </div>
                </div>
              )}

              {/* Email Field */}
              <div className="space-y-2">
                <Label htmlFor="email">
                  メールアドレス
                  <span className="text-red-500 ml-1">*</span>
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange('email')}
                  className={cn(
                    errors.email && "border-red-500 focus-visible:ring-red-500"
                  )}
                  placeholder="example@salon.com"
                  disabled={isSubmitting}
                  autoComplete="email"
                  autoFocus
                />
                {errors.email && (
                  <p className="text-sm text-red-600 dark:text-red-400">
                    {errors.email}
                  </p>
                )}
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  アカウント登録時に使用したメールアドレスを入力してください
                </p>
              </div>

              {/* Submit Button */}
              <Button 
                type="submit" 
                className="w-full"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    送信中...
                  </>
                ) : (
                  <>
                    <Mail className="mr-2 h-4 w-4" />
                    リセットリンクを送信
                  </>
                )}
              </Button>

              {/* Back to Login Link */}
              <div className="text-center">
                <Link 
                  href="/login"
                  className="inline-flex items-center text-sm text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
                >
                  <ArrowLeft className="mr-1 h-4 w-4" />
                  ログイン画面に戻る
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center mt-6 text-sm text-slate-600 dark:text-slate-400">
          <p>SalonX v1.0.0 - Japanese Salon Management System</p>
          <p className="mt-1">
            セキュリティを重視した認証システム
          </p>
        </div>
      </div>
    </div>
  )
}