/**
 * Readiness Probe API - SalonX Admin Portal
 * 
 * Lightweight endpoint for container orchestration:
 * - Quick database connectivity check
 * - Environment validation
 * - Minimal response for load balancer health checks
 * - Fast response time (<100ms target)
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
interface ReadinessResponse {
  ready: boolean
  timestamp: string
  checks: {
    database: boolean
    environment: boolean
  }
}

export async function _GET(request: NextRequest) {
  const startTime = performance.now()
  
  try {
    // Quick database connectivity check
    const supabase = createClient()
    const { error: dbError } = await supabase
      .from('user_profiles')
      .select('id')
      .limit(1)
    
    const databaseReady = !dbError
    
    // Quick environment check
    const environmentReady = !!(
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    )
    
    const ready = databaseReady && environmentReady
    
    const response: ReadinessResponse = {
      ready,
      timestamp: new Date().toISOString(),
      checks: {
        database: databaseReady,
        environment: environmentReady
      }
    }
    
    const responseTime = Math.round(performance.now() - startTime)
    
    const headers = new Headers()
    headers.set('Content-Type', 'application/json')
    headers.set('Cache-Control', 'no-cache, no-store, must-revalidate')
    headers.set('X-Ready', ready.toString())
    headers.set('X-Response-Time', `${responseTime}ms`)
    return NextResponse.json(response, { 
      status: ready ? 200 : 503,
      headers 
    })
    
  } catch (error) {
    logger.error('[SalonX] Readiness check error:', error)
    return NextResponse.json({
      ready: false,
      timestamp: new Date().toISOString(),
      checks: {
        database: false,
        environment: false
      }
    }, { status: 503 })
  }
}

/**
 * HEAD request for minimal alive check
 */
export async function _HEAD(request: NextRequest) {
  try {
    const supabase = createClient()
    const { error: error } = await supabase
      .from('user_profiles')
      .select('id')
      .limit(1)
    
    const ready = !error && !!(
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    )
    
    const headers = new Headers()
    headers.set('X-Ready', ready.toString())
    headers.set('X-Timestamp', new Date().toISOString())
    return new NextResponse(null, { 
      status: ready ? 200 : 503,
      headers 
    })
    
  } catch (error) {
    return new NextResponse(null, { 
      status: 503,
      headers: new Headers([
        ['X-Ready', 'false'],
        ['X-Timestamp', new Date().toISOString()]
      ])
    })
  }
}