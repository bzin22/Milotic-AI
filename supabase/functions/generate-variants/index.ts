import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
}

interface GenerateVariantsRequest {
  product: Product;
  count?: number;
  customPrompt?: string;
  selectedContexts?: string[];
  themeDescription?: string;
}

interface TriggerConditions {
  weather?: string[];
  temperature?: {
    min?: number;
    max?: number;
    unit: 'fahrenheit' | 'celsius';
  };
  humidity?: {
    min?: number;
    max?: number;
  };
  windSpeed?: {
    min?: number;
    max?: number;
  };
  timeOfDay?: string[];
  audience?: string[];
  eventType?: string[];
  footTraffic?: string[];
  tags?: string[];
}

interface VariantOption {
  imageDescription: string;
  headline: string;
  bodyText: string;
  backgroundColor: string;
  fontColor: string;
  triggers: TriggerConditions;
  rationale: string;
}

const MODEL = 'gpt-5';
const MAX_OUTPUT_TOKENS = 1600;
const VARIANT_INSTRUCTIONS = `You are an expert advertising strategist creating cohesive digital signage campaigns for adaptive smart displays. Produce commercially polished, on-brand ad concepts that strictly match the requested JSON schema. Ensure every variant includes a text-free hero image description, compelling copy, high-contrast color pairing, and contextually sound trigger rules. Never include placeholder text or deviate from the schema.`;

function mapContextsToTriggerHints(contexts: string[]): string {
  const contextMap: Record<string, string> = {
    'cold-weather': 'cold weather (temperature below 50°F, weather: cloudy, rainy, snowy)',
    'hot-weather': 'hot weather (temperature above 75°F, weather: sunny)',
    'rain': 'rainy conditions (weather: rainy, drizzle, stormy)',
    'early-morning': 'early morning time (timeOfDay: morning, audience: commuters)',
    'lunch-rush': 'lunch rush hour (timeOfDay: lunch, audience: office-workers)',
    'evening': 'evening time (timeOfDay: evening, audience: commuters, families)',
    'commuters': 'commuters audience (audience: commuters, timeOfDay: morning, evening)',
    'students': 'students audience (audience: students, timeOfDay: afternoon)',
    'office-workers': 'office workers audience (audience: office-workers, timeOfDay: lunch, afternoon)',
    'weekend': 'weekend context (audience: families, shoppers, tourists)',
  };
  
  return contexts.map(c => contextMap[c] || c).join(', ');
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const apiKey = Deno.env.get('OPENAI_API_KEY');
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY not configured in Supabase secrets');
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
    console.log('Variant generation request from user:', user.email);

    const {
      product,
      count = 3,
      customPrompt,
      selectedContexts,
      themeDescription,
    }: GenerateVariantsRequest = await req.json();

    if (!product || !product.name || !product.description) {
      throw new Error('Invalid product data');
    }

    if (count < 1 || count > 5) {
      throw new Error('Variant count must be between 1 and 5');
    }

    console.log(`Generating ${count} variant(s) for "${product.name}"`);

    const contextHints = selectedContexts && selectedContexts.length > 0
      ? `\n\nIMPORTANT: Focus these variants on the following contexts: ${mapContextsToTriggerHints(selectedContexts)}\nEnsure the triggers reflect these contexts.`
      : '';

    const customInstructions = customPrompt
      ? `\n\nAdditional instructions from the strategist: ${customPrompt}`
      : '';

    const themeGuidelines = themeDescription
      ? `\n\nBrand Style Guidelines: ${themeDescription}\nEnsure all generated variants align with this brand identity. The visual style, tone, and overall aesthetic should reflect these brand guidelines.`
      : '';

    const prompt = `Product Details:
- Name: ${product.name}
- Description: ${product.description}
- Price: $${product.price}

Deployment Context:
- These assets run on adaptive digital signage with text overlays rendered separately.
- Text overlay appears at the bottom 30% of the image as a gradient from the backgroundColor.
- Prioritize polished retail imagery with the product as the hero subject.
- Align trigger logic with Reframe schema (weather, temperatureMin/Max, timeOfDay, audience, eventType).
${contextHints}

It's very important that you also follow any custom guidelines the user has provided (included below if any):
${themeGuidelines}${customInstructions}

Task:
Produce ${count} distinct ad variant option${count > 1 ? 's' : ''} that satisfy every schema field with production-ready detail. Each variant must feel unique yet consistent with the brand voice. Align trigger logic with the Reframe schema (weather, temperature ranges, humidity, windSpeed, timeOfDay, audience, eventType, footTraffic, tags) so each option is deployable without manual editing.

CRITICAL for imageDescription:
You MUST design the bottom portion of the image to work harmoniously with your chosen backgroundColor. In the imageDescription, explicitly specify what should appear in the bottom 30% of the image (colors, gradients, shadows, or backgrounds) that will blend well with the backgroundColor overlay you've selected. Consider:
- If backgroundColor is dark, the bottom of the image should use darker tones or shadows
- If backgroundColor is light, the bottom should have lighter, brighter elements
- The bottom area should create visual cohesion with the overlay gradient
- Avoid high contrast between the image bottom and the backgroundColor

Return a JSON object with a "variants" array containing ${count} variant objects. Each variant must have:
- imageDescription: string (detailed description for image generation, including bottom 30% design)
- headline: string (max 60 characters)
- bodyText: string (max 100 characters)
- backgroundColor: string (hex color like #RRGGBB)
- fontColor: string (hex color like #RRGGBB)
- triggers: object with optional fields (weather, temperature, humidity, windSpeed, timeOfDay, audience, eventType, footTraffic, tags)
- rationale: string (max 200 characters, explain effectiveness without "AI recommends" phrases)`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          {
            role: 'system',
            content: VARIANT_INSTRUCTIONS,
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        response_format: { type: 'json_object' },
        max_completion_tokens: MAX_OUTPUT_TOKENS,
        reasoning_effort: "minimal"
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`OpenAI API error: ${error}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    
    if (!content) {
      throw new Error('No content in OpenAI response');
    }

    const parsed = JSON.parse(content);
    const rawVariants = parsed.variants || [];

    if (rawVariants.length === 0) {
      throw new Error('No variants generated');
    }

    // Normalize the variants to ensure arrays are arrays
    const variants = rawVariants.map((variant: any) => ({
      ...variant,
      triggers: {
        weather: Array.isArray(variant.triggers?.weather) ? variant.triggers.weather : undefined,
        temperature: variant.triggers?.temperature || undefined,
        humidity: variant.triggers?.humidity || undefined,
        windSpeed: variant.triggers?.windSpeed || undefined,
        timeOfDay: Array.isArray(variant.triggers?.timeOfDay) ? variant.triggers.timeOfDay : undefined,
        audience: Array.isArray(variant.triggers?.audience) ? variant.triggers.audience : undefined,
        eventType: Array.isArray(variant.triggers?.eventType) ? variant.triggers.eventType : undefined,
        footTraffic: Array.isArray(variant.triggers?.footTraffic) ? variant.triggers.footTraffic : undefined,
        tags: Array.isArray(variant.triggers?.tags) ? variant.triggers.tags : undefined,
      },
    }));

    console.log(`Successfully generated ${variants.length} variant(s)`);

    return new Response(
      JSON.stringify({
        success: true,
        variants,
      }),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (error) {
    console.error('Error generating variants:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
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

