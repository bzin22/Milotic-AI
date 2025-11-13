import type {
  CurrentContext,
  WeatherCondition,
  TimeOfDay,
  AudienceType,
  NearbyEvent,
  EventType,
  FootTrafficLevel,
} from '../types/dashboard'

/**
 * Mock context simulation for real-time updates
 * In production, this would fetch from weather APIs, event APIs, foot traffic sensors, etc.
 */

const defaultLocation = { lat: 40.7359, lng: -73.9911 }

// Define possible weather transitions based on current conditions
const weatherTransitions: Record<WeatherCondition, WeatherCondition[]> = {
  sunny: ['sunny', 'cloudy', 'cloudy'],
  cloudy: ['cloudy', 'cloudy', 'drizzle', 'sunny'],
  drizzle: ['drizzle', 'rainy', 'cloudy'],
  rainy: ['rainy', 'drizzle', 'stormy'],
  snowy: ['snowy', 'cloudy', 'foggy'],
  foggy: ['foggy', 'cloudy', 'drizzle'],
  stormy: ['stormy', 'rainy', 'drizzle'],
  'extreme-heat': ['extreme-heat', 'sunny', 'windy'],
  'extreme-cold': ['extreme-cold', 'snowy', 'cloudy'],
  windy: ['windy', 'sunny', 'cloudy'],
}

interface EventTemplate {
  title: string
  venue: string
  type: EventType
  location: { lat: number; lng: number }
  distance: number
}

const eventTemplates: Record<TimeOfDay, EventTemplate[]> = {
  morning: [
    {
      title: 'Morning rush hour',
      venue: 'Broadway & 16th',
      type: 'rush-hour',
      location: defaultLocation,
      distance: 0.05,
    },
    {
      title: 'Coffee hour crowd',
      venue: 'Union Square West',
      type: 'community',
      location: { lat: 40.7355, lng: -73.9913 },
      distance: 0.1,
    },
  ],
  lunch: [
    {
      title: 'Union Square Greenmarket',
      venue: 'Union Square Park',
      type: 'market-day',
      location: defaultLocation,
      distance: 0.1,
    },
    {
      title: 'Midday shopping crowd',
      venue: 'Fifth Avenue',
      type: 'community',
      location: { lat: 40.7372, lng: -73.9905 },
      distance: 0.4,
    },
  ],
  afternoon: [
    {
      title: 'NYU afternoon classes',
      venue: 'Washington Square',
      type: 'community',
      location: { lat: 40.7295, lng: -73.9965 },
      distance: 0.8,
    },
    {
      title: 'Tourist peak hours',
      venue: 'Flatiron Plaza',
      type: 'community',
      location: { lat: 40.7411, lng: -73.9897 },
      distance: 0.6,
    },
  ],
  evening: [
    {
      title: 'Concert at Madison Square Garden',
      venue: 'Madison Square Garden',
      type: 'concert',
      location: { lat: 40.7505, lng: -73.9934 },
      distance: 0.9,
    },
    {
      title: 'Dinner rush',
      venue: 'Gramercy',
      type: 'community',
      location: { lat: 40.7386, lng: -73.9838 },
      distance: 0.7,
    },
  ],
  night: [
    {
      title: 'Late night bar crowd',
      venue: 'Lower East Side',
      type: 'community',
      location: { lat: 40.7203, lng: -73.9866 },
      distance: 1.2,
    },
    {
      title: 'Night shift workers',
      venue: 'Flatiron District',
      type: 'rush-hour',
      location: { lat: 40.741, lng: -73.9897 },
      distance: 0.5,
    },
  ],
  'late-night': [
    {
      title: 'Nightlife crowd',
      venue: 'Meatpacking District',
      type: 'festival',
      location: { lat: 40.7409, lng: -74.0071 },
      distance: 1.4,
    },
  ],
}

