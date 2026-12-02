// Starter seed-bank records for the local asynchronous Fake API. Each accession is a
// distinct, traceable catalog item with illustrative site metadata for a class demo.
const species = [
  ['Stipa capillata', 'Needle grass', 'Dry steppe', 'full', 'low', 'May–Jun', 'silver'],
  ['Festuca valesiaca', 'Valais fescue', 'Dry steppe', 'full', 'low', 'May–Jun', 'green'],
  ['Artemisia frigida', 'Fringed sagewort', 'Dry steppe', 'full', 'low', 'Jul–Sep', 'yellow'],
  ['Achillea millefolium', 'Yarrow', 'Meadow edge', 'full', 'medium', 'Jun–Sep', 'white'],
  ['Salvia nemorosa', 'Woodland sage', 'Meadow edge', 'full', 'low', 'Jun–Aug', 'violet'],
  ['Echinops ritro', 'Globe thistle', 'Dry steppe', 'full', 'low', 'Jul–Sep', 'blue'],
  ['Allium schoenoprasum', 'Chives', 'River margin', 'part', 'medium', 'May–Jul', 'violet'],
  ['Iris ruthenica', 'Ruthenian iris', 'Foothill meadow', 'part', 'medium', 'May–Jun', 'blue'],
  ['Tulipa kaufmanniana', 'Water lily tulip', 'Foothill meadow', 'full', 'low', 'Apr–May', 'red'],
  ['Caragana frutex', 'Shrubby caragana', 'Foothill scrub', 'full', 'low', 'May–Jun', 'yellow'],
  ['Rosa spinosissima', 'Burnet rose', 'Foothill scrub', 'full', 'medium', 'May–Jul', 'white'],
  ['Elaeagnus angustifolia', 'Russian olive', 'River margin', 'full', 'low', 'May–Jun', 'yellow'],
  ['Populus tremula', 'European aspen', 'Woodland edge', 'part', 'medium', 'Mar–Apr', 'green'],
  ['Betula pendula', 'Silver birch', 'Woodland edge', 'part', 'medium', 'Apr–May', 'green'],
  ['Pinus sylvestris', 'Scots pine', 'Woodland edge', 'full', 'low', 'May–Jun', 'green'],
  ['Juniperus sabina', 'Savin juniper', 'Foothill scrub', 'full', 'low', 'Apr–May', 'green'],
  ['Aster alpinus', 'Alpine aster', 'Foothill meadow', 'full', 'medium', 'May–Jul', 'violet'],
  ['Campanula rotundifolia', 'Harebell', 'Meadow edge', 'full', 'medium', 'Jun–Sep', 'blue'],
  ['Dianthus deltoides', 'Maiden pink', 'Dry steppe', 'full', 'low', 'Jun–Aug', 'pink'],
  ['Filipendula ulmaria', 'Meadowsweet', 'River margin', 'part', 'high', 'Jun–Aug', 'white'],
  ['Geranium pratense', 'Meadow cranesbill', 'Foothill meadow', 'part', 'medium', 'Jun–Aug', 'blue'],
  ['Hedysarum alpinum', 'Alpine sweetvetch', 'Foothill meadow', 'full', 'medium', 'Jun–Aug', 'pink'],
  ['Inula helenium', 'Elecampane', 'River margin', 'part', 'high', 'Jul–Sep', 'yellow'],
  ['Linum perenne', 'Blue flax', 'Dry steppe', 'full', 'low', 'Jun–Aug', 'blue'],
  ['Malva moschata', 'Musk mallow', 'Meadow edge', 'full', 'medium', 'Jun–Sep', 'pink'],
  ['Onobrychis viciifolia', 'Sainfoin', 'Dry steppe', 'full', 'low', 'May–Jul', 'pink'],
  ['Pulsatilla patens', 'Eastern pasqueflower', 'Foothill meadow', 'full', 'low', 'Apr–May', 'violet'],
  ['Rudbeckia hirta', 'Black-eyed Susan', 'Meadow edge', 'full', 'medium', 'Jul–Oct', 'yellow'],
  ['Scabiosa ochroleuca', 'Yellow scabious', 'Dry steppe', 'full', 'low', 'Jun–Sep', 'yellow'],
  ['Thymus serpyllum', 'Breckland thyme', 'Dry steppe', 'full', 'low', 'Jun–Aug', 'pink'],
  ['Verbascum thapsus', 'Great mullein', 'Meadow edge', 'full', 'low', 'Jun–Sep', 'yellow'],
  ['Vicia cracca', 'Tufted vetch', 'River margin', 'part', 'medium', 'Jun–Sep', 'violet'],
  ['Astragalus mongholicus', 'Mongolian milkvetch', 'Dry steppe', 'full', 'low', 'May–Jul', 'pink'],
  ['Centaurea scabiosa', 'Greater knapweed', 'Meadow edge', 'full', 'medium', 'Jun–Sep', 'violet'],
  ['Delphinium elatum', 'Candle larkspur', 'Foothill meadow', 'part', 'medium', 'Jun–Aug', 'blue'],
  ['Ephedra equisetina', 'Horsetail ephedra', 'Foothill scrub', 'full', 'low', 'Apr–May', 'green'],
  ['Ribes aureum', 'Golden currant', 'River margin', 'part', 'medium', 'Apr–May', 'yellow'],
  ['Sanguisorba officinalis', 'Great burnet', 'River margin', 'part', 'high', 'Jun–Aug', 'red'],
];

const ecoregions = ['Ili foothills', 'Northern Tian Shan', 'Saryarka steppe', 'River terrace'];
const soils = ['sandy loam', 'loam', 'rocky', 'clay loam'];
const pollinatorSets = [
  ['Native bees', 'Butterflies'],
  ['Hoverflies', 'Native bees'],
  ['Moths', 'Butterflies'],
  ['Birds', 'Native bees'],
];

export const seedPlants = species.flatMap((entry, index) =>
  ecoregions.map((ecoregion, accessionIndex) => {
    const [scientific, common, habitat, sunlight, moisture, bloom, flowerColor] = entry;
    const number = index * ecoregions.length + accessionIndex + 1;
    return {
      id: `lot-${String(number).padStart(3, '0')}`,
      scientific,
      common,
      accession: `${ecoregion.slice(0, 3).toUpperCase()}-${String(200 + number)}`,
      ecoregion,
      habitat,
      sunlight,
      moisture,
      soil: soils[(index + accessionIndex) % soils.length],
      bloom,
      flowerColor,
      heightCm: 12 + ((index * 17 + accessionIndex * 11) % 168),
      pollinators: pollinatorSets[(index + accessionIndex) % pollinatorSets.length],
      difficulty: ['Easy', 'Steady', 'Specialist'][(index + accessionIndex) % 3],
      collectionYear: 2021 + ((index + accessionIndex) % 5),
      nativeStatus: 'Illustrative class record',
      notes: `Illustrative ${ecoregion.toLowerCase()} accession. Confirm local provenance and permits before field use.`,
    };
  }),
);
