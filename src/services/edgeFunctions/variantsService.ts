import { supabase } from '../../integrations/supabase/client';
import type { Product, TriggerConditions } from '../../types/dashboard';

export interface VariantOption {
  imageDescription: string;
  headline: string;
  bodyText: string;
  backgroundColor: string;
  fontColor: string;
  triggers: TriggerConditions;
  rationale: string;
}

export async function generateVariantOptions(
  product: Product,
  count: number = 3,
  customPrompt?: string,
  selectedContexts?: string[],
  themeDescription?: string
): Promise<VariantOption[]> {
  if (count < 1 || count > 5) {
    throw new Error('Variant count must be between 1 and 5');
  }

  console.log(`\n🤖 Generating ${count} variant option${count > 1 ? 's' : ''} for "${product.name}" via Edge Function...`);
  if (customPrompt) {
    console.log(`📝 Custom prompt: "${customPrompt}"`);
  }
  if (selectedContexts && selectedContexts.length > 0) {
    console.log(`🎯 Target contexts: ${selectedContexts.join(', ')}`);
  }

  try {
    const { data, error } = await supabase.functions.invoke('generate-variants', {
      body: {
        product: {
          id: product.id,
          name: product.name,
          description: product.description,
          price: product.price,
        },
        count,
        customPrompt,
        selectedContexts,
        themeDescription,
      },
    });

    if (error) {
      console.error('❌ Edge function error:', error);
      throw new Error(`Failed to generate variants: ${error.message}`);
    }

    if (!data || !data.success) {
      throw new Error(data?.error || 'Failed to generate variant options');
    }

    const variants = data.variants || [];
    if (variants.length === 0) {
      throw new Error('No variant options generated');
    }

    console.log(`✅ Generated ${variants.length} variant option${variants.length > 1 ? 's' : ''} successfully\n`);

    return variants;
  } catch (error) {
    console.error('❌ Variant option generation failed:', error);
    
    if (error instanceof Error) {
      throw new Error(`Edge function generation failed: ${error.message}`);
    }
    
    throw new Error('Failed to generate variant options');
  }
}

