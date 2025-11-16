import { getDefaultStore } from 'jotai';
import { useClientSideAiAtom } from '../store/atoms';
import type { Product } from '../types/dashboard';

import * as edgeFunctionsVariants from './edgeFunctions/variantsService';
import * as edgeFunctionsImage from './edgeFunctions/imageService';
import * as clientOpenAI from './openaiService';
import * as clientGemini from './geminiService';

export type { VariantOption } from './edgeFunctions/variantsService';

/**
 * Generate ad variant options using AI
 * Routes to Edge Functions (default) or client-side services based on super-admin setting
 */
export async function generateVariantOptions(
  product: Product,
  count: number = 3,
  customPrompt?: string,
  selectedContexts?: string[],
  themeDescription?: string
): Promise<edgeFunctionsVariants.VariantOption[]> {
  const store = getDefaultStore();
  const useClientSide = store.get(useClientSideAiAtom);

  if (useClientSide) {
    console.log('🔧 Using client-side OpenAI service (super-admin mode)');
    return clientOpenAI.generateVariantOptions(
      product,
      count,
      customPrompt,
      selectedContexts,
      themeDescription
    );
  } else {
    console.log('☁️  Using Edge Function for variant generation');
    return edgeFunctionsVariants.generateVariantOptions(
      product,
      count,
      customPrompt,
      selectedContexts,
      themeDescription
    );
  }
}

/**
 * Generate image from description using AI
 * Routes to Edge Functions (default) or client-side services based on super-admin setting
 */
export async function generateImageFromDescription(
  imageDescription: string,
  aspectRatio: '16:9' | '9:16' | '1:1' | '2:3' | '3:4' = '2:3',
  referenceImageUrl?: string,
  styleReferenceImageUrl?: string
): Promise<string> {
  const store = getDefaultStore();
  const useClientSide = store.get(useClientSideAiAtom);

  if (useClientSide) {
    console.log('🔧 Using client-side Gemini service (super-admin mode)');
    return clientGemini.generateImageFromDescription(
      imageDescription,
      aspectRatio,
      referenceImageUrl,
      styleReferenceImageUrl
    );
  } else {
    console.log('☁️  Using Edge Function for image generation');
    return edgeFunctionsImage.generateImageFromDescription(
      imageDescription,
      aspectRatio,
      referenceImageUrl,
      styleReferenceImageUrl
    );
  }
}

/**
 * Check if OpenAI is configured (checks client-side for super-admin mode)
 */
export function isOpenAIConfigured(): boolean {
  const store = getDefaultStore();
  const useClientSide = store.get(useClientSideAiAtom);
  
  if (useClientSide) {
    return clientOpenAI.isOpenAIConfigured();
  }
  
  return true;
}

/**
 * Check if Gemini is configured (checks client-side for super-admin mode)
 */
export function isGeminiConfigured(): boolean {
  const store = getDefaultStore();
  const useClientSide = store.get(useClientSideAiAtom);
  
  if (useClientSide) {
    return clientGemini.isGeminiConfigured();
  }
  
  return true;
}

