import type { AdVariant, Product, TriggerConditions, WeatherCondition, TimeOfDay, AudienceType } from '../types/dashboard'
import { getPrimaryImageUrl } from './productHelpers'

/**
 * Mock AI ad variant generation logic
 * In production, this would call an AI service (OpenAI, Anthropic, etc.)
 */

interface GenerateVariantsOptions {
  product: Product
  count?: number
  contextHints?: {
    weather?: WeatherCondition[]
    timeOfDay?: TimeOfDay[]
    audience?: AudienceType[]
  }
}

// Template variations for different contexts
const headlineTemplates = [
  (name: string) => name,
  (name: string) => `Try ${name} Today`,
  (name: string) => `${name} Special`,
  (name: string) => `New: ${name}`,
  (name: string) => `Limited Time: ${name}`,
  (name: string) => `Fresh ${name}`,
  (name: string) => `Craving ${name}?`,
  (name: string) => `${name} - Customer Favorite`,
]

const bodyTextTemplates = [
  (desc: string) => desc.substring(0, 60) + (desc.length > 60 ? '...' : ''),
  () => 'Made fresh daily with premium ingredients',
  () => 'Order ahead for quick pickup',
  () => 'Fan favorite - limited availability',
  () => 'Expertly crafted just for you',
]

const ctaTemplates = [
  'Order now',
  'Get yours',
  'Try it today',
  'Available now',
  'Tap to order',
  'Skip the line',
  'Order ahead',
  'Pre-order now',
  'Grab one before they\'re gone',
  'Express pickup available',
]

// Weather-based trigger suggestions
const weatherTriggers: Record<string, WeatherCondition[]> = {
  hot: ['sunny'],
  cold: ['drizzle', 'rainy', 'cloudy', 'snowy', 'foggy'],
  cozy: ['rainy', 'drizzle', 'stormy', 'snowy'],
  refreshing: ['sunny'],
}

// Time-based trigger suggestions
const timeTriggers: Record<string, TimeOfDay[]> = {
  breakfast: ['morning'],
  lunch: ['lunch', 'afternoon'],
  afternoon: ['afternoon', 'evening'],
  evening: ['evening', 'night'],
  allDay: ['morning', 'lunch', 'afternoon', 'evening'],
}

// Audience-based trigger suggestions
const audienceTriggers: Record<string, AudienceType[]> = {
  workers: ['office-workers', 'commuters'],
  students: ['students'],
  leisure: ['shoppers', 'tourists', 'families'],
  rush: ['commuters', 'office-workers'],
}

/**
 * Generate mock ad variants for a product
 */
export function generateAdVariants(options: GenerateVariantsOptions): Omit<AdVariant, 'id' | 'createdAt'>[] {
  const { product, count = 3, contextHints } = options
  const variants: Omit<AdVariant, 'id' | 'createdAt'>[] = []

  // Determine product category from name/description for smarter triggers
  const isHot = product.name.toLowerCase().includes('latte') || 
                product.name.toLowerCase().includes('hot') ||
                product.description.toLowerCase().includes('warm')
  
  const isCold = product.name.toLowerCase().includes('cold') || 
                 product.name.toLowerCase().includes('iced') ||
                 product.name.toLowerCase().includes('tonic')
  
  const isBreakfast = product.name.toLowerCase().includes('toast') ||
                      product.name.toLowerCase().includes('croissant') ||
                      product.name.toLowerCase().includes('bun')

  for (let i = 0; i < count; i++) {
    // Generate varied content
    const headline = headlineTemplates[i % headlineTemplates.length](product.name)
    const bodyText = bodyTextTemplates[i % bodyTextTemplates.length](product.description)
    const cta = ctaTemplates[i % ctaTemplates.length]

    // Smart trigger assignment based on product type and context hints
    const triggers: TriggerConditions = {}

    if (i === 0 && contextHints?.weather) {
      triggers.weather = contextHints.weather
    } else if (isHot) {
      triggers.weather = weatherTriggers.cold
      triggers.temperature = {
        unit: 'fahrenheit',
        max: 55,
      }
    } else if (isCold) {
      triggers.weather = weatherTriggers.hot
      triggers.temperature = {
        unit: 'fahrenheit',
        min: 65,
      }
    }

    if (i === 0 && contextHints?.timeOfDay) {
      triggers.timeOfDay = contextHints.timeOfDay
    } else if (isBreakfast) {
      triggers.timeOfDay = timeTriggers.breakfast
    } else {
      const times = Object.values(timeTriggers)
      triggers.timeOfDay = times[i % times.length]
    }

    if (i === 0 && contextHints?.audience) {
      triggers.audience = contextHints.audience
    } else {
      const audiences = Object.values(audienceTriggers)
      triggers.audience = audiences[i % audiences.length]
    }

    variants.push({
      restaurantId: product.restaurantId,
      headline,
      bodyText,
      cta,
      productId: product.id,
      imageUrl: getPrimaryImageUrl(product),
      imageDescription: `${product.name} - ${product.description}`,
      backgroundColor: '#2c1810',
      fontColor: '#ffffff',
      triggers,
      rationale: `Generated variant ${i + 1} for ${product.name} based on contextual triggers`,
      status: 'draft',
      performance: {
        views: 0,
        scans: 0,
        conversions: 0,
        dwellTime: 0,
        lastUpdated: new Date(),
      },
      priority: 5,
    })
  }

  return variants
}

