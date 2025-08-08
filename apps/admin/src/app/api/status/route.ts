import { NextResponse } from 'next/server'

export async function GET() {
  return NextResponse.json({
    status: 'running',
    message: 'SalonX Admin Portal is operational',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    features: ['staff-management', 'appointments', 'inventory', 'reports'],
    culturalCompliance: {
      language: 'Japanese',
      customerTerm: 'お客様',
      timezone: 'Asia/Tokyo'
    }
  })
}