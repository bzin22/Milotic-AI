// Stub edge function for fetching and updating context (weather, events, etc.)
// This will be replaced with actual API integrations

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

interface ContextRequest {
  location: string
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
      },
    })
  }

  try {
    const { location }: ContextRequest = await req.json()

    // Mock context data - would normally come from weather APIs, event APIs, etc.
    const mockContext = {
      weather: 'drizzle',
      temperature: 41,
      timeOfDay: getCurrentTimeOfDay(),
      audience: determineAudience(),
      footTraffic: 'high',
      nearbyEvents: ['Union Square Greenmarket', 'NYU afternoon classes'],
      lastUpdated: new Date().toISOString(),
    }

    return new Response(
      JSON.stringify({
        success: true,
        context: mockContext,
        location,
      }),
      {
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
      }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      }),
      {
        status: 400,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
      }
    )
  }
})

function getCurrentTimeOfDay(): string {
  const hour = new Date().getHours()
  
  if (hour >= 5 && hour < 12) return 'morning'
  if (hour >= 12 && hour < 14) return 'lunch'
  if (hour >= 14 && hour < 17) return 'afternoon'
  if (hour >= 17 && hour < 21) return 'evening'
  return 'night'
}

function determineAudience(): string {
  const hour = new Date().getHours()
  
  if (hour >= 7 && hour < 9) return 'commuters'
  if (hour >= 9 && hour < 17) return 'office-workers'
  if (hour >= 17 && hour < 19) return 'commuters'
  if (hour >= 14 && hour < 16) return 'students'
  return 'shoppers'
}

