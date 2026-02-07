// Funciones de formateo para el dashboard ERC

/**
 * Formatear número con separadores de miles
 * @param {number} num - Número a formatear
 * @param {number} decimals - Decimales a mostrar
 * @returns {string} - Número formateado
 */
export function formatNumber(num, decimals = 0) {
  if (num === null || num === undefined || isNaN(num)) return '0';
  return new Intl.NumberFormat('es-CO', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(num);
}

/**
 * Formatear porcentaje
 * @param {number} num - Número a formatear como porcentaje
 * @param {number} decimals - Decimales a mostrar
 * @returns {string} - Porcentaje formateado
 */
export function formatPercentage(num, decimals = 1) {
  if (num === null || num === undefined || isNaN(num)) return '0%';
  return `${formatNumber(num, decimals)}%`;
}

/**
 * Formatear tasa (por cada 100,000 habitantes)
 * @param {number} rate - Tasa a formatear
 * @param {number} decimals - Decimales a mostrar
 * @returns {string} - Tasa formateada
 */
export function formatRate(rate, decimals = 2) {
  if (rate === null || rate === undefined || isNaN(rate)) return '0.00';
  return formatNumber(rate, decimals);
}

/**
 * Formatear número grande de forma abreviada
 * @param {number} num - Número a abreviar
 * @returns {string} - Número abreviado (ej: 1.2K, 3.5M)
 */
export function formatCompactNumber(num) {
  if (num === null || num === undefined || isNaN(num)) return '0';

  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M`;
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`;
  }
  return formatNumber(num);
}

/**
 * Formatear fecha
 * @param {string|Date} date - Fecha a formatear
 * @param {string} format - Formato deseado ('short', 'long', 'iso')
 * @returns {string} - Fecha formateada
 */
export function formatDate(date, format = 'short') {
  if (!date) return '';
  const d = new Date(date);
  if (isNaN(d.getTime())) return '';

  switch (format) {
    case 'long':
      return new Intl.DateTimeFormat('es-CO', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }).format(d);
    case 'iso':
      return d.toISOString().split('T')[0];
    case 'short':
    default:
      return new Intl.DateTimeFormat('es-CO', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).format(d);
  }
}

/**
 * Capitalizar texto
 * @param {string} str - Texto a capitalizar
 * @returns {string} - Texto capitalizado
 */
export function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

/**
 * Formatear nombre de departamento
 * @param {string} name - Nombre del departamento
 * @returns {string} - Nombre formateado
 */
export function formatDepartmentName(name) {
  if (!name) return '';
  return name
    .split(' ')
    .map(word => capitalize(word))
    .join(' ');
}

/**
 * Truncar texto
 * @param {string} str - Texto a truncar
 * @param {number} maxLength - Longitud máxima
 * @returns {string} - Texto truncado
 */
export function truncateText(str, maxLength = 20) {
  if (!str) return '';
  if (str.length <= maxLength) return str;
  return `${str.slice(0, maxLength)}...`;
}

/**
 * Formatear tendencia (flecha arriba/abajo)
 * @param {number} value - Valor del cambio
 * @returns {Object} - Objeto con símbolo y clase CSS
 */
export function formatTrend(value) {
  if (value > 0) {
    return { symbol: '↑', class: 'text-red-500', label: 'Aumento' };
  } else if (value < 0) {
    return { symbol: '↓', class: 'text-green-500', label: 'Disminución' };
  }
  return { symbol: '→', class: 'text-gray-500', label: 'Sin cambio' };
}

/**
 * Formatear código de departamento a nombre completo
 */
export const departmentCodeToName = {
  'ANT': 'Antioquia',
  'ATL': 'Atlántico',
  'BOG': 'Bogotá D.C.',
  'BOL': 'Bolívar',
  'BOY': 'Boyacá',
  'CAL': 'Caldas',
  'CAU': 'Cauca',
  'CES': 'Cesar',
  'COR': 'Córdoba',
  'CUN': 'Cundinamarca',
  'HUI': 'Huila',
  'GUA': 'La Guajira',
  'MAG': 'Magdalena',
  'MET': 'Meta',
  'NAR': 'Nariño',
  'NSA': 'Norte de Santander',
  'RIS': 'Risaralda',
  'SAN': 'Santander',
  'TOL': 'Tolima',
  'VAL': 'Valle del Cauca',
  'CHO': 'Chocó',
  'SUC': 'Sucre',
  'QUI': 'Quindío',
  'ARA': 'Arauca',
  'CAS': 'Casanare',
  'CAQ': 'Caquetá',
  'PUT': 'Putumayo',
  'AMA': 'Amazonas',
  'GUV': 'Guaviare',
  'VAU': 'Vaupés',
  'VIC': 'Vichada',
  'SAP': 'San Andrés'
};

export function getDepartmentName(code) {
  return departmentCodeToName[code] || code;
}

export default {
  formatNumber,
  formatPercentage,
  formatRate,
  formatCompactNumber,
  formatDate,
  capitalize,
  formatDepartmentName,
  truncateText,
  formatTrend,
  getDepartmentName
};
