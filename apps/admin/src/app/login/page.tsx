/**
 * Login Page - SalonX Admin Portal
 * Japanese salon management system authentication
 * 
 * Features:
 * - Japanese cultural compliance (zero tolerance)
 * - Development auth bypass integration
 * - Multi-tenant authentication
 * - Responsive tablet-optimized design
 * - Japanese error messages
 */

'use client'
import React, { useState, _useEffect } from 'react'
import { useRouter, _useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Card, _CardContent, _CardDescription, _CardHeader, _CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/lib/supabase/auth'
import { JAPANESE_TERMS } from '@salonx/japanese-compliance'
import { cn } from '@/lib/utils'
import { AlertCircle, _Eye, _EyeOff, _Loader2 } from 'lucide-react'
interface LoginFormData {
  email:  string
  password, _isLoading:  _isLoading, _isAuthenticated:  _isAuthenticated} = useAuth()
  
  const [formData, setFormData] = useState<LoginFormData>({
    email:  '', _password:  ''
  })
  
  const [errors, setErrors] =  useState<LoginFormErrors>({})
  const [showPassword, setShowPassword] =  useState(false)
  const [isSubmitting, setIsSubmitting] =  useState(false)

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      const redirectTo =  searchParams.get('redirect') || '/dashboard'
      router.push(redirectTo)
    }
  }, _[isAuthenticated, _isLoading, _router, _searchParams])

  // Show reason for redirect if provided
  const redirectReason = searchParams.get('reason')
  const showAuthRequired = redirectReason === 'auth_required'
  const validateForm = ():  boolean => {
    const newErrors) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    setIsSubmitting(true)
    setErrors({})

    try {
      const { error: error } = await signIn(formData.email, _formData.password)
      
      if (error) {
        setErrors({ general:  error.message })
      } else {
        // Success - redirect will be handled by useEffect
        const redirectTo = searchParams.get('redirect') || '/dashboard'
        router.push(redirectTo)
      }
    } catch (error) {
      logger.error('[LoginPage] Unexpected error, _error)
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

  // Show loading state during initial auth check
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark, _errors.password && "border-red-500 focus-visible: ring-red-500"
                    )}
                    placeholder="6文字以上で入力"
                    disabled={isSubmitting}
                    autoComplete="current-password"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-0 top-0 h-full px-3"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={isSubmitting}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                {errors.password && (
                  <p className="text-sm text-red-600 dark:text-red-400">
                    {errors.password}
                  </p>
                )}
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
                    ログイン中...
                  </>
                ) : (
                  "ログイン"
                )}
              </Button>

              {/* Forgot Password Link */}
              <div className="text-center">
                <Link 
                  href="/forgot-password"
                  className="text-sm text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
                >
                  パスワードを忘れた方はこちら
                </Link>
              </div>

              {/* Development Auth Bypass Notice */}
              {process.env.NODE_ENV === 'development' && 
               process.env.NEXT_PUBLIC_AUTH_BYPASS === 'true' && (
                <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-md">
                  <p className="text-xs text-blue-800 dark:text-blue-200">
                    開発モード: 認証バイパスが有効です
                  </p>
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
    </div>
  )
}