// Stub edge function for AI chat responses
// This will be replaced with actual AI chat logic (OpenAI, Anthropic, etc.)

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

interface ChatRequest {
  message: string
  history?: Array<{ role: string; content: string }>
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
    const { message, history = [] }: ChatRequest = await req.json()

    // Simple mock responses based on keywords
    let response = 'I can help you with managing products, generating ad variants, and analyzing performance. What would you like to do?'

    const lastUserMessage = [...history].reverse().find((entry) => entry.role === 'user')
    const combinedMessage = `${lastUserMessage?.content ?? ''} ${message}`.trim().toLowerCase()
    
    if (combinedMessage.includes('generate') || combinedMessage.includes('variant')) {
      response = 'I can help generate ad variants! Which product would you like to create variants for? You can provide a product name or ID.'
    } else if (combinedMessage.includes('upload') || combinedMessage.includes('image')) {
      response = 'You can upload product images from the Asset Library page, or drag and drop them here. Would you like me to guide you through the process?'
    } else if (combinedMessage.includes('live') || combinedMessage.includes('current')) {
      response = 'The current live ad is performing well! It has received significant engagement today. Would you like to see detailed metrics or override it with a different ad?'
    } else if (combinedMessage.includes('analytics') || combinedMessage.includes('performance')) {
      response = 'Your ads are performing well! The top performers have strong conversion rates, especially during peak hours. Would you like me to show you specific metrics?'
    } else if (combinedMessage.includes('help')) {
      response = 'I can assist with:\n• Generating AI ad variants\n• Managing product uploads\n• Checking live ad performance\n• Viewing analytics\n• Approving or rejecting ad variants\n\nWhat would you like help with?'
    }

    return new Response(
      JSON.stringify({
        success: true,
        response,
        timestamp: new Date().toISOString(),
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
