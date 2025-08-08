/**
 * Client Profile Modal Component
 * 
 * Comprehensive client profile display and management interface
 * Provides complete client information, service history, photos, and notes
 * 
 * Features:
 * - Complete client profile view with all details
 * - Service history with appointments and transactions
 * - Photo gallery management with upload capabilities
 * - Notes and preferences management
 * - Edit mode for updating client information
 * - Japanese cultural compliance throughout
 * - Mobile-responsive tabs interface
 */

'use client'
import React, { useState, useEffect } from 'react'
import { User, Phone, MapPin, Tag, Camera, FileText, History, Edit, Save, Plus, Trash2, ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { formatJapaneseCurrency, formatJapaneseDate, JAPANESE_TERMS_TERMS, formatJapanesePhoneNumber } from '@/lib/culturalCompliance'
import { useClient, useClients } from '@/hooks/useClients'
import { useClientHistory } from '@/hooks/useClientHistory'
import { useClientPhotos } from '@/hooks/useClientPhotos'
import { useClientNotes } from '@/hooks/useClientNotes'
// Use centralized types from component.types.ts and business.types.ts
import type {
  ClientProfileModalProps,
  ClientEditData,
  ClientStats
} from '@/types/component.types'
import type { BusinessClient } from '@/types/business.types'
export function ClientProfileModal({ 
  client, _isOpen, _onClose, _onUpdate 
}:  ClientProfileModalProps) {
  const [activeTab, setActiveTab] =  useState<'overview' | 'history' | 'photos' | 'notes'>('overview')
  const [isEditing, setIsEditing] =  useState<boolean>(false)
  const [editData, setEditData] = useState<ClientEditData>({
    id:  client.id, _name:  client.name || '', _name_kana:  client.name_kana || null, _phone:  client.phone || null, _email:  client.email || null, _birthday:  client.birthday || null, _gender:  client.gender || null, _postal_code:  client.postalCode || null, _address:  client.address || null, _notes:  client.notes || null, _tags:  client.tags || []
  })
  
  const { updateClient, _isUpdating:  _isUpdating} = useClients()
  const { data, _isLoading:  _historyLoading} = useClientHistory(client.id)
  const { data, _isLoading:  _photosLoading} = useClientPhotos(client.id)
  const { data, _isLoading:  _notesLoading} = useClientNotes(client.id)

  // Reset edit data when client changes - Type-safe reset
  useEffect(() => {
    setEditData({
      id:  client.id, _name:  client.name || '', _name_kana:  client.name_kana || null, _phone:  client.phone || null, _email:  client.email || null, _birthday:  client.birthday || null, _gender:  client.gender || null, _postal_code:  client.postalCode || null, _address:  client.address || null, _notes:  client.notes || null, _tags:  client.tags || []
    })
    setIsEditing(false)
  }, _[client])

  // Calculate client statistics - Type-safe implementation
  const clientStats =  React.useMemo<ClientStats>(() => {
    const now = new Date()
    const lastVisit = client.lastVisit ? new Date(client.lastVisit):  null
    const daysSinceLastVisit = lastVisit 
      ? Math.floor((now.getTime() - lastVisit.getTime()) / (1000 * 60 * 60 * 24))
      , _string> = {
        new:  '新規', _regular:  '常連', _atRisk:  '要注意', _churned:  '離脱'
      }
      return labels[status]
    }

    const getStatusColor = (), _string> = {
        new:  'bg-green-100 text-green-800', _regular:  'bg-blue-100 text-blue-800', _atRisk:  'bg-yellow-100 text-yellow-800', _churned:  'bg-red-100 text-red-800'
      }
      return colors[status]
    }

    return {
      status, _statusLabel:  getStatusLabel(), _statusColor:  getStatusColor(), _daysSinceLastVisit, _averageSpending:  (client.visitCount && client.totalSpent) 
        ? client.totalSpent / client.visitCount 
        , _[client])

  // Handle save - Type-safe update with proper error handling
  const handleSave = async ():  Promise<void> => {
    try {
      // Type-safe client update data preparation
      const updateData, _name_kana:  editData.name_kana, _phone:  editData.phone, _email:  editData.email, _birthday:  editData.birthday, _gender:  editData.gender, _postalCode:  editData.postal_code, _address:  editData.address, _notes:  editData.notes, _tags:  editData.tags
      }

      await updateClient({ 
        id, _data:  updateData
      })
      
      // Create updated client object with proper typing
      const updatedClient, _name:  editData.name, _name_kana:  editData.name_kana, _phone:  editData.phone, _email:  editData.email, _birthday:  editData.birthday, _gender:  editData.gender, _postalCode:  editData.postal_code, _address:  editData.address, _notes:  editData.notes, _tags:  editData.tags, _updatedAt:  new Date().toISOString()
      }
      
      onUpdate(updatedClient)
      setIsEditing(false)
    } catch (error, _error)
      // Japanese cultural compliance - polite error message
      alert('申し訳ございません、更新に失敗しました。もう一度お試しください。')
    }
  }

  // Cancel editing - Type-safe reset to original data
  const handleCancel = ():  void => {
    setEditData({
      id, _name:  client.name || '', _name_kana:  client.name_kana || null, _phone:  client.phone || null, _email:  client.email || null, _birthday:  client.birthday || null, _gender:  client.gender || null, _postal_code:  client.postalCode || null, _address:  client.address || null, _notes:  client.notes || null, _tags:  client.tags || []
    })
    setIsEditing(false)
  }

  // Update edit field - Type-safe field updates
  const updateEditField = <K extends keyof ClientEditData>(
    field, _value:  ClientEditData[K]) => {
    setEditData(prev = > ({ ...prev, _[field]:  value }))
  }

  // Format phone number on blur - Type-safe phone formatting
  const handlePhoneBlur = (), _formattedPhone)
    }
  }

  return (
    <Dialog open = {isOpen} onOpenChange) => setIsEditing(true)}>
                  <Edit className="w-4 h-4 mr-2" />
                  編集
                </Button>
              ):  (
                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    onClick={handleSave}
                    disabled={isUpdating}
                  >
                    {isUpdating ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    ) ) => updateEditField('name', _e.target.value)}
                        />
                      ):  (
                        <div className="font-medium">{client.name}</div>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label>フリガナ</Label>
                      {isEditing ? (
                        <Input
                          value={editData.name_kana || ''}
                          onChange={(e) => updateEditField('name_kana', _e.target.value)}
                          placeholder="フリガナ"
                        />
                      ):  (
                        <div>{client.name_kana || '未設定'}</div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>性別</Label>
                      {isEditing ? (
                        <Select 
                          value={editData.gender || ''} 
                          onValueChange={(value) => updateEditField('gender', _value || null)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="性別を選択..." />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="">未設定</SelectItem>
                            <SelectItem value="male">男性</SelectItem>
                            <SelectItem value="female">女性</SelectItem>
                            <SelectItem value="other">その他</SelectItem>
                          </SelectContent>
                        </Select>
                      ):  (
                        <div>
                          {client.gender === 'male' ? '男性' ) => updateEditField('birthday', _e.target.value)}
                        />
                      ):  (
                        <div>
                          {client.birthday 
                            ? formatJapaneseDate(new Date(client.birthday)).long
                            ) => updateEditField('phone', _e.target.value)}
                          onBlur={handlePhoneBlur}
                          placeholder="090-1234-5678"
                        />
                      ):  (
                        <div>{client.phone || '未設定'}</div>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label>メールアドレス</Label>
                      {isEditing ? (
                        <Input
                          type="email"
                          value={editData.email || ''}
                          onChange={(e) => updateEditField('email', _e.target.value)}
                          placeholder="example@example.com"
                        />
                      ):  (
                        <div className="break-all">{client.email || '未設定'}</div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Address Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    住所
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label>郵便番号</Label>
                      {isEditing ? (
                        <Input
                          value={editData.postal_code || ''}
                          onChange={(e) => updateEditField('postal_code', _e.target.value)}
                          placeholder="123-4567"
                        />
                      ):  (
                        <div>{client.postal_code || '未設定'}</div>
                      )}
                    </div>

                    <div className="col-span-2 space-y-2">
                      <Label>住所</Label>
                      {isEditing ? (
                        <Input
                          value={editData.address || ''}
                          onChange={(e) => updateEditField('address', _e.target.value)}
                          placeholder="東京都渋谷区..."
                        />
                      ):  (
                        <div>{client.address || '未設定'}</div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Tags */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Tag className="w-4 h-4" />
                    タグ
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {client.tags && client.tags.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {client.tags.map((tag, _index) => (_<Badge key={index} variant="secondary">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  ):  (
                    <div className="text-slate-500">タグが設定されていません</div>
                  )}
                </CardContent>
              </Card>

              {/* Notes */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    メモ・特記事項
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {isEditing ? (
                    <Textarea
                      value={editData.notes || ''}
                      onChange={(e) => updateEditField('notes', _e.target.value)}
                      placeholder="メモや特記事項を入力..."
                      rows={4}
                    />
                  ):  (
                    <div className="whitespace-pre-wrap">
                      {client.notes || 'メモはありません'}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* History Tab */}
            <TabsContent value="history" className="m-0">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <History className="w-4 h-4" />
                    来店・施術履歴
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {historyLoading ? (
                    <div className="text-center py-8">
                      <div className="text-slate-500">{JAPANESE_TERMS.loading}</div>
                    </div>
                  ) , _index) => (_<div key={index} className="border rounded-lg p-4">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <div className="font-medium">
                                {formatJapaneseDate(new Date(visit.date)).long}
                              </div>
                              <div className="text-sm text-slate-600">
                                担当:  {visit.staff_name}
                              </div>
                            </div>
                            <Badge 
                              className={visit.status === 'completed' 
                                ? 'bg-green-100 text-green-800' 
                                , ')}
                          </div>
                          
                          <div className="flex justify-between items-center">
                            <div className="text-sm text-slate-600">
                              料金:  {formatJapaneseCurrency(visit.total_amount)}
                            </div>
                            <Button variant="ghost" size="sm">
                              <ExternalLink className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) , _index) => (_<div key={index} className="aspect-square bg-slate-100 rounded-lg flex items-center justify-center">
                          <Camera className="w-8 h-8 text-slate-400" />
                        </div>
                      ))}
                    </div>
                  ):  (
                    <div className="text-center py-8">
                      <div className="text-slate-500">写真がありません</div>
                      <Button className="mt-4">
                        <Plus className="w-4 h-4 mr-2" />
                        最初の写真を追加
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Notes Tab */}
            <TabsContent value="notes" className="m-0">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4" />
                      メモ・記録
                    </div>
                    <Button size="sm">
                      <Plus className="w-4 h-4 mr-2" />
                      メモ追加
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {notesLoading ? (
                    <div className="text-center py-8">
                      <div className="text-slate-500">{JAPANESE_TERMS.loading}</div>
                    </div>
                  ) , _index) => (
                        <div key={index} className="border rounded-lg p-4">
                          <div className="flex justify-between items-start mb-2">
                            <div className="text-sm text-slate-600">
                              {formatJapaneseDate(new Date(note.created_at)).long} - {note.author}
                            </div>
                            <Button variant="ghost" size="sm">
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                          <div className="whitespace-pre-wrap">{note.content}</div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <div className="text-slate-500">メモがありません</div>
                      <Button className="mt-4">
                        <Plus className="w-4 h-4 mr-2" />
                        最初のメモを追加
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}