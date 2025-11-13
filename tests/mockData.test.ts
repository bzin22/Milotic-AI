import { describe, it, expect } from 'vitest';
import { dataThemes, getRawMockDataForTheme, type DataTheme } from '../src/utils/dataThemeManager';
import { normalizeMockDataSet } from '../src/utils/mockDataNormalizer';

const themeIds = Object.keys(dataThemes) as DataTheme[];

describe('mock data normalization', () => {
  themeIds.forEach((theme) => {
    it(`normalizes ${theme} dataset`, () => {
      const legacy = getRawMockDataForTheme(theme);

      expect(() => normalizeMockDataSet(legacy)).not.toThrow();

      const dataset = normalizeMockDataSet(legacy);

      expect(dataset.products.every((product) => product.assets.length > 0)).toBe(true);
      expect(dataset.adVariants.every((variant) => !!variant.performance)).toBe(true);

      dataset.locationDeployments.forEach((deployment) => {
        expect(deployment.performance).toBeDefined();
        expect(typeof deployment.performance?.dwellTime).toBe('number');
      });

      dataset.deviceAds.forEach((assignment) => {
        expect(assignment.deployedAt).toBeInstanceOf(Date);
        expect(Number.isNaN(assignment.deployedAt.getTime())).toBe(false);
      });
    });
  });
});
