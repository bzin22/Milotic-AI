import { supabase } from '../../integrations/supabase/client';

export async function generateImageFromDescription(
  imageDescription: string,
  aspectRatio: '16:9' | '9:16' | '1:1' | '2:3' | '3:4' = '2:3',
  referenceImageUrl?: string,
  styleReferenceImageUrl?: string
): Promise<string> {
  console.log(`🎨 Generating text-free image via Edge Function...`);
  console.log(`📝 Description: "${imageDescription.substring(0, 100)}${imageDescription.length > 100 ? '...' : ''}"`);
  
  if (styleReferenceImageUrl) {
    console.log(`🎨 Using style reference: ${styleReferenceImageUrl}`);
  }
  if (referenceImageUrl) {
    console.log(`🖼️  Using product reference: ${referenceImageUrl}`);
  }

  try {
    const { data, error } = await supabase.functions.invoke('generate-image', {
      body: {
        imageDescription,
        aspectRatio,
        referenceImageUrl,
        styleReferenceImageUrl,
      },
    });

    if (error) {
      console.error('❌ Edge function error:', error);
      throw new Error(`Failed to generate image: ${error.message}`);
    }

    if (!data || !data.success) {
      throw new Error(data?.error || 'Failed to generate image');
    }

    if (!data.imageData) {
      throw new Error('No image data in response');
    }

    console.log(`✅ Image generated successfully`);
    return data.imageData;
  } catch (error) {
    console.error(`❌ Image generation failed:`, error);
    
    if (error instanceof Error) {
      throw new Error(`Edge function generation failed: ${error.message}`);
    }
    
    throw new Error('Failed to generate image');
  }
}

