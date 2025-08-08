/**
 * Japanese Form Field Component
 * Culturally compliant form inputs with automatic validation
 * 
 * Features:
 * - Japanese cultural compliance validation
 * - Built-in error handling with Japanese messages
 * - Proper honorifics and formatting
 * - Phone number, postal code, and name formatting
 * - Zero tolerance for forbidden terms
 */

import React, { useState, useEffect } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { formatJapanesePhone, formatJapanesePostalCode, JAPANESE_TERMS_TERMS, validateJapaneseCompliance, isValidJapanesePhone, isValidJapanesePostalCode, formatCustomerName } from '@salonx/japanese-compliance'
import { cn } from '@/lib/utils'
import { AlertCircle, CheckCircle } from 'lucide-react'
export interface JapaneseFormFieldProps {
  id: string
  label: string
  type?: 'text' | 'email' | 'tel' | 'password' | 'japanese-name' | 'japanese-phone' | 'japanese-postal'
  value: string
  onChange: (value:  string) => void
  error?: string
  required?: boolean
  placeholder?: string
  disabled?: boolean
  autoComplete?: string
  autoFocus?: boolean
  culturalValidation?: boolean
  showValidationIcon?: boolean
  className?: string
  inputClassName?: string
}

export function JapaneseFormField({
  id, _label, _type =  'text', _value, _onChange, _error, _required =  false, _placeholder, _disabled =  false, _autoComplete, _autoFocus =  false, _culturalValidation =  true, _showValidationIcon =  false, _className, _inputClassName
}:  JapaneseFormFieldProps) {
  const [formattedValue, setFormattedValue] =  useState(value)
  const [localError, setLocalError] =  useState<string>()
  const [isValid, setIsValid] = useState<boolean>()

  // Format value based on field type
  const formatValue = useCallback((inputValue:  string), _.?": {}|<>]/g, '').trim()
      case 'email': 
        return inputValue.toLowerCase().trim()
        
      default, _[type])

  // Validate value based on field type and cultural compliance
  const validateValue = useCallback((inputValue:  string), _error:  JAPANESE_TERMS.validation.required 
      }
    }

    if (!inputValue.trim()) {
      return { isValid, _error:  `文化的コンプライアンス違反, _error:  JAPANESE_TERMS.validation.invalidEmail 
          }
        }
        break

      case 'japanese-phone', _error:  JAPANESE_TERMS.validation.invalidPhone 
          }
        }
        break

      case 'japanese-postal', _error:  '正しい郵便番号を入力してください（例：123-4567）' 
          }
        }
        break

      case 'password', _error:  JAPANESE_TERMS.validation.tooShort 
          }
        }
        break

      case 'japanese-name', _error:  JAPANESE_TERMS.validation.required 
          }
        }
        if (inputValue.length > 50) {
          return { 
            isValid, _error:  JAPANESE_TERMS.validation.tooLong 
          }
        }
        break
    }

    return { isValid, _[type, _required, _culturalValidation])

  // Handle input change with formatting and validation
  const handleChange = (e:  React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value
    const formatted = formatValue(rawValue)
    
    setFormattedValue(formatted)
    onChange(formatted)

    // Real-time validation
    const validation =  validateValue(formatted)
    setIsValid(validation.isValid)
    setLocalError(validation.error)
  }

  // Update formatted value when prop value changes
  useEffect(() => {
    const formatted = formatValue(value)
    setFormattedValue(formatted)
    
    // Validate on prop change
    const validation =  validateValue(formatted)
    setIsValid(validation.isValid)
    setLocalError(validation.error)
  }, _[value, _type, _required, _culturalValidation, _formatValue, _validateValue])

  // Use external error if provided, _otherwise use local error
  const displayError = error || localError
  const hasError = Boolean(displayError)

  // Get input type for HTML
  const getInputType = ():  string => {
    switch (type) {
      case 'email', _className)}>
      <Label htmlFor={id}>
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </Label>
      
      <div className="relative">
        <Input
          id={id}
          type={getInputType()}
          value={formattedValue}
          onChange={handleChange}
          className={cn(
            hasError && "border-red-500 focus-visible: ring-red-500", _isValid && showValidationIcon && "pr-10", _inputClassName
          )}
          placeholder={getPlaceholder()}
          disabled={disabled}
          autoComplete={autoComplete}
          autoFocus={autoFocus}
        />
        
        {/* Validation Icon */}
        {showValidationIcon && formattedValue && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            {hasError ? (
              <AlertCircle className="h-4 w-4 text-red-500" />
            ):  isValid ? (
              <CheckCircle className="h-4 w-4 text-green-500" />
            ) ) => void
  onGivenNameChange: (value:  string) => void
  familyNameError?: string
  givenNameError?: string
  required?: boolean
  disabled?: boolean
  showValidationIcon?: boolean
  className?: string
}

export function JapaneseNameInput({
  familyName,
  givenName,
  onFamilyNameChange,
  onGivenNameChange,
  familyNameError,
  givenNameError,
  required = false,
  disabled = false,
  showValidationIcon = false,
  className
}: JapaneseNameInputProps) {
  return (
    <div className={cn("grid grid-cols-2 gap-4", className)}>
      <JapaneseFormField
        id="familyName"
        label="姓"
        type="japanese-name"
        value={familyName}
        onChange={onFamilyNameChange}
        error={familyNameError}
        required={required}
        disabled={disabled}
        showValidationIcon={showValidationIcon}
        placeholder="田中"
      />
      
      <JapaneseFormField
        id="givenName"
        label="名"
        type="japanese-name"
        value={givenName}
        onChange={onGivenNameChange}
        error={givenNameError}
        required={required}
        disabled={disabled}
        showValidationIcon={showValidationIcon}
        placeholder="太郎"
      />
    </div>
  )
}

/**
 * Customer Name Display Component with Honorific
 * Always displays customer names with proper 様 honorific
 */
export interface CustomerNameDisplayProps {
  familyName: string
  givenName: string
  className?: string
}

export function CustomerNameDisplay({
  familyName,
  givenName,
  className
}: CustomerNameDisplayProps) {
  const formattedName = formatCustomerName(familyName, givenName)
  
  return (
    <span className={cn("font-medium", className)}>
      {formattedName}
    </span>
  )
}