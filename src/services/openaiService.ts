import OpenAI from 'openai';
import { zodTextFormat } from 'openai/helpers/zod';
import { z } from 'zod';
import type { Product, TriggerConditions } from '../types/dashboard';
import { openaiApiKeyAtom } from '../store/atoms';
import { getDefaultStore } from 'jotai';

function getApiKey(): string | undefined {
  const store = getDefaultStore();
  const storedKey = store.get(openaiApiKeyAtom);
  const envKey = import.meta.env.VITE_OPENAI_API_KEY;
  return storedKey || envKey;
}

const MODEL = import.meta.env.VITE_OPENAI_AD_MODEL?.trim() || 'gpt-5';
const MAX_OUTPUT_TOKENS = 1600;
const VARIANT_INSTRUCTIONS = `You are an expert advertising strategist creating cohesive digital signage campaigns for adaptive smart displays. Produce commercially polished, on-brand ad concepts that strictly match the requested JSON schema. Ensure every variant includes a text-free hero image description, compelling copy, high-contrast color pairing, and contextually sound trigger rules. Never include placeholder text or deviate from the schema.`;

let openai: OpenAI | null = null;
let lastApiKey: string | undefined = undefined;

function getOpenAIClient(): OpenAI {
  const currentApiKey = getApiKey();
  
  if (currentApiKey !== lastApiKey) {
    openai = null;
    lastApiKey = currentApiKey;
  }

  if (openai) {
    return openai;
  }

  if (!currentApiKey || currentApiKey === 'your_api_key_here') {
    throw new Error(
      'OpenAI API key not configured. Please add VITE_OPENAI_API_KEY to your .env.local file or configure it in Settings.'
    );
  }

  try {
    openai = new OpenAI({
      apiKey: currentApiKey,
      dangerouslyAllowBrowser: true,
    });
    return openai;
  } catch (error) {
    console.error('Failed to initialize OpenAI client:', error);
    throw new Error(
      'Unable to initialize OpenAI client. Please verify your API key configuration.'
    );
  }
}

const weatherOptions = ['sunny', 'cloudy', 'rainy', 'drizzle', 'snowy', 'foggy', 'stormy', 'windy', 'extreme-heat', 'extreme-cold'] as const;
const timeOfDayOptions = ['morning', 'lunch', 'afternoon', 'evening', 'night', 'late-night'] as const;
const audienceOptions = ['commuters', 'office-workers', 'students', 'shoppers', 'tourists', 'families'] as const;
const eventOptions = ['market-day', 'concert', 'sports-game', 'festival', 'holiday', 'rush-hour', 'community', 'conference'] as const;
const footTrafficOptions = ['low', 'medium', 'high', 'very-high'] as const;

const rangeSchema = z.object({
  min: z.number().nullable(),
  max: z.number().nullable(),
});

const TriggerConditionsSchema = z.object({
  weather: z.array(z.enum(weatherOptions)).nullable(),
  temperature: rangeSchema.extend({
    unit: z.enum(['fahrenheit', 'celsius']).default('fahrenheit'),
  }).nullable(),
  humidity: rangeSchema.nullable(),
  windSpeed: rangeSchema.nullable(),
  timeOfDay: z.array(z.enum(timeOfDayOptions)).nullable(),
  audience: z.array(z.enum(audienceOptions)).nullable(),
  eventType: z.array(z.enum(eventOptions)).nullable(),
  footTraffic: z.array(z.enum(footTrafficOptions)).nullable(),
  tags: z.array(z.string()).nullable(),
});

const RawVariantOptionSchema = z.object({
  imageDescription: z.string().describe('Detailed description for generating a text-free product image suitable for digital signage. MUST include specific instructions for the bottom 30% of the image to ensure it works harmoniously with the chosen backgroundColor overlay - specify colors, lighting, and composition for the lower portion that will complement the text overlay gradient.'),
  headline: z.string().max(60).describe('Catchy headline that grabs attention (max 60 characters)'),
  bodyText: z.string().max(100).describe('Engaging body text highlighting product benefit (max 100 characters)'),
  backgroundColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).describe('Hex color for overlay background gradient'),
  fontColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).describe('Hex color for overlay text'),
  triggers: TriggerConditionsSchema.describe('Smart trigger conditions determining when this ad should display'),
  rationale: z.string().max(200).describe('Brief explanation (max 200 characters) of why this ad variant would be effective given the triggers, product, and context. Focus on how the timing, weather, or audience triggers make this messaging particularly relevant. Write directly about effectiveness - do NOT use phrases like "AI recommends", "AI suggests", or "AI flags".'),
});

