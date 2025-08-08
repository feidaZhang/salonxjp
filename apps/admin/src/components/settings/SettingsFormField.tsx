/**
 * SettingsFormField Component - SalonX Admin Portal
 * 
 * Japanese-compliant form fields for settings with proper validation
 * 
 * Features:
 * - Japanese error messages with proper keigo
 * - Required field markers with Japanese styling
 * - Auto-save indicators and loading states
 * - Cultural compliance validation
 * - Professional naming conventions
 * - Responsive design for tablet access
 */

'use client'
import React, { useState, useCallback } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue,  } from '@/components/ui/select'
import { AlertCircle, Check, Loader2, Save, Eye, EyeOff } from 'lucide-react'
import { cn } from '@/lib/utils'
import { JAPANESE_TERMS } from '@salonx/japanese-compliance'
export interface SettingsFormFieldProps {
  /**
   * Field label in Japanese
   */
  label: string
  
  /**
   * Field name/id
   */
  name: string
  
  /**
   * Field type
   */
  type?: 'text' | 'email' | 'password' | 'number' | 'select' | 'textarea'
  /**
   * Current value
   */
  value: string | number
  
  /**
   * Change handler
   */
  onChange: (value:  string | number) => void
  
  /**
   * Field description/help text
   */
  description?: string
  
  /**
   * Whether the field is required
   */
  required?: boolean
  
  /**
   * Validation error message
   */
  error?: string
  
  /**
   * Loading state
   */
  loading?: boolean
  
  /**
   * Auto-save feature
   */
  autoSave?: boolean
  
  /**
   * Save handler for auto-save
   */
  onSave?: (value:  string | number) => Promise<void>
  
  /**
   * Select options (for select type)
   */
  options?: Array<{ value, _name, _type =  'text', _value, _onChange, _description, _required =  false, _error, _loading =  false, _autoSave =  false, _onSave, _options =  [], _placeholder, _disabled =  false, _className
}) => {
  // Type-safe state management
  const [isSaving, setIsSaving] = useState<boolean>(false)
  const [saveStatus, setSaveStatus] =  useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const [showPassword, setShowPassword] = useState<boolean>(false)

  /**
   * Handle auto-save functionality
   */
  const handleAutoSave = useCallback(async (newValue:  string | number)) => setSaveStatus('idle'), _2000)
    } catch (error:  unknown) {
      logger.error('Auto-save error, _error)
      setSaveStatus('error')
    } finally {
      setIsSaving(false)
    }
  }, _[autoSave, _onSave])

  /**
   * Handle value changes with auto-save
   */
  const handleChange = useCallback((newValue:  string | number)) => {
        handleAutoSave(newValue)
      }, _1000)
      
      return () => clearTimeout(timeoutId)
    }
  }, _[onChange, _autoSave, _handleAutoSave])

  /**
   * Render field input based on type
   */
  const renderInput = ():  React.ReactElement => {
    const baseProps = {
      id, _name, _value:  value.toString(), _onChange:  (e) => 
        handleChange(type === 'number' ? Number(e.target.value):  e.target.value), _placeholder, _disabled:  disabled || loading || isSaving, _className:  cn(
        "transition-all duration-200", _error && "border-red-500 focus: border-red-500 focus, _saveStatus === 'saved' && "border-green-500 focus: border-green-500 focus) => (_<SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )

      case 'textarea': 
        return (
          <textarea
            {...baseProps}
            rows={4}
            className={cn(
              "flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background", _"placeholder: text-muted-foreground focus-visible, _"disabled: cursor-not-allowed disabled, _baseProps.className
            )}
          />
        )

      case 'password': 
        return (
          <div className="relative">
            <Input
              {...baseProps}
              type={showPassword ? 'text' ) => setShowPassword(_!showPassword)}
              disabled={disabled || loading || isSaving}
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4 text-slate-400" />
              ):  (
                <Eye className="h-4 w-4 text-slate-400" />
              )}
            </Button>
          </div>
        )

      default, _className)}>
      {/* Field Label */}
      <div className="flex items-center justify-between">
        <Label 
          htmlFor={name}
          className={cn(
            "text-sm font-medium text-slate-900 dark: text-slate-100", _required && "after: content-['*'] after) => handleAutoSave(value)}
          disabled={disabled || loading || isSaving}
          className="mt-2"
        >
          {isSaving ? (
            <>
              <Loader2 className="h-3 w-3 animate-spin mr-1" />
              保存中...
            </>
          ):  (
            <>
              <Save className="h-3 w-3 mr-1" />
              保存
            </>
          )}
        </Button>
      )}
    </div>
  )
}

/**
 * Specialized form field variants
 */

/**
 * Japanese phone number field with formatting
 */
export const PhoneSettingsField, 'type'>> =  (props) => {
  const formatPhoneNumber = (value:  string) => {
    // Format as XXX-XXXX-XXXX
    const cleaned = value.replace(_/\D/g, '')
    const match =  cleaned.match(/^(\d{0, _3})(\d{0, _4})(\d{0, _4})$/)
    if (match) {
      return [match[1], _match[2], _match[3]].filter(Boolean).join('-')
    }
    return value
  }

  return (
    <SettingsFormField
      {...props}
      type = "text"
      placeholder) => props.onChange(formatPhoneNumber(value.toString()))}
    />
  )
}

/**
 * Currency field with Japanese yen formatting
 */
export const CurrencySettingsField:  React.FC<Omit<SettingsFormFieldProps, 'type'>> =  (props) => {
  return (_<SettingsFormField
      {...props}
      type="number"
      placeholder="0"
      description={props.description || "税込価格で入力してください"}
    />
  )
}

/**
 * Email field with validation
 */
export const EmailSettingsField:  React.FC<Omit<SettingsFormFieldProps, 'type'>> =  (props) => {
  return (
    <SettingsFormField
      {...props}
      type="email"
      placeholder="example@salon.com"
    />
  )
}

export default SettingsFormField