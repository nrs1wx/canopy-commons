import { useMemo } from 'react';

export function useRestorePlanner(plot, accessions) {
  return useMemo(() => {
    if (!plot || !accessions.length) return { score: 0, label: 'Add seed accessions', genusCount: 0, bloomCoverage: 0, recommendations: [] };
    const scored = accessions.map((plant) => {
      const sun = plant.sunlight === plot.sunlight ? 25 : 12;
      const moisture = plant.moisture === plot.moisture ? 25 : 12;
      const soil = plant.soil === plot.soil ? 25 : (plant.soil === 'loam' ? 18 : 8);
      const habitat = plant.habitat.toLowerCase().includes(plot.habitat.toLowerCase()) ? 25 : 15;
      return { plant, score: sun + moisture + soil + habitat };
    });
    const score = Math.round(scored.reduce((sum, item) => sum + item.score, 0) / scored.length);
    const genusCount = new Set(accessions.map((plant) => plant.scientific.split(' ')[0])).size;
    const bloomCoverage = new Set(accessions.map((plant) => plant.bloom.split('–')[0])).size;
    const label = score >= 86 ? 'Strong site fit' : score >= 68 ? 'Promising mix' : 'Needs review';
    const recommendations = scored.filter((item) => item.score < 65).map(({ plant }) => `${plant.common} may need a closer site check.`);
    return { score, label, genusCount, bloomCoverage, recommendations };
  }, [plot, accessions]);
}