function instantiateEvent(template: EventTemplate, index: number): NearbyEvent {
  const startsAt = new Date(Date.now() + index * 60 * 60 * 1000)
  return {
    id: `sim-event-${template.type}-${index}-${startsAt.getTime()}`,
    title: template.title,
    description: `${template.title} near ${template.venue}`,
    type: template.type,
    venue: template.venue,
    startsAt,
    endsAt: new Date(startsAt.getTime() + 2 * 60 * 60 * 1000),
    location: template.location,
    distanceMiles: template.distance + Math.random() * 0.2,
    source: 'manual',
  }
}

/**
 * Determine time of day based on current hour
 */
export function getCurrentTimeOfDay(): TimeOfDay {
  const hour = new Date().getHours()
  
  if (hour >= 5 && hour < 12) return 'morning'
  if (hour >= 12 && hour < 14) return 'lunch'
  if (hour >= 14 && hour < 17) return 'afternoon'
  if (hour >= 17 && hour < 21) return 'evening'
  return 'night'
}

/**
 * Determine audience based on time of day and other factors
 */
export function determineAudience(_timeOfDay: TimeOfDay, dayOfWeek: number): AudienceType {
  const hour = new Date().getHours()
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6
  
  if (isWeekend) {
    if (hour >= 10 && hour < 16) return 'shoppers'
    if (hour >= 16 && hour < 20) return 'families'
    return 'tourists'
  }
  
  // Weekday logic
  if (hour >= 7 && hour < 9) return 'commuters'
  if (hour >= 9 && hour < 17) return 'office-workers'
  if (hour >= 17 && hour < 19) return 'commuters'
  if (hour >= 14 && hour < 16) return 'students'
  
  return 'shoppers'
}

/**
 * Determine foot traffic level based on time and conditions
 */
export function determineFootTraffic(
  _timeOfDay: TimeOfDay,
  weather: WeatherCondition,
  dayOfWeek: number
): FootTrafficLevel {
  const hour = new Date().getHours()
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6
  
  // Bad weather reduces foot traffic
  if (weather === 'stormy' || weather === 'snowy') {
    return 'low'
  }
  
  // Weekend patterns
  if (isWeekend) {
    if (hour >= 10 && hour < 18) return 'very-high'
    return 'medium'
  }
  
  // Weekday patterns - rush hours
  if (hour >= 7 && hour < 9) return 'high'
  if (hour >= 12 && hour < 14) return 'high'
  if (hour >= 17 && hour < 19) return 'high'
  
  // Regular business hours
  if (hour >= 9 && hour < 17) return 'medium'
  
  return 'low'
}

/**
 * Simulate weather changes (random but realistic transitions)
 */
export function simulateWeatherChange(currentWeather: WeatherCondition): WeatherCondition {
  const possibleWeathers = weatherTransitions[currentWeather]
  return possibleWeathers[Math.floor(Math.random() * possibleWeathers.length)]
}

/**
 * Simulate temperature changes (gradual, realistic)
 */
export function simulateTemperatureChange(
  currentTemp: number,
  weather: WeatherCondition,
  timeOfDay: TimeOfDay
): number {
  let change = 0
  
  // Temperature tends to rise during day, fall at night
  if (timeOfDay === 'morning' || timeOfDay === 'lunch') {
    change += Math.random() * 2 - 0.5 // Slight warming
  } else if (timeOfDay === 'evening' || timeOfDay === 'night') {
    change -= Math.random() * 2 - 0.5 // Slight cooling
  }
  
  // Weather effects
  if (weather === 'sunny') {
    change += Math.random() * 1.5
  } else if (weather === 'rainy' || weather === 'drizzle') {
    change -= Math.random() * 1
  } else if (weather === 'snowy') {
    change -= Math.random() * 2
  }
  
  // Small random variation
  change += Math.random() * 1 - 0.5
  
  // Keep temperature in reasonable bounds
  const newTemp = Math.round(currentTemp + change)
  return Math.max(25, Math.min(95, newTemp))
}

/**
 * Get nearby events based on time of day
 */
export function getNearbyEvents(timeOfDay: TimeOfDay, dayOfWeek: number): NearbyEvent[] {
  const templates = [...eventTemplates[timeOfDay]]
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6
  
  if (isWeekend) {
    templates.push({
      title: 'Street fair',
      venue: 'Union Square East',
      type: 'festival',
      location: defaultLocation,
      distance: 0.2,
    })
  }
  
  const count = Math.random() > 0.5 ? 2 : 1
  const sampled = templates.sort(() => Math.random() - 0.5).slice(0, count)
  return sampled.map(instantiateEvent)
}

