import { GoogleGenAI } from '@google/genai';
import { geminiApiKeyAtom } from '../store/atoms';
import { getDefaultStore } from 'jotai';

/**
 * Gemini AI Service for generating text-free product images
 * Uses Gemini 2.5 Flash Image for image generation only
 */

function getApiKey(): string | undefined {
  const store = getDefaultStore();
  const storedKey = store.get(geminiApiKeyAtom);
  const envKey = import.meta.env.VITE_GEMINI_API_KEY;
  return storedKey || envKey;
}

let ai: GoogleGenAI | null = null;
let lastApiKey: string | undefined = undefined;

function getGeminiClient(): GoogleGenAI {
  const currentApiKey = getApiKey();
  
  if (currentApiKey !== lastApiKey) {
    ai = null;
    lastApiKey = currentApiKey;
  }

  if (ai) {
    return ai;
  }

  if (!currentApiKey || currentApiKey === 'your_api_key_here') {
    throw new Error(
      'Gemini API key not configured. Please add VITE_GEMINI_API_KEY to your .env.local file or configure it in Settings.'
    );
  }

  try {
    ai = new GoogleGenAI({
      apiKey: currentApiKey,
    });
    return ai;
  } catch (error) {
    console.error('Failed to initialize Gemini client:', error);
    throw new Error(
      'Unable to initialize Gemini client. Please verify your API key configuration.'
    );
  }
}

/**
 * Convert image URL to base64 data
 */
async function fetchImageAsBase64(imageUrl: string): Promise<{ data: string; mimeType: string }> {
  try {
    const response = await fetch(imageUrl);
    if (!response.ok) {
      throw new Error(`Failed to fetch image: ${response.statusText}`);
    }
    
    const blob = await response.blob();
    const mimeType = blob.type || 'image/jpeg';
    
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64data = reader.result as string;
        // Remove the data URL prefix to get just the base64 data
        const base64 = base64data.split(',')[1];
        resolve({ data: base64, mimeType });
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    console.error('Error fetching image:', error);
    throw new Error(`Failed to load reference image: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Parse and format Gemini API errors for better debugging
 */
function parseGeminiError(error: unknown): { message: string; code?: number; status?: string; details?: string } {
  console.error('Raw Gemini error:', error);
  
  if (error instanceof Error) {
    const message = error.message;
    
    // Try to parse JSON error from the message
    try {
      const jsonMatch = message.match(/\{.*\}/s);
      if (jsonMatch) {
        const errorData = JSON.parse(jsonMatch[0]);
        return {
          message: errorData.error?.message || message,
          code: errorData.error?.code,
          status: errorData.error?.status,
          details: JSON.stringify(errorData, null, 2),
        };
      }
    } catch {
      // Not JSON, continue with regular parsing
    }
    
    // Check for common error patterns
    if (message.includes('503') || message.includes('UNAVAILABLE')) {
      return {
        message: 'Gemini API is currently overloaded or unavailable',
        code: 503,
        status: 'UNAVAILABLE',
        details: message,
      };
    }
    
    if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
      return {
        message: 'Rate limit exceeded',
        code: 429,
        status: 'RESOURCE_EXHAUSTED',
        details: message,
      };
    }
    
    if (message.includes('400') || message.includes('INVALID_ARGUMENT')) {
      return {
        message: 'Invalid request parameters',
        code: 400,
        status: 'INVALID_ARGUMENT',
        details: message,
      };
    }
    
    if (message.includes('401') || message.includes('UNAUTHENTICATED')) {
      return {
        message: 'Invalid API key',
        code: 401,
        status: 'UNAUTHENTICATED',
        details: message,
      };
    }
    
    return {
      message: message,
      details: message,
    };
  }
  
  return {
    message: String(error),
    details: String(error),
  };
}

/**
 * Generate a text-free image from a description using Gemini 2.5 Flash Image
 * Optionally include a reference product image and/or style reference for Gemini to use as inspiration
 */
export async function generateImageFromDescription(
  imageDescription: string,
  aspectRatio: '16:9' | '9:16' | '1:1' | '2:3' | '3:4' = '2:3',
  referenceImageUrl?: string,
  styleReferenceImageUrl?: string
): Promise<string> {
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

  try {
    console.log(`🎨 Generating text-free image with Gemini 2.5 Flash Image...`);
    console.log(`📝 Description: "${imageDescription.substring(0, 100)}${imageDescription.length > 100 ? '...' : ''}"`);
    if (styleReferenceImageUrl) {
      console.log(`🎨 Using style reference: ${styleReferenceImageUrl}`);
    }
    if (referenceImageUrl) {
      console.log(`🖼️  Using product reference: ${referenceImageUrl}`);
    }
    
    const client = getGeminiClient();
    
    // Build parts array - include images in correct order (style first, then product)
    const parts: Array<{ text?: string; inlineData?: { data: string; mimeType: string } }> = [];
    
    // Style reference comes first if provided
    if (styleReferenceImageUrl) {
      try {
        const styleImageData = await fetchImageAsBase64(styleReferenceImageUrl);
        parts.push({ inlineData: styleImageData });
      } catch (error) {
        console.warn('Failed to load style reference image, proceeding without it:', error);
      }
    }
    
    // Product reference comes second if provided
    if (referenceImageUrl) {
      try {
        const productImageData = await fetchImageAsBase64(referenceImageUrl);
        parts.push({ inlineData: productImageData });
      } catch (error) {
        console.warn('Failed to load product reference image, proceeding without it:', error);
      }
    }
    
    parts.push({ text: prompt });
    
    const response = await client.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: [
        {
          parts,
        },
      ],
      config: {
        imageConfig: {
          aspectRatio,
        },
      },
    });

    // Extract generated image from response
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData?.data) {
        console.log(`✅ Image generated successfully`);
        return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
      }
    }

    throw new Error('No image data in response');
  } catch (error) {
    const parsedError = parseGeminiError(error);
    console.error(`❌ Image generation failed:`, parsedError);
    
    // Provide user-friendly error messages
    let userMessage = parsedError.message;
    
    if (parsedError.code === 503 || parsedError.status === 'UNAVAILABLE') {
      userMessage = 'Gemini API is currently overloaded. Please try again in a few moments.';
    } else if (parsedError.code === 429 || parsedError.status === 'RESOURCE_EXHAUSTED') {
      userMessage = 'Rate limit exceeded. Please wait a moment before generating more images.';
    } else if (parsedError.code === 401 || parsedError.status === 'UNAUTHENTICATED') {
      userMessage = 'Invalid API key. Please check your VITE_GEMINI_API_KEY configuration.';
    }
    
    throw new Error(userMessage);
  }
}

/**
 * Check if Gemini API is configured
 */
export function isGeminiConfigured(): boolean {
  const apiKey = getApiKey();
  return !!(apiKey && apiKey !== 'your_api_key_here');
}
