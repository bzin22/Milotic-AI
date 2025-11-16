import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface GenerateImageRequest {
  imageDescription: string;
  aspectRatio?: '16:9' | '9:16' | '1:1' | '2:3' | '3:4';
  referenceImageUrl?: string;
  styleReferenceImageUrl?: string;
}

async function fetchImageAsBase64(imageUrl: string): Promise<{ data: string; mimeType: string }> {
  try {
    const response = await fetch(imageUrl);
    if (!response.ok) {
      throw new Error(`Failed to fetch image: ${response.statusText}`);
    }
    
    const arrayBuffer = await response.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);
    
    // Convert to base64 in chunks to avoid stack overflow
    let base64 = '';
    const chunkSize = 0x8000; // 32KB chunks
    for (let i = 0; i < uint8Array.length; i += chunkSize) {
      const chunk = uint8Array.subarray(i, i + chunkSize);
      base64 += String.fromCharCode.apply(null, Array.from(chunk));
    }
    base64 = btoa(base64);
    
    const mimeType = response.headers.get('content-type') || 'image/jpeg';
    
    return { data: base64, mimeType };
  } catch (error) {
    console.error('Error fetching image:', error);
    throw new Error(`Failed to load reference image: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const apiKey = Deno.env.get('GEMINI_API_KEY');
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY not configured in Supabase secrets');
    }

    // Create Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    );

    // Authenticate user
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('Authorization header required');
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    
    if (userError || !userData.user) {
      console.error('Auth error:', userError);
      throw new Error('Unauthorized');
    }

    const user = userData.user;
    console.log('Image generation request from user:', user.email);

    const {
      imageDescription,
      aspectRatio = '2:3',
      referenceImageUrl,
      styleReferenceImageUrl,
    }: GenerateImageRequest = await req.json();

    if (!imageDescription) {
      throw new Error('Image description is required');
    }

    console.log(`Generating image with Gemini 2.5 Flash Image...`);
    console.log(`Description: "${imageDescription.substring(0, 100)}${imageDescription.length > 100 ? '...' : ''}"`);
    
    if (styleReferenceImageUrl) {
      console.log(`Style reference: ${styleReferenceImageUrl}`);
    }
    if (referenceImageUrl) {
      console.log(`Product reference: ${referenceImageUrl}`);
    }

    const prompt = (referenceImageUrl && styleReferenceImageUrl)
      ? `You are provided with TWO reference images. The FIRST image is a STYLE REFERENCE showing the artistic style, mood, and visual treatment you should emulate. The SECOND image is the PRODUCT that must be featured in your generated ad. Generate a new advertising image that:
1. Uses the style, mood, colors, composition, and visual aesthetic from the FIRST (style reference) image
2. Features the SAME PRODUCT from the SECOND (product) image as the hero subject
3. Combines both references to create a cohesive, on-brand advertisement

${imageDescription}

CRITICAL REQUIREMENTS:
- INCLUDE THE PRODUCT from the reference image as the main subject of the new image
- Match the product's appearance, colors, and key features from the reference
- Create a UNIQUE and DIVERSE color scheme using DIFFERENT COLOR FAMILIES (not just different shades of the same color)
- Use varied background colors from different parts of the color spectrum (e.g., blues, greens, yellows, oranges, purples, pinks, earth tones, etc.)
- Each variant should have distinctly different color mood and palette - vary between warm, cool, vibrant, pastel, earth tones, etc.
- Use different lighting styles, backgrounds, and compositions to ensure strong visual variety across multiple variants
- The background and styling should be dramatically different from other variants while still maintaining professional quality
- Create a visually striking composition suitable for digital signage
- DO NOT include ANY text, headlines, captions, typography, color codes, hex values, or color names in the image
- NO text overlays, labels, annotations, or written content of any kind should appear in the image
- The image should be clean, professional, and suitable for text overlay added separately

Style: Modern, clean, commercial advertising aesthetic optimized for ${aspectRatio} display with unique and diverse visual identity across color families.`
      : referenceImageUrl
      ? `You are provided with a reference product image. Generate a new advertising image featuring the SAME PRODUCT shown in the reference image. ${imageDescription}

CRITICAL REQUIREMENTS:
- INCLUDE THE PRODUCT from the reference image as the main subject of the new image
- Match the product's appearance, colors, and key features from the reference
- Create a UNIQUE and DIVERSE color scheme using DIFFERENT COLOR FAMILIES (not just different shades of the same color)
- Use varied background colors from different parts of the color spectrum (e.g., blues, greens, yellows, oranges, purples, pinks, earth tones, etc.)
- Each variant should have distinctly different color mood and palette - vary between warm, cool, vibrant, pastel, earth tones, etc.
- Use different lighting styles, backgrounds, and compositions to ensure strong visual variety across multiple variants
- The background and styling should be dramatically different from other variants while still maintaining professional quality
- Create a visually striking composition suitable for digital signage
- DO NOT include ANY text, headlines, captions, typography, color codes, hex values, or color names in the image
- NO text overlays, labels, annotations, or written content of any kind should appear in the image
- The image should be clean, professional, and suitable for text overlay added separately

Style: Modern, clean, commercial advertising aesthetic optimized for ${aspectRatio} display with unique and diverse visual identity across color families.`
      : `${imageDescription}

IMPORTANT: Generate a visually striking, text-free image. DO NOT include ANY text, headlines, captions, typography, color codes, hex values, or color names in the image. NO text overlays, labels, annotations, or written content of any kind should appear in the image. The image should be clean, professional, and suitable for digital signage with text overlay added separately.

Style: Modern, clean, commercial advertising aesthetic optimized for ${aspectRatio} display.`;

    const parts: Array<{ text?: string; inlineData?: { data: string; mimeType: string } }> = [];
    
    if (styleReferenceImageUrl) {
      try {
        const styleImageData = await fetchImageAsBase64(styleReferenceImageUrl);
        parts.push({ inlineData: styleImageData });
      } catch (error) {
        console.warn('Failed to load style reference image, proceeding without it:', error);
      }
    }
    
    if (referenceImageUrl) {
      try {
        const productImageData = await fetchImageAsBase64(referenceImageUrl);
        parts.push({ inlineData: productImageData });
      } catch (error) {
        console.warn('Failed to load product reference image, proceeding without it:', error);
      }
    }
    
    parts.push({ text: prompt });

    const requestBody = {
      contents: [{ parts }],
      generationConfig: {
        // Explicitly request image output and aspect ratio, mirroring the local Gemini client config
        responseModalities: ['IMAGE'],
        imageConfig: {
          aspectRatio,
        },
      },
    };

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      }
    );

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Gemini API error: ${error}`);
    }

    const data = await response.json();

    for (const part of data.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData?.data) {
        console.log('Image generated successfully');
        const imageData = `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
        
        return new Response(
          JSON.stringify({
            success: true,
            imageData,
          }),
          {
            headers: {
              ...corsHeaders,
              'Content-Type': 'application/json',
            },
          }
        );
      }
    }

    throw new Error('No image data in response');
  } catch (error) {
    console.error('Error generating image:', error);
    
    let userMessage = error instanceof Error ? error.message : 'Unknown error';
    
    if (userMessage.includes('503') || userMessage.includes('UNAVAILABLE')) {
      userMessage = 'Gemini API is currently overloaded. Please try again in a few moments.';
    } else if (userMessage.includes('429') || userMessage.includes('RESOURCE_EXHAUSTED')) {
      userMessage = 'Rate limit exceeded. Please wait a moment before generating more images.';
    } else if (userMessage.includes('401') || userMessage.includes('UNAUTHENTICATED')) {
      userMessage = 'Invalid API key. Please check your GEMINI_API_KEY configuration.';
    }
    
    return new Response(
      JSON.stringify({
        success: false,
        error: userMessage,
      }),
      {
        status: 400,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  }
});

