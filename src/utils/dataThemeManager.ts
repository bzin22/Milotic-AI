import * as bluebottleData from './mockLocationData';
import * as cavaData from './cavaMockData';
import * as nayaData from './nayaMockData';
import * as springboneData from './springboneMockData';
import * as souvlaData from './souvlaMockData';
import * as allbirdsData from './allbirdsMockData';
import * as peetsData from './peetsMockData';
import type { DashboardDataSet } from '../types/dashboard';
import { normalizeMockDataSet } from './mockDataNormalizer';

export type DataTheme =
  | 'bluebottle'
  | 'cava'
  | 'naya'
  | 'springbone'
  | 'souvla'
  | 'allbirds'
  | 'peets';

export interface DataThemeConfig {
  id: DataTheme;
  name: string;
  description: string;
  brandColor: string;
}

export const dataThemes: Record<DataTheme, DataThemeConfig> = {
  bluebottle: {
    id: 'bluebottle',
    name: 'Blue Bottle Coffee',
    description: 'Specialty coffee shop with artisanal drinks and pastries',
    brandColor: '#0066cc',
  },
  cava: {
    id: 'cava',
    name: 'CAVA',
    description: 'Mediterranean fast-casual restaurant with customizable bowls',
    brandColor: '#c7552a',
  },
  naya: {
    id: 'naya',
    name: 'Naya Delights',
    description: 'Rose water drinks and floral treats',
    brandColor: '#E91E63',
  },
  springbone: {
    id: 'springbone',
    name: 'Springbone Kitchen',
    description: 'Bone broth bowls and wellness-focused cuisine',
    brandColor: '#2D5F3F',
  },
  souvla: {
    id: 'souvla',
    name: 'Souvla',
    description: 'Fast-fine Greek rotisserie with Bay Area locations',
    brandColor: '#1A5A8C',
  },
  allbirds: {
    id: 'allbirds',
    name: 'Allbirds SF Collective',
    description: 'Bay Area retail cluster featuring sustainable footwear drops',
    brandColor: '#83c5c6',
  },
  peets: {
    id: 'peets',
    name: 'Peet\'s Coffee',
    description: 'Legacy Bay Area coffee bar with seasonal beverages and pastries',
    brandColor: '#4B2D20',
  },
};

export function getDataThemeConfig(theme: DataTheme): DataThemeConfig {
  return dataThemes[theme];
}

export function getAllDataThemes(): DataThemeConfig[] {
  return Object.values(dataThemes);
}

function loadRawMockData(theme: DataTheme) {
  let rawData;
  switch (theme) {
    case 'bluebottle':
      rawData = bluebottleData.getAllMockData();
      break;
    case 'cava':
      rawData = cavaData.getAllMockData();
      break;
    case 'naya':
      rawData = nayaData.getAllMockData();
      break;
    case 'springbone':
      rawData = springboneData.getAllMockData();
      break;
    case 'souvla':
      rawData = souvlaData.getAllMockData();
      break;
    case 'allbirds':
      rawData = allbirdsData.getAllMockData();
      break;
    case 'peets':
      rawData = peetsData.getAllMockData();
      break;
    default:
      rawData = bluebottleData.getAllMockData();
  }
  return rawData;
}

export function getRawMockDataForTheme(theme: DataTheme) {
  return loadRawMockData(theme);
}

export function getMockDataForTheme(theme: DataTheme): DashboardDataSet {
  const rawData = loadRawMockData(theme);
  
  return normalizeMockDataSet(rawData);
}
