// middleware.ts
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:8000'

export async function middleware(request: NextRequest) {
  // Get token from cookies first
  let token = request.cookies.get('auth-token')?.value
  
  // If no token in cookies, check URL query param
  if (!token) {
    token = request.nextUrl.searchParams.get('access_token') || undefined
  }
  
  // If no token at all, redirect to sorry page
  if (!token) {
    return NextResponse.redirect(new URL('/sorry', request.url))
  }
  
  try {
    // Hit the verification endpoint
    const response = await fetch(`${API_BASE_URL}/verify_magic_link/${token}`)
    
    if (!response.ok) {
      // Token is invalid, redirect to sorry page
      return NextResponse.redirect(new URL('/sorry', request.url))
    }
    
    // Token is valid - if it came from URL, save to cookie and redirect to clean URL
    if (request.nextUrl.searchParams.has('access_token')) {
      const response = NextResponse.redirect(new URL(request.nextUrl.pathname, request.url))
      response.cookies.set('auth-token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7 // 7 days
      })
      return response
    }
    
    // Token from cookie is valid, continue to the requested page
    return NextResponse.next()
  } catch (error) {
    console.error('Auth verification failed:', error)
    // On error, redirect to sorry page
    return NextResponse.redirect(new URL('/sorry', request.url))
  }
}

export const config = {
  matcher: [
    // Protect all routes except static files and the sorry page
    '/((?!_next/static|_next/image|favicon.ico|sorry).*)',
  ]
}