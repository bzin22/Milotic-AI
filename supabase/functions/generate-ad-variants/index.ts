// Stub edge function for generating AI ad variants
// This will be replaced with actual AI generation logic

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

interface GenerateVariantsRequest {
  productId: string
  productName: string
  productDescription: string
  count?: number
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
    const { productId, productName, productDescription, count = 3 }: GenerateVariantsRequest = await req.json()

    // Mock AI-generated variants
    const mockVariants = [
      {
        headline: `${productName} Special`,
        bodyText: `${productDescription.substring(0, 60)}...`,
        cta: 'Order now',
        triggers: {
          weather: ['sunny', 'cloudy'],
          timeOfDay: ['morning', 'afternoon'],
        },
      },
      {
        headline: `Try ${productName} Today`,
        bodyText: 'Perfect for any time of day',
        cta: 'Get yours',
        triggers: {
          weather: ['rainy', 'drizzle'],
          timeOfDay: ['lunch', 'afternoon'],
        },
      },
      {
        headline: `${productName} - Limited Time`,
        bodyText: 'Don\'t miss out on this favorite',
        cta: 'Available now',
        triggers: {
          timeOfDay: ['evening', 'night'],
          audience: ['commuters', 'students'],
        },
      },
    ]

    return new Response(
      JSON.stringify({
        success: true,
        variants: mockVariants.slice(0, count),
        productId,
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

