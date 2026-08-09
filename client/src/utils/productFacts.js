export const readMacro = (value) => {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (typeof value !== 'string') return 0;
  const parsed = parseFloat(value.replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : 0;
};

const CATEGORY_PHRASE = {
  'Fresh Fruit': 'Fresh fruit',
  'Pure Fruit Juice': 'Cold pressed juice',
  'Fruit Milkshake': 'Fruit milkshake',
  'Salad': 'Fresh salad'
};

const UNIT_PHRASE = {
  kg: 'sold by the kilo',
  item: 'sold by the piece',
  box: 'sold by the box',
  glass: 'served by the glass',
  bowl: 'served by the bowl'
};

export const getProductCaption = (product) => {
  const written = product?.description?.trim();
  if (written) return written;

  const parts = [];
  const category = CATEGORY_PHRASE[product?.category] || product?.category;
  if (category) parts.push(category);

  const calories = readMacro(product?.nutrition?.calories);
  if (calories > 0) {
    parts.push(`${Math.round(calories)} kcal`);
  } else if (product?.unit) {
    parts.push(UNIT_PHRASE[product.unit] || `sold by ${product.unit}`);
  }

  return parts.join(' · ');
};

const PER_100G_MACROS = [
  { key: 'calories', field: 'calories_kcal', label: 'Calories', unit: 'kcal' },
  { key: 'protein', field: 'protein_g', label: 'Protein', unit: 'g' },
  { key: 'carbs', field: 'carbohydrates_g', label: 'Carbs', unit: 'g' },
  { key: 'fiber', field: 'dietary_fiber_g', label: 'Fibre', unit: 'g' },
  { key: 'fat', field: 'total_fat_g', label: 'Fat', unit: 'g' }
];

const SERVING_MACROS = [
  { key: 'calories', field: 'calories', label: 'Calories', unit: 'kcal' },
  { key: 'protein', field: 'protein', label: 'Protein', unit: 'g' },
  { key: 'carbs', field: 'carbs', label: 'Carbs', unit: 'g' },
  { key: 'fiber', field: 'fiber', label: 'Fibre', unit: 'g' },
  { key: 'fat', field: 'fat', label: 'Fat', unit: 'g' }
];

export const getNutritionFacts = (product) => {
  const nutrition = product?.nutrition ?? {};
  const perHundred = nutrition.nutrition_per_100g;
  const detailed = perHundred && Object.keys(perHundred).length > 0;
  const source = detailed ? perHundred : nutrition;

  return {
    basis: detailed ? 'Per 100 g' : 'Per serving',
    citation: detailed ? nutrition.nutrition_source || null : null,
    macros: (detailed ? PER_100G_MACROS : SERVING_MACROS).map(({ key, field, label, unit }) => ({
      key,
      label,
      unit,
      value: readMacro(source[field])
    }))
  };
};

export const getProductBenefits = (product) => {
  const nutrition = product?.nutrition ?? {};
  const list = nutrition.health_benefits ?? nutrition.benefits ?? [];
  return Array.isArray(list) ? list.filter(Boolean) : [];
};

export const getStockState = (product) => {
  const stock = product?.stock;
  if (stock === null || stock === undefined) return null;
  if (stock === 0) return { code: 'out', label: 'Out of stock', available: false };
  return { code: 'in', label: 'In stock', available: true };
};
