/**
 * Clients API Endpoints
 * 
 * RESTful API for client management with multi-tenant security
 * Handles CRUD operations for client data with Japanese compliance validation
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { validateJapaneseCompliance, JAPANESE_TERMS } from '@/lib/culturalCompliance'
// GET /api/clients - Fetch clients with optional filtering and search
export async function _GET(request:  NextRequest) {
  try {
    const supabase = await createClient()
    const { searchParams, _appointments!left(
          id, _created_at, _total_price, _status
        ), _client_notes!left(id), _client_photos!left(id)
      `)

    // Apply search filter
    if (search) {
      query =  query.or(`name.ilike.%${search}%, _name_kana.ilike.%${search}%, _phone.ilike.%${search}%, _email.ilike.%${search}%`)
    }

    // Apply gender filter
    if (gender) {
      query =  query.eq('gender', _gender)
    }

    // Apply pagination
    query =  query
      .range(offset, _offset + limit - 1)
      .order('name', { ascending:  true })
    const { data, _error:  _error, _count:  _count} = await query

    if (error) {
      logger.error('Database error, _error)
      return NextResponse.json(
        { error:  `データ取得に失敗しました, { status:  500 }
      )
    }

    // Process data to include statistics
    const processedData = (data || []).map(client => {
      const appointments = client.appointments || []
      const notes = client.client_notes || []
      const photos = client.client_photos || []

      // Find last completed appointment
      const completedAppointments = appointments
        .filter((apt) => apt.status === 'completed')
        .sort(_(a:  { created_at, b:  { created_at) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

      const lastVisit = completedAppointments[0]?.created_at || null
      
      // Calculate total spent
      const totalSpent = appointments
        .filter((apt:  { status) => apt.status === 'completed')
        .reduce(_(sum:  number, apt:  { total_price?) => sum + (apt.total_price || 0), 0)

      return {
        ...client,
        appointments: undefined, // Remove nested data
        client_notes: undefined,
        client_photos: undefined,
        last_visit: lastVisit,
        total_spent: totalSpent,
        visit_count: completedAppointments.length,
        notes_count: notes.length,
        photos_count: photos.length
      }
    })

    return NextResponse.json({
      data: processedData,
      count,
      pagination: {
        limit,
        offset,
        hasMore: (count || 0) > offset + limit
      }
    })
  } catch (error) {
    logger.error('API error:', error)
    return NextResponse.json(
      { error: `${JAPANESE_TERMS.error}` },
      { status: 500 }
    )
  }
}

// POST /api/clients - Create new client
export async function _POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const body = await request.json()

    // Validate required fields
    if (!body.name?.trim()) {
      return NextResponse.json(
        { error: `${JAPANESE_TERMS.customer}名は必須項目です` },
        { status: 400 }
      )
    }

    // Validate Japanese compliance
    if (!validateJapaneseCompliance(body.name)) {
      return NextResponse.json(
        { error: `${JAPANESE_TERMS.customer}名に許可されていない用語が含まれています` },
        { status: 400 }
      )
    }

    if (body.notes && !validateJapaneseCompliance(body.notes)) {
      return NextResponse.json(
        { error: 'メモに許可されていない用語が含まれています' },
        { status: 400 }
      )
    }

    // Validate email format
    if (body.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) {
      return NextResponse.json(
        { error: '正しいメールアドレスを入力してください' },
        { status: 400 }
      )
    }

    // Validate phone number
    if (body.phone) {
      const phoneDigits = body.phone.replace(/\D/g, '')
      if (phoneDigits.length < 10 || phoneDigits.length > 11) {
        return NextResponse.json(
          { error: '正しい電話番号を入力してください（10-11桁）' },
          { status: 400 }
        )
      }
    }

    // Require at least one contact method
    if (!body.phone && !body.email) {
      return NextResponse.json(
        { error: '電話番号またはメールアドレスのどちらか一方は必須です' },
        { status: 400 }
      )
    }

    // Insert client
    const { data: _data, error: _error} = await supabase
      .from('clients')
      .insert([{
        name: body.name.trim(),
        name_kana: body.name_kana?.trim() || null,
        phone: body.phone?.trim() || null,
        email: body.email?.trim() || null,
        birthday: body.birthday || null,
        gender: body.gender || null,
        postal_code: body.postal_code?.trim() || null,
        address: body.address?.trim() || null,
        notes: body.notes?.trim() || null,
        tags: body.tags || null,
        is_walk_in: body.is_walk_in || false
      }])
      .select()
      .single()

    if (error) {
      logger.error('Database insert error:', error)
      return NextResponse.json(
        { error: `${JAPANESE_TERMS.customer}の登録に失敗しました: ${error.message}` },
        { status: 500 }
      )
    }

    return NextResponse.json({ data })
  } catch (error) {
    logger.error('API error:', error)
    return NextResponse.json(
      { error: `${JAPANESE_TERMS.error}` },
      { status: 500 }
    )
  }
}