const VariantOptionsResponseSchema = z.object({
  variants: z.array(RawVariantOptionSchema),
});

type RawTriggerConditions = z.infer<typeof TriggerConditionsSchema>;
type RawVariantOption = z.infer<typeof RawVariantOptionSchema>;

export type VariantOption = Omit<RawVariantOption, 'triggers'> & { triggers: TriggerConditions };

const normalizeRange = (
  range?: { min: number | null; max: number | null | undefined } | null,
) => {
  if (!range) return undefined;
  const hasMin = typeof range.min === 'number';
  const hasMax = typeof range.max === 'number';
  if (!hasMin && !hasMax) return undefined;
  return {
    min: hasMin ? range.min ?? undefined : undefined,
    max: hasMax ? range.max ?? undefined : undefined,
  };
};

function normalizeTriggers(triggers: RawTriggerConditions): TriggerConditions {
  const normalized: TriggerConditions = {};

  if (triggers.weather && triggers.weather.length > 0) {
    normalized.weather = triggers.weather;
  }
  if (triggers.timeOfDay && triggers.timeOfDay.length > 0) {
    normalized.timeOfDay = triggers.timeOfDay;
  }
  if (triggers.audience && triggers.audience.length > 0) {
    normalized.audience = triggers.audience;
  }
  if (triggers.eventType && triggers.eventType.length > 0) {
    normalized.eventType = triggers.eventType;
  }
  if (triggers.footTraffic && triggers.footTraffic.length > 0) {
    normalized.footTraffic = triggers.footTraffic;
  }
  if (triggers.tags && triggers.tags.length > 0) {
    normalized.tags = triggers.tags;
  }

  const temperature = normalizeRange(triggers.temperature);
  if (temperature) {
    normalized.temperature = {
      ...temperature,
      unit: triggers.temperature?.unit ?? 'fahrenheit',
    };
  }

  const humidity = normalizeRange(triggers.humidity);
  if (humidity) {
    normalized.humidity = humidity;
  }

  const windSpeed = normalizeRange(triggers.windSpeed);
  if (windSpeed) {
    normalized.windSpeed = windSpeed;
  }

  return normalized;
}

function normalizeVariant(option: RawVariantOption): VariantOption {
  return {
    ...option,
    triggers: normalizeTriggers(option.triggers),
  };
}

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

  try {
    const client = getOpenAIClient();

    console.log(`\n🤖 Generating ${count} variant option${count > 1 ? 's' : ''} for "${product.name}" with OpenAI...`);
    if (customPrompt) {
      console.log(`📝 Custom prompt: "${customPrompt}"`);
    }
    if (selectedContexts && selectedContexts.length > 0) {
      console.log(`🎯 Target contexts: ${selectedContexts.join(', ')}`);
    }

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
- Avoid high contrast between the image bottom and the backgroundColor`;

    const completion = await client.responses.parse({
      model: MODEL,
      instructions: VARIANT_INSTRUCTIONS,
      input: prompt,
      text: {
        format: zodTextFormat(VariantOptionsResponseSchema, 'variant_options'),
      },
      max_completion_tokens: MAX_OUTPUT_TOKENS,
      reasoning_effort: "minimal"
    });

    const parsed = completion.output_parsed;
    const normalized = parsed?.variants?.map(normalizeVariant) ?? [];

    if (normalized.length === 0) {
      throw new Error('No variant options generated');
    }

    console.log(`✅ Generated ${normalized.length} variant option${normalized.length > 1 ? 's' : ''} successfully\n`);

    return normalized;
  } catch (error) {
    console.error('❌ Variant option generation failed:', error);

    if (error instanceof Error) {
      throw new Error(`OpenAI generation failed: ${error.message}`);
    }

    throw new Error('Failed to generate variant options');
  }
}

export function isOpenAIConfigured(): boolean {
  const apiKey = getApiKey();
  return !!(apiKey && apiKey !== 'your_api_key_here');
}
