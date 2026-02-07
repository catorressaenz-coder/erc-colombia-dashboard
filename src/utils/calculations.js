// Cálculos estadísticos para el dashboard ERC

/**
 * Calcular percentil de un array de números
 * @param {number[]} arr - Array de números
 * @param {number} p - Percentil a calcular (0-100)
 * @returns {number} - Valor del percentil
 */
export function percentile(arr, p) {
  if (!arr || arr.length === 0) return 0;
  const sorted = [...arr].filter(n => !isNaN(n)).sort((a, b) => a - b);
  if (sorted.length === 0) return 0;
  const index = (p / 100) * (sorted.length - 1);
  const lower = Math.floor(index);
  const upper = Math.ceil(index);
  if (lower === upper) return sorted[lower];
  return sorted[lower] + (sorted[upper] - sorted[lower]) * (index - lower);
}

/**
 * Calcular promedio de un array
 * @param {number[]} arr - Array de números
 * @returns {number} - Promedio
 */
export function average(arr) {
  if (!arr || arr.length === 0) return 0;
  const validNumbers = arr.filter(n => !isNaN(n) && n !== null && n !== undefined);
  if (validNumbers.length === 0) return 0;
  return validNumbers.reduce((sum, val) => sum + val, 0) / validNumbers.length;
}

/**
 * Calcular mediana de un array
 * @param {number[]} arr - Array de números
 * @returns {number} - Mediana
 */
export function median(arr) {
  return percentile(arr, 50);
}

/**
 * Calcular desviación estándar
 * @param {number[]} arr - Array de números
 * @returns {number} - Desviación estándar
 */
export function standardDeviation(arr) {
  if (!arr || arr.length === 0) return 0;
  const avg = average(arr);
  const squaredDiffs = arr.map(val => Math.pow(val - avg, 2));
  return Math.sqrt(average(squaredDiffs));
}

/**
 * Calcular tasa por 100,000 habitantes
 * @param {number} cases - Número de casos
 * @param {number} population - Población total
 * @returns {number} - Tasa por 100,000
 */
export function ratePer100k(cases, population) {
  if (!population || population === 0) return 0;
  return (cases / population) * 100000;
}

/**
 * Calcular cambio porcentual
 * @param {number} oldValue - Valor anterior
 * @param {number} newValue - Valor nuevo
 * @returns {number} - Cambio porcentual
 */
export function percentageChange(oldValue, newValue) {
  if (!oldValue || oldValue === 0) return newValue > 0 ? 100 : 0;
  return ((newValue - oldValue) / oldValue) * 100;
}

/**
 * Agrupar datos por una clave específica
 * @param {Object[]} data - Array de objetos
 * @param {string} key - Clave para agrupar
 * @returns {Object} - Datos agrupados
 */
export function groupBy(data, key) {
  if (!data || !Array.isArray(data)) return {};
  return data.reduce((acc, item) => {
    const groupKey = item[key] || 'No especificado';
    if (!acc[groupKey]) acc[groupKey] = [];
    acc[groupKey].push(item);
    return acc;
  }, {});
}

/**
 * Sumar valores de un campo en un array
 * @param {Object[]} data - Array de objetos
 * @param {string} field - Campo a sumar
 * @returns {number} - Suma total
 */
export function sumField(data, field) {
  if (!data || !Array.isArray(data)) return 0;
  return data.reduce((sum, item) => sum + (parseFloat(item[field]) || 0), 0);
}

/**
 * Obtener valores únicos de un campo
 * @param {Object[]} data - Array de objetos
 * @param {string} field - Campo del cual obtener valores únicos
 * @returns {string[]} - Array de valores únicos
 */
export function uniqueValues(data, field) {
  if (!data || !Array.isArray(data)) return [];
  return [...new Set(data.map(item => item[field]).filter(Boolean))];
}

/**
 * Ordenar array de objetos por un campo
 * @param {Object[]} data - Array de objetos
 * @param {string} field - Campo por el cual ordenar
 * @param {string} direction - 'asc' o 'desc'
 * @returns {Object[]} - Array ordenado
 */
export function sortBy(data, field, direction = 'desc') {
  if (!data || !Array.isArray(data)) return [];
  return [...data].sort((a, b) => {
    const aVal = a[field] || 0;
    const bVal = b[field] || 0;
    return direction === 'asc' ? aVal - bVal : bVal - aVal;
  });
}

/**
 * Calcular distribución porcentual
 * @param {Object} data - Objeto con valores
 * @returns {Object} - Objeto con porcentajes
 */
export function calculateDistribution(data) {
  if (!data || typeof data !== 'object') return {};
  const total = Object.values(data).reduce((sum, val) => sum + (parseFloat(val) || 0), 0);
  if (total === 0) return {};

  const result = {};
  Object.entries(data).forEach(([key, value]) => {
    result[key] = {
      value: value,
      percentage: ((value / total) * 100).toFixed(1)
    };
  });
  return result;
}

export default {
  percentile,
  average,
  median,
  standardDeviation,
  ratePer100k,
  percentageChange,
  groupBy,
  sumField,
  uniqueValues,
  sortBy,
  calculateDistribution
};
