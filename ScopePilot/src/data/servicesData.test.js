import { describe, it, expect } from 'vitest';
import { 
  getIntelligenceForEstimate, 
  getRoiMetricsForEstimate, 
  getLeadScoreDetailsForEstimate 
} from './servicesData';

describe('servicesData pure helper functions', () => {
  
  describe('getIntelligenceForEstimate', () => {
    it('returns null if estimate has no serviceCategory', () => {
      expect(getIntelligenceForEstimate(null)).toBeNull();
      expect(getIntelligenceForEstimate({})).toBeNull();
    });

    it('generates correct tech stack and team for landing page web dev', () => {
      const estimate = {
        serviceCategory: 'web_dev',
        servicePackage: 'landing_page',
        timeline: 'standard'
      };
      const result = getIntelligenceForEstimate(estimate);
      expect(result.techStack).toContain('React');
      expect(result.techStack).toContain('Tailwind CSS');
      expect(result.team).toContain('1 Frontend Engineer');
      expect(result.risks[0]).toContain('Minimal scope risk');
    });

    it('adds rush prioritisation warning to risk assessments when timeline is rush', () => {
      const estimate = {
        serviceCategory: 'web_dev',
        servicePackage: 'landing_page',
        timeline: 'rush'
      };
      const result = getIntelligenceForEstimate(estimate);
      expect(result.risks).toContain('Accelerated timeline: Requires active participation with client feedback loop within 24h.');
    });
  });

  describe('getRoiMetricsForEstimate', () => {
    it('returns empty array if no serviceCategory is defined', () => {
      expect(getRoiMetricsForEstimate(null)).toEqual([]);
    });

    it('always includes QA review by default', () => {
      const estimate = {
        serviceCategory: 'web_dev',
        total: 1000
      };
      const result = getRoiMetricsForEstimate(estimate);
      expect(result[0].title).toBe('Full QA review included');
    });

    it('includes architecture sign-off for Professional and Enterprise tiers', () => {
      const estimate = {
        serviceCategory: 'web_dev',
        total: 8000 // Professional tier (>= 7000)
      };
      const result = getRoiMetricsForEstimate(estimate);
      const titles = result.map(r => r.title);
      expect(titles).toContain('Architecture sign-off included');
    });
  });

  describe('getLeadScoreDetailsForEstimate', () => {
    it('returns Unknown Fit if no estimate is provided', () => {
      const result = getLeadScoreDetailsForEstimate(null);
      expect(result.label).toBe('Unknown Fit');
    });

    it('correctly labels high score as Tier-A lead', () => {
      const result = getLeadScoreDetailsForEstimate({ leadScore: 85 });
      expect(result.label).toBe('Tier-A Lead (High Fit)');
      expect(result.color).toContain('emerald');
    });

    it('correctly labels medium score as Tier-B lead', () => {
      const result = getLeadScoreDetailsForEstimate({ leadScore: 55 });
      expect(result.label).toBe('Tier-B Lead (Medium Fit)');
      expect(result.color).toContain('amber');
    });
  });
});
