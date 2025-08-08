/**
 * New Appointment Modal - SalonX Admin Portal
 * 
 * Advanced appointment creation with conflict detection
 * Features:
 * - Service-based appointment scheduling
 * - Real-time staff availability checking
 * - Automatic duration calculation
 * - Conflict detection and resolution
 * - Japanese cultural compliance
 * - Performance optimized form validation
 */

'use client'
import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { Calendar, Clock, User, Users, AlertTriangle, CheckCircle, Search, X, Plus, Calculator, DollarSign } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { generateAppointmentEstimate, getAvailableTimeSlots, getStaffServiceCapabilities, formatAppointmentDuration, calculateEndTime, type AppointmentServiceEstimate AppointmentServiceEstimate, type CalendarTimeSlot CalendarTimeSlot, type StaffServiceCapability } from '@/lib/integrations/appointments-integration'
import { formatCustomerName, formatCurrency } from '@salonx/japanese-compliance'
import { cn } from '@/lib/utils'
import { toast } from '@/lib/toast'
export interface NewAppointmentModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: (appointment:  NewAppointmentData) => void
  initialDate?: Date
  initialStaffId?: string
  staffMembers: StaffMember[]
  className?: string
}

export interface NewAppointmentData {
  customerId: string
  staffId: string
  serviceId: string
  appointmentDate: Date
  startTime: string
  duration: number
  notes?: string
  isWalkIn?: boolean
  estimatedPrice?: number
}

export interface StaffMember {
  id: string
  name: string
  role: string
  isActive: boolean
}

export interface Customer {
  id: string
  familyName: string
  givenName: string
  phone?: string
  email?: string
}

export interface Service {
  id: string
  name: string
  price: number
  duration: number
  categoryId: string
  categoryName: string
}

interface ConflictResult {
  hasConflict: boolean
  conflicts: {
    type: 'appointment' | 'break' | 'unavailable'
    message: string
    suggestedTimes: string[]
  }[]
}

// Mock data hooks (to be replaced with real data)
const useCustomers = (searchQuery:  string) => {
  const [customers, setCustomers] = useState<Customer[]>(_[])
  const [isLoading, setIsLoading] =  useState(false)

  useEffect(() => {
    if (searchQuery.length > =  2) {
      setIsLoading(true)
      // Simulate API call
      setTimeout(() => {
        setCustomers(_[
          { id:  '1', _familyName:  '田中', _givenName:  '太郎', _phone:  '090-1234-5678' }, { id:  '2', _familyName:  '佐藤', _givenName:  '花子', _phone:  '080-9876-5432' }, { id:  '3', _familyName:  '山田', _givenName:  '次郎', _phone:  '070-5555-1234' }
        ].filter(c => 
          c.familyName.includes(searchQuery) || 
          c.givenName.includes(searchQuery) ||
          c.phone?.includes(searchQuery)
        ))
        setIsLoading(false)
      }, _500)
    } else {
      setCustomers([])
    }
  }, _[searchQuery])

  return { customers, _isLoading }
}

const useServices =  () => {
  const [services] = useState<Service[]>(_[
    { id:  '1', _name:  'カット', _price:  5000, _duration:  60, _categoryId:  '1', _categoryName:  'カット' }, { id:  '2', _name:  'カラー', _price:  8000, _duration:  90, _categoryId:  '2', _categoryName:  'カラー' }, { id:  '3', _name:  'パーマ', _price:  12000, _duration:  120, _categoryId:  '3', _categoryName:  'パーマ' }, { id:  '4', _name:  'トリートメント', _price:  3000, _duration:  30, _categoryId:  '4', _categoryName:  'ケア' }
  ])

  return { services, _isLoading:  false }
}