/**
 * Generate a complete updated context
 */
export function generateUpdatedContext(currentContext: CurrentContext): CurrentContext {
  const now = new Date()
  const timeOfDay = getCurrentTimeOfDay()
  const dayOfWeek = now.getDay()
  
  // Sometimes weather changes, sometimes it stays the same
  const weatherChange = Math.random()
  const weather = weatherChange > 0.8 
    ? simulateWeatherChange(currentContext.weather)
    : currentContext.weather
  
  const temperature = simulateTemperatureChange(
    currentContext.temperature,
    weather,
    timeOfDay
  )
  const humidity = Math.max(
    30,
    Math.min(95, weather === 'rainy' || weather === 'drizzle' ? currentContext.humidity + 5 : currentContext.humidity + (Math.random() * 4 - 2))
  )
  const windSpeed = Math.max(
    0,
    Math.min(30, currentContext.windSpeed + (Math.random() * 4 - 2))
  )
  
  const audience = determineAudience(timeOfDay, dayOfWeek)
  const footTraffic = determineFootTraffic(timeOfDay, weather, dayOfWeek)
  const nearbyEvents = getNearbyEvents(timeOfDay, dayOfWeek)
  
  return {
    ...currentContext,
    capturedAt: now,
    weather,
    temperature,
    timeOfDay,
    audience,
    footTraffic,
    temperatureUnit: currentContext.temperatureUnit || 'fahrenheit',
    humidity,
    windSpeed,
    nearbyEvents,
  }
}

/**
 * Create an interval to update context periodically
 */
export function startContextSimulation(
  updateCallback: (context: CurrentContext) => void,
  initialContext: CurrentContext,
  intervalMs: number = 60000 // Default: 1 minute
): () => void {
  let currentContext = initialContext
  
  const intervalId = setInterval(() => {
    currentContext = generateUpdatedContext(currentContext)
    updateCallback(currentContext)
  }, intervalMs)
  
  // Return cleanup function
  return () => clearInterval(intervalId)
}

/**
 * Get a realistic initial context based on actual current time
 */
export function getInitialContext(_location?: string): CurrentContext {
  const now = new Date()
  const dayOfWeek = now.getDay()
  const timeOfDay = getCurrentTimeOfDay()
  const locationHint = _location?.toLowerCase() ?? ''
  
  // Set realistic initial weather based on season (mock)
  const month = now.getMonth()
  let weather: WeatherCondition = 'cloudy'
  let baseTemp = 50

  if (locationHint.includes('union') || locationHint.includes('square')) {
    baseTemp += 2
  } else if (locationHint.includes('brooklyn')) {
    baseTemp -= 1
  }
  
  if (month >= 5 && month <= 8) {
    // Summer
    weather = Math.random() > 0.3 ? 'sunny' : 'cloudy'
    baseTemp = 75
  } else if (month >= 11 || month <= 2) {
    // Winter
    weather = Math.random() > 0.5 ? 'cloudy' : 'drizzle'
    baseTemp = 35
  } else if (month >= 3 && month <= 4) {
    // Spring
    weather = 'drizzle'
    baseTemp = 55
  } else {
    // Fall
    weather = 'cloudy'
    baseTemp = 50
  }
  
  const temperature = baseTemp + Math.floor(Math.random() * 15 - 5)
  const audience = determineAudience(timeOfDay, dayOfWeek)
  const footTraffic = determineFootTraffic(timeOfDay, weather, dayOfWeek)
  const nearbyEvents = getNearbyEvents(timeOfDay, dayOfWeek)
  
  return {
    locationId: null,
    capturedAt: now,
    weather,
    temperature,
    temperatureUnit: 'fahrenheit',
    humidity: Math.round(Math.random() * 40 + 40),
    windSpeed: Math.round(Math.random() * 8 + 2),
    timeOfDay,
    audience,
    footTraffic,
    nearbyEvents,
  }
}
