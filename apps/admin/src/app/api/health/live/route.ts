/**
 * Liveness Probe API - SalonX Admin Portal
 * 
 * Ultra-lightweight endpoint for container liveness checks:
 * - Minimal processing overhead
 * - No external dependencies
 * - Fast response (<50ms target)
 * - Used by Kubernetes/Docker health checks
 */

import { NextRequest, NextResponse } from 'next/server'
interface LivenessResponse {
  alive: boolean
  timestamp: string
  uptime: number
  pid?: number
}

// Track process start time
const processStartTime = Date.now()

export async function _GET(request: NextRequest) {
  const startTime = performance.now()
  
  try {
    const uptime = Math.round((Date.now() - processStartTime) / 1000)
    
    const response: LivenessResponse = {
      alive: true,
      timestamp: new Date().toISOString(),
      uptime,
      pid: process.pid
    }
    
    const responseTime = Math.round(performance.now() - startTime)
    
    const headers = new Headers()
    headers.set('Content-Type', 'application/json')
    headers.set('Cache-Control', 'no-cache, no-store, must-revalidate')
    headers.set('X-Alive', 'true')
    headers.set('X-Uptime', uptime.toString())
    headers.set('X-Response-Time', `${responseTime}ms`)
    return NextResponse.json(response, { status: 200, headers })
    
  } catch (error) {
    // Even if there's an error, we're still alive if we can respond
    const response: LivenessResponse = {
      alive: true,
      timestamp: new Date().toISOString(),
      uptime: Math.round((Date.now() - processStartTime) / 1000)
    }
    
    return NextResponse.json(response, { status: 200 })
  }
}

/**
 * HEAD request for minimal alive check (fastest possible response)
 */
export async function _HEAD(request: NextRequest) {
  const headers = new Headers()
  headers.set('X-Alive', 'true')
  headers.set('X-Timestamp', new Date().toISOString())
  headers.set('X-Uptime', Math.round((Date.now() - processStartTime) / 1000).toString())
  return new NextResponse(null, { status: 200, headers })
}

/**
 * Simple text response for curl/wget checks
 */
export async function _OPTIONS(request: NextRequest) {
  return new NextResponse('alive', { 
    status: 200,
    headers: new Headers([
      ['Content-Type', 'text/plain'],
      ['X-Alive', 'true']
    ])
  })
}