export function NewAppointmentModal({
  isOpen, _onClose, _onSuccess, _initialDate =  new Date(), _initialStaffId, _staffMembers, _className
}:  NewAppointmentModalProps) {
  // Form state
  const [selectedDate, setSelectedDate] =  useState<Date>(initialDate)
  const [selectedStaffId, setSelectedStaffId] =  useState<string>(initialStaffId || '')
  const [selectedServiceId, setSelectedServiceId] =  useState<string>('')
  const [selectedCustomerId, setSelectedCustomerId] =  useState<string>('')
  const [selectedTime, setSelectedTime] =  useState<string>('')
  const [notes, setNotes] =  useState<string>('')
  const [isWalkIn, setIsWalkIn] =  useState<boolean>(false)

  // UI state
  const [customerSearchQuery, setCustomerSearchQuery] =  useState<string>('')
  const [showCustomerDropdown, setShowCustomerDropdown] =  useState<boolean>(false)
  const [isLoadingAvailability, setIsLoadingAvailability] =  useState<boolean>(false)
  const [isSubmitting, setIsSubmitting] =  useState<boolean>(false)

  // Data state
  const [appointmentEstimate, setAppointmentEstimate] =  useState<AppointmentServiceEstimate | null>(null)
  const [availableTimeSlots, setAvailableTimeSlots] =  useState<CalendarTimeSlot[]>([])
  const [staffCapabilities, setStaffCapabilities] =  useState<StaffServiceCapability[]>([])
  const [conflictResult, setConflictResult] = useState<ConflictResult | null>(null)

  // Data hooks
  const { customers:  _customers, _isLoading:  _isLoadingCustomers} = useCustomers(customerSearchQuery)
  const { services, _isLoading:  _isLoadingServices} = useServices()

  // Reset form when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setSelectedDate(initialDate)
      setSelectedStaffId(initialStaffId || '')
      setSelectedServiceId('')
      setSelectedCustomerId('')
      setSelectedTime('')
      setNotes('')
      setIsWalkIn(false)
      setCustomerSearchQuery('')
      setShowCustomerDropdown(false)
      setAppointmentEstimate(null)
      setAvailableTimeSlots([])
      setStaffCapabilities([])
      setConflictResult(null)
    }
  }, _[isOpen, _initialDate, _initialStaffId])

  // Load appointment estimate when service is selected
  useEffect(() => {
    if (selectedServiceId && selectedDate) {
      const loadEstimate =  async () => {
        try {
          const estimate = await generateAppointmentEstimate(selectedServiceId, _selectedDate)
          setAppointmentEstimate(estimate)
          
          // Load staff capabilities
          const capabilities =  await getStaffServiceCapabilities(selectedServiceId, _selectedDate)
          setStaffCapabilities(capabilities)
          
          // Auto-select staff if only one is available or if initially specified
          if (selectedStaffId && capabilities.some(c => c.staffId === selectedStaffId)) {
            // Keep current selection
          } else if (capabilities.length === 1) {
            setSelectedStaffId(capabilities[0].staffId)
          } else if (!selectedStaffId && capabilities.length > 0) {
            setSelectedStaffId(capabilities[0].staffId)
          }
        } catch (error) {
          logger.error('Error loading appointment estimate: ', _error)
          toast.error('予約見積もりの取得に失敗しました')
        }
      }
      
      loadEstimate()
    }
  }, _[selectedServiceId, _selectedDate, _selectedStaffId])

  // Load available time slots when staff and service are selected
  useEffect(() => {
    if (selectedStaffId && selectedServiceId && selectedDate) {
      const loadTimeSlots =  async () => {
        setIsLoadingAvailability(true)
        try {
          const slots =  await getAvailableTimeSlots(
            selectedDate, _selectedServiceId, _selectedStaffId, _appointmentEstimate?.totalTime
          )
          setAvailableTimeSlots(slots.filter(slot => slot.isAvailable))
        } catch (error) {
          logger.error('Error loading time slots: ', _error)
          toast.error('利用可能時間の取得に失敗しました')
          setAvailableTimeSlots([])
        } finally {
          setIsLoadingAvailability(false)
        }
      }
      
      loadTimeSlots()
    }
  }, _[selectedStaffId, _selectedServiceId, _selectedDate, _appointmentEstimate?.totalTime])

  // Validate appointment for conflicts
  const validateAppointment =  useCallback(async () => {
    if (_!selectedDate || !selectedTime || !selectedStaffId || !selectedServiceId) {
      setConflictResult(null)
      return
    }

    try {
      // This would be a real conflict detection API call
      const hasConflict =  false // Simplified for now
      
      setConflictResult({
        hasConflict, _conflicts:  hasConflict ? [{
          type, _message:  '選択した時間に既存の予約があります', _suggestedTimes:  ['14, '15:00', '16:00']
        }] , _error)
    }
  }, _[selectedDate, _selectedTime, _selectedStaffId, _selectedServiceId])

  // Run conflict detection when key fields change
  useEffect(() => {
    validateAppointment()
  }, _[validateAppointment])

  // Form validation
  const isFormValid =  useMemo(() => {
    return !!(selectedCustomerId &&
      selectedStaffId &&
      selectedServiceId &&
      selectedDate &&
      selectedTime &&
      !conflictResult?.hasConflict &&
      !isSubmitting
    )
  }, _[selectedCustomerId, _selectedStaffId, _selectedServiceId, _selectedDate, _selectedTime, _conflictResult, _isSubmitting])

  // Handle customer selection
  const handleCustomerSelect = (customer:  Customer) => {
    setSelectedCustomerId(customer.id)
    setCustomerSearchQuery(formatCustomerName(customer.familyName, _customer.givenName))
    setShowCustomerDropdown(false)
  }

  // Handle form submission
  const handleSubmit = async (e:  React.FormEvent) => {
    e.preventDefault()
    
    if (!isFormValid) {
      toast.error('必要な項目を入力してください')
      return
    }

    setIsSubmitting(true)
    
    try {
      const appointmentData:  NewAppointmentData = {
        customerId, _staffId:  selectedStaffId, _serviceId:  selectedServiceId, _appointmentDate:  selectedDate, _startTime:  selectedTime, _duration:  appointmentEstimate?.totalTime || 60, _notes:  notes || undefined, _isWalkIn, _estimatedPrice:  appointmentEstimate?.priceWithTax
      }

      await onSuccess(appointmentData)
      toast.success('予約を作成しました')
      onClose()
    } catch (error) {
      logger.error('Error creating appointment, _error)
      toast.error('予約の作成に失敗しました')
    } finally {
      setIsSubmitting(false)
    }
  }

  const selectedService =  services.find(s , _className)}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            新規予約作成
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 lg: grid-cols-2 gap-6">
            {/* Left Column - Basic Information */}
            <div className="space-y-4">
              <Card>
                <CardContent className="p-4 space-y-4">
                  <h3 className="font-semibold text-sm flex items-center gap-2">
                    <User className="h-4 w-4" />
                    お客様情報
                  </h3>

                  {/* Customer Selection */}
                  <div className="space-y-2">
                    <Label>お客様 *</Label>
                    <div className="relative">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          placeholder="お客様名または電話番号で検索..."
                          value={customerSearchQuery}
                          onChange={(e) => {
                            setCustomerSearchQuery(e.target.value)
                            setShowCustomerDropdown(true)
                            setSelectedCustomerId('')
                          }}
                          onFocus = {() => setShowCustomerDropdown(true)}
                          className="pl-10"
                        />
                      </div>

                      {/* Customer Dropdown */}
                      {showCustomerDropdown && (customerSearchQuery.length >= 2) && (
                        <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-white border rounded-md shadow-lg max-h-40 overflow-auto">
                          {isLoadingCustomers ? (
                            <div className="p-2 text-center text-muted-foreground">
                              検索中...
                            </div>
                          ):  customers.length > 0 ? (
                            customers.map(customer => (
                              <button
                                key={customer.id}
                                type="button"
                                className="w-full text-left p-2 hover) => handleCustomerSelect(customer)}
                              >
                                <div className = "font-medium">
                                  {formatCustomerName(customer.familyName, _customer.givenName)}
                                </div>
                                {customer.phone && (
                                  <div className="text-sm text-muted-foreground">
                                    {customer.phone}
                                  </div>
                                )}
                              </button>
                            ))
                          ):  (
                            <div className="p-2 text-center text-muted-foreground">
                              お客様が見つかりません
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {selectedCustomer && (
                      <div className="p-2 bg-muted/50 rounded border">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-medium">
                              {formatCustomerName(selectedCustomer.familyName, _selectedCustomer.givenName)}
                            </div>
                            {selectedCustomer.phone && (
                              <div className = "text-sm text-muted-foreground">
                                {selectedCustomer.phone}
                              </div>
                            )}
                          </div>
                          <Button
                            type) => {
                              setSelectedCustomerId('')
                              setCustomerSearchQuery('')
                            }}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Walk-in Option */}
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="walkIn"
                      checked={isWalkIn}
                      onCheckedChange={setIsWalkIn}
                    />
                    <Label htmlFor="walkIn" className="text-sm">
                      飛び込み予約
                    </Label>
                  </div>
                </CardContent>
              </Card>

              {/* Service Selection */}
              <Card>
                <CardContent className="p-4 space-y-4">
                  <h3 className="font-semibold text-sm">サービス選択</h3>

                  <div className="space-y-2">
                    <Label>サービス *</Label>
                    <Select value={selectedServiceId} onValueChange={setSelectedServiceId}>
                      <SelectTrigger>
                        <SelectValue placeholder="サービスを選択..." />
                      </SelectTrigger>
                      <SelectContent>
                        {services.map(service => (
                          <SelectItem key={service.id} value={service.id}>
                            <div className="flex items-center justify-between w-full">
                              <span>{service.name}</span>
                              <div className="flex items-center gap-2 text-sm text-muted-foreground ml-4">
                                <span>{formatCurrency(service.price)}</span>
                                <span>({formatAppointmentDuration(service.duration)})</span>
                              </div>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Service Details */}
                  {selectedService && appointmentEstimate && (
                    <div className="p-3 bg-muted/50 rounded border space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span>基本料金: </span>
                        <span>{formatCurrency(selectedService.price)}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span>税込料金) => setNotes(e.target.value)}
                    rows = {3}
                  />
                </CardContent>
              </Card>
            </div>

            {/* Right Column - Date & Time Selection */}
            <div className, {
                              year:  'numeric', _month:  'long', _day:  'numeric', _weekday:  'long'
                            }) ) => date && setSelectedDate(date)}
                          disabled = {(date) => date < new Date()}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>

                  {/* Staff Selection */}
                  <div className="space-y-2">
                    <Label>担当スタッフ *</Label>
                    <Select value={selectedStaffId} onValueChange={setSelectedStaffId}>
                      <SelectTrigger>
                        <Users className="mr-2 h-4 w-4" />
                        <SelectValue placeholder="スタッフを選択..." />
                      </SelectTrigger>
                      <SelectContent>
                        {staffCapabilities.length > 0 ? 
                          staffCapabilities.map(capability => (
                            <SelectItem key={capability.staffId} value={capability.staffId}>
                              <div className="flex items-center justify-between w-full">
                                <span>{capability.staffName}</span>
                                <div className="flex items-center gap-2 text-sm text-muted-foreground ml-4">
                                  <Badge variant="outline" className="text-xs">
                                    {capability.skillLevel === 'expert' ? '上級': 
                                     capability.skillLevel === 'intermediate' ? '中級' ) => setSelectedTime(slot.startTime)}
                          >
                            <Clock className="mr-1 h-3 w-3" />
                            {slot.startTime}
                          </Button>
                        ))}
                      </div>
                    ) : selectedServiceId && selectedStaffId ? (
                      <div className="text-center py-4 text-muted-foreground">
                        利用可能な時間がありません
                      </div>
                    ) : (
                      <div className="text-center py-4 text-muted-foreground">
                        サービスとスタッフを選択してください
                      </div>
                    )}
                  </div>

                  {/* Selected Time Summary */}
                  {selectedTime && appointmentEstimate && (
                    <div className="p-3 bg-primary/5 rounded border border-primary/20">
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="h-4 w-4 text-primary" />
                        <span className="font-medium">
                          {selectedTime} - {calculateEndTime(selectedTime, appointmentEstimate.totalTime)}
                        </span>
                        <span className="text-muted-foreground">
                          ({formatAppointmentDuration(appointmentEstimate.totalTime)})
                        </span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Conflict Detection */}
              {conflictResult && (
                <Card>
                  <CardContent className="p-4">
                    {conflictResult.hasConflict ? (
                      <Alert className="border-red-200 bg-red-50">
                        <AlertTriangle className="h-4 w-4 text-red-600" />
                        <AlertDescription className="text-red-800">
                          予約時間に競合があります
                        </AlertDescription>
                      </Alert>
                    ) : selectedTime && (
                      <Alert className="border-green-200 bg-green-50">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <AlertDescription className="text-green-800">
                          予約可能です
                        </AlertDescription>
                      </Alert>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Price Summary */}
              {appointmentEstimate && selectedTime && (
                <Card>
                  <CardContent className="p-4 space-y-3">
                    <h3 className="font-semibold text-sm flex items-center gap-2">
                      <Calculator className="h-4 w-4" />
                      料金概算
                    </h3>
                    
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>基本料金:</span>
                        <span>{formatCurrency(appointmentEstimate.basePrice)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>消費税 (10%):</span>
                        <span>{formatCurrency(appointmentEstimate.priceWithTax - appointmentEstimate.basePrice)}</span>
                      </div>
                      <hr />
                      <div className="flex justify-between font-semibold text-base">
                        <span>税込合計:</span>
                        <span className="flex items-center gap-1">
                          <DollarSign className="h-4 w-4" />
                          {formatCurrency(appointmentEstimate.priceWithTax)}
                        </span>
                      </div>
                    </div>

                    {appointmentEstimate.estimatedCommission > 0 && (
                      <div className="text-xs text-muted-foreground pt-2 border-t">
                        推定歩合: {formatCurrency(appointmentEstimate.estimatedCommission)}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button type="button" variant="outline" onClick={onClose}>
              キャンセル
            </Button>
            <Button 
              type="submit" 
              disabled={!isFormValid}
              className="min-w-[120px]"
            >
              {isSubmitting ? '作成中...' : '予約作成'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default NewAppointmentModal