/**
 * Generate a single context-optimized variant
 */
export function generateContextOptimizedVariant(
  product: Product,
  context: {
    weather: WeatherCondition
    temperature: number
    timeOfDay: TimeOfDay
    audience: AudienceType
  }
): Omit<AdVariant, 'id' | 'createdAt'> {
  // Context-aware content generation
  let headline = product.name
  let bodyText = product.description.substring(0, 60) + '...'
  let cta = 'Order now'

  // Weather-based customization
  if (context.weather === 'rainy' || context.weather === 'drizzle') {
    headline = `Rainy Day Comfort: ${product.name}`
    bodyText = 'Warm up and stay cozy'
    cta = 'Escape the rain'
  } else if (context.weather === 'sunny' && context.temperature > 70) {
    headline = `Beat the Heat: ${product.name}`
    bodyText = 'Cool down with something refreshing'
    cta = 'Refresh now'
  } else if (context.temperature < 45) {
    headline = `Warm Up with ${product.name}`
    bodyText = 'Perfect for cold days'
    cta = 'Get cozy'
  }

  // Time-based customization
  if (context.timeOfDay === 'morning') {
    cta = 'Start your day right'
  } else if (context.timeOfDay === 'lunch') {
    cta = 'Quick lunch option'
  } else if (context.timeOfDay === 'afternoon') {
    cta = 'Afternoon treat'
  } else if (context.timeOfDay === 'evening') {
    cta = 'Evening pick-me-up'
  }

  // Audience-based customization
  if (context.audience === 'commuters') {
    bodyText = 'Quick grab-and-go - ready in 2 minutes'
    cta = 'Order ahead'
  } else if (context.audience === 'students') {
    bodyText = 'Student favorite - fuel for your day'
  } else if (context.audience === 'office-workers') {
    bodyText = 'Perfect desk companion'
  }

  return {
    restaurantId: product.restaurantId,
    headline,
    bodyText,
    cta,
    productId: product.id,
    imageUrl: getPrimaryImageUrl(product),
    imageDescription: `${product.name} - ${bodyText}`,
    backgroundColor: '#2c1810',
    fontColor: '#ffffff',
    triggers: {
      weather: [context.weather],
      temperature: {
        unit: 'fahrenheit',
        min: context.temperature - 10,
        max: context.temperature + 10,
      },
      timeOfDay: [context.timeOfDay],
      audience: [context.audience],
    },
    rationale: `Context-optimized for ${context.weather} weather, ${context.temperature}°F, ${context.timeOfDay} targeting ${context.audience}`,
    status: 'draft',
    performance: {
      views: 0,
      scans: 0,
      conversions: 0,
      dwellTime: 0,
      lastUpdated: new Date(),
    },
    priority: 5,
  }
}

/**
 * Analyze a variant's potential performance based on triggers
 */
export function analyzeVariantPotential(variant: AdVariant): {
  score: number
  strengths: string[]
  suggestions: string[]
} {
  const strengths: string[] = []
  const suggestions: string[] = []
  let score = 50 // Base score

  // Check trigger specificity
  const triggerCount = [
    variant.triggers.weather?.length || 0,
    variant.triggers.timeOfDay?.length || 0,
    variant.triggers.audience?.length || 0,
    variant.triggers.temperature ? 1 : 0,
  ].filter(Boolean).length

  if (triggerCount >= 3) {
    score += 20
    strengths.push('Well-targeted with multiple triggers')
  } else if (triggerCount < 2) {
    score -= 10
    suggestions.push('Add more triggers for better targeting')
  }

  // Check content quality
  if (variant.headline.length > 5 && variant.headline.length < 60) {
    score += 10
    strengths.push('Headline length is optimal')
  } else if (variant.headline.length > 60) {
    suggestions.push('Shorten headline for better readability')
  }

  if (variant.bodyText.length > 20 && variant.bodyText.length < 100) {
    score += 10
    strengths.push('Body text is concise and engaging')
  } else if (variant.bodyText.length > 100) {
    suggestions.push('Shorten body text for quick scanning')
  }

  if (variant.cta.length > 5 && variant.cta.length < 25) {
    score += 10
    strengths.push('CTA is clear and actionable')
  } else {
    suggestions.push('Use a clear, short call-to-action')
  }

  return {
    score: Math.min(100, Math.max(0, score)),
    strengths,
    suggestions,
  }
}
