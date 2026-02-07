import XLSX from 'xlsx';
import { writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const filePath = join(__dirname, '..', '..', 'Base de Datos ERC para Antigravity.xlsx');
console.log('Procesando archivo:', filePath);

const workbook = XLSX.readFile(filePath, { cellStyles: true });
const sheet = workbook.Sheets['Sheet1'];
const rawData = XLSX.utils.sheet_to_json(sheet, { header: 1 });

// ── Row 7 del Excel contiene los encabezados reales ──
// rawData[0] = Excel Row 2 (rango empieza en A2), rawData[5] = Excel Row 7
const HEADER_ROW_INDEX = 5;
const headers = rawData[HEADER_ROW_INDEX];
const dataRows = rawData.slice(HEADER_ROW_INDEX + 1);

if (!headers || headers.length === 0) {
  throw new Error('No se encontraron encabezados en la fila 7 del Excel.');
}

// ── Mapeo dinámico: nombre de columna → índice ──
const colIndex = {};
headers.forEach((name, idx) => {
  if (name !== null && name !== undefined && String(name).trim() !== '') {
    colIndex[String(name).trim()] = idx;
  }
});

const numColumns = headers.filter(h => h !== null && h !== undefined && String(h).trim() !== '').length;
console.log(`Columnas detectadas: ${numColumns}`);
console.log('Encabezados:', Object.keys(colIndex).join(', '));

// ── Columnas obligatorias ──
const REQUIRED_COLUMNS = [
  'GENERO',
  'REGIMEN',
  'EAPB',
  'DEPARTAMENTO',
  'TIPO_DE_AFILIADO',
  'GRUPO_ETAREO',
  'POBLACIÓN',
  'INCIDENCIA_ERC',
  'REGION',
  'INCIDENTES_Estadio_1',
  'INCIDENTES_Estadio_2',
  'INCIDENTES_Estadio_3a',
  'INCIDENTES_Estadio_3b',
  'INCIDENTES_Estadio_4',
  'MORTALIDAD',
  'PREVALENCIA'
];

// Validar que existan (buscar con tolerancia a espacios/typos en Estadio 5)
const missingColumns = [];
REQUIRED_COLUMNS.forEach(name => {
  if (colIndex[name] === undefined) {
    // Intentar buscar con variantes conocidas
    const variants = {
      'INCIDNTES_Estadio_5': 'INCIDENTES_Estadio_5',
      'REGIMEN ': 'REGIMEN'
    };
    let found = false;
    for (const [excelName, logicalName] of Object.entries(variants)) {
      if (name === logicalName && colIndex[excelName] !== undefined) {
        colIndex[name] = colIndex[excelName];
        found = true;
        break;
      }
    }
    if (!found) {
      missingColumns.push(name);
    }
  }
});

// Buscar Estadio 5 con variantes de typo
if (colIndex['INCIDNTES_Estadio_5'] !== undefined && colIndex['INCIDENTES_Estadio_5'] === undefined) {
  colIndex['INCIDENTES_Estadio_5'] = colIndex['INCIDNTES_Estadio_5'];
}
// Buscar REGIMEN con espacio trailing
if (colIndex['REGIMEN'] === undefined && colIndex['REGIMEN '] !== undefined) {
  colIndex['REGIMEN'] = colIndex['REGIMEN '];
}

// Re-validar
const finalMissing = REQUIRED_COLUMNS.filter(name => colIndex[name] === undefined);
if (finalMissing.length > 0) {
  throw new Error(`Columnas obligatorias faltantes en el Excel: ${finalMissing.join(', ')}`);
}

console.log(`Total registros a procesar: ${dataRows.length}`);

// ── Funciones de lectura por nombre ──
const col = (row, name) => {
  const idx = colIndex[name];
  if (idx === undefined) return undefined;
  return row[idx];
};

const parseNum = (val) => {
  if (val === null || val === undefined || val === '') return 0;
  const num = parseFloat(val);
  return isNaN(num) ? 0 : num;
};

// ── Leer colores de celda (para criticidad) ──
console.log('Leyendo colores de celdas...');
const rowColors = {};
const COLOR_MAP = {
  '800080': 'MORADO',
  'FF0000': 'ROJO',
  'FFFF00': 'AMARILLO',
  '0000FF': 'AZUL'
};

// Filas de datos empiezan en Excel Row 8 (HEADER_ROW_INDEX+1 offset + 2 base = row 8)
for (let excelRow = 8; excelRow <= dataRows.length + 7; excelRow++) {
  const cell = sheet['A' + excelRow];
  if (cell && cell.s && cell.s.fgColor && cell.s.fgColor.rgb) {
    const rgb = cell.s.fgColor.rgb;
    if (COLOR_MAP[rgb]) {
      // dataRow index = excelRow - 8
      rowColors[excelRow - 8] = COLOR_MAP[rgb];
    }
  }
}

const colorCounts = { MORADO: 0, ROJO: 0, AMARILLO: 0, AZUL: 0 };
Object.values(rowColors).forEach(c => colorCounts[c]++);
console.log('Filas coloreadas:', JSON.stringify(colorCounts));

// ── Mapeo de códigos de departamento ──
const deptCodes = {
  'AMAZONAS': 'AMA', 'ANTIOQUIA': 'ANT', 'ARAUCA': 'ARA', 'ATLANTICO': 'ATL',
  'BOGOTA D.C.': 'BOG', 'BOLIVAR': 'BOL', 'BOYACA': 'BOY', 'CALDAS': 'CAL',
  'CAQUETA': 'CAQ', 'CASANARE': 'CAS', 'CAUCA': 'CAU', 'CESAR': 'CES',
  'CHOCO': 'CHO', 'CORDOBA': 'COR', 'CUNDINAMARCA': 'CUN', 'GUAINIA': 'GUA',
  'GUAVIARE': 'GUV', 'HUILA': 'HUI', 'LA GUAJIRA': 'LAG', 'MAGDALENA': 'MAG',
  'META': 'MET', 'NARINO': 'NAR', 'NORTE DE SANTANDER': 'NSA', 'PUTUMAYO': 'PUT',
  'QUINDIO': 'QUI', 'RISARALDA': 'RIS', 'SAN ANDRES': 'SAP', 'SANTANDER': 'SAN',
  'SUCRE': 'SUC', 'TOLIMA': 'TOL', 'VALLE': 'VAL', 'VAUPES': 'VAU', 'VICHADA': 'VIC'
};

// ── Procesar registros ──
const records = [];
const aggregatedByDepartment = {};
const aggregatedByRegion = {};
const aggregatedByGrupoEtario = {};

const departamentos = new Set();
const regiones = new Set();
const aseguradores = new Set();
const gruposEtarios = new Set();

let totalPoblacion = 0;
let totalPacientesIncidentes = 0;
let totalMortalidadAbsoluta = 0;
let totalPrevalenciaAbsoluta = 0;

console.log('Procesando registros...');

dataRows.forEach((row, index) => {
  if (!row || row.length === 0) return;

  const departamento = String(col(row, 'DEPARTAMENTO') || '').trim();
  if (!departamento) return;

  const deptCode = deptCodes[departamento] || 'UNK';
  const region = String(col(row, 'REGION') || '').trim();
  const asegurador = String(col(row, 'EAPB') || '').trim();
  const genero = String(col(row, 'GENERO') || '').trim();
  const grupoEtario = String(col(row, 'GRUPO_ETAREO') || '').trim();
  const regimen = String(col(row, 'REGIMEN') || '').trim();
  const tipoAfiliado = String(col(row, 'TIPO_DE_AFILIADO') || '').trim();

  const poblacion = parseNum(col(row, 'POBLACIÓN'));
  const pacientesIncidentes = parseNum(col(row, 'INCIDENCIA_ERC'));
  const mortalidadAbsoluta = parseNum(col(row, 'MORTALIDAD'));
  const prevalenciaAbsoluta = parseNum(col(row, 'PREVALENCIA'));

  // Estadios
  const estadio1 = parseNum(col(row, 'INCIDENTES_Estadio_1'));
  const estadio2 = parseNum(col(row, 'INCIDENTES_Estadio_2'));
  const estadio3a = parseNum(col(row, 'INCIDENTES_Estadio_3a'));
  const estadio3b = parseNum(col(row, 'INCIDENTES_Estadio_3b'));
  const estadio4 = parseNum(col(row, 'INCIDENTES_Estadio_4'));
  const estadio5 = parseNum(col(row, 'INCIDENTES_Estadio_5'));

  // Comorbilidades (buscar por nombre exacto del Excel, con tolerancia a espacios)
  const findCol = (baseName) => {
    for (const key of Object.keys(colIndex)) {
      if (key.includes(baseName)) return parseNum(col(row, key));
    }
    return 0;
  };

  const enfVascularRenal = findCol('Enfermedad Vascular Renal');
  const dmt2 = findCol('DMT2');
  const nefropatiasObstructivas = findCol('Nefropatías Obstructivas');
  const nefropatiasAutoinmunes = findCol('Nefropatías Autoinmunes');
  const enfPoliquistica = findCol('Enfermedad Poliquística');
  const otrasGlomerulonefritis = findCol('Otras Glomerulonefr');

  // Color de criticidad del Excel
  const criticalityColor = rowColors[index] || null;

  const record = {
    id: index + 1,
    departamento,
    departamentoCode: deptCode,
    region,
    asegurador,
    genero,
    grupoEtario,
    regimen,
    tipoAfiliado,
    poblacion,
    pacientesIncidentes,
    mortalidadAbsoluta,
    prevalenciaAbsoluta,
    estadios: { e1: estadio1, e2: estadio2, e3a: estadio3a, e3b: estadio3b, e4: estadio4, e5: estadio5 },
    comorbilidades: {
      enfVascularRenal,
      dmt2,
      nefropatiasObstructivas,
      nefropatiasAutoinmunes,
      enfPoliquistica,
      otrasGlomerulonefritis
    },
    criticalityColor
  };

  records.push(record);

  // Totales globales
  totalPoblacion += poblacion;
  totalPacientesIncidentes += pacientesIncidentes;
  totalMortalidadAbsoluta += mortalidadAbsoluta;
  totalPrevalenciaAbsoluta += prevalenciaAbsoluta;

  // Sets para lookups
  departamentos.add(departamento);
  if (region) regiones.add(region);
  if (asegurador) aseguradores.add(asegurador);
  if (grupoEtario) gruposEtarios.add(grupoEtario);

  // ── Agregar por departamento ──
  if (!aggregatedByDepartment[deptCode]) {
    aggregatedByDepartment[deptCode] = {
      name: departamento,
      code: deptCode,
      region,
      poblacion: 0,
      pacientesIncidentes: 0,
      mortalidadAbsoluta: 0,
      prevalenciaAbsoluta: 0,
      estadios: { e1: 0, e2: 0, e3a: 0, e3b: 0, e4: 0, e5: 0 },
      comorbilidades: { enfVascularRenal: 0, dmt2: 0, nefropatiasObstructivas: 0, nefropatiasAutoinmunes: 0, enfPoliquistica: 0, otrasGlomerulonefritis: 0 },
      byGrupoEtario: {},
      records: 0
    };
  }
  const deptAgg = aggregatedByDepartment[deptCode];
  deptAgg.poblacion += poblacion;
  deptAgg.pacientesIncidentes += pacientesIncidentes;
  deptAgg.mortalidadAbsoluta += mortalidadAbsoluta;
  deptAgg.prevalenciaAbsoluta += prevalenciaAbsoluta;
  deptAgg.estadios.e1 += estadio1;
  deptAgg.estadios.e2 += estadio2;
  deptAgg.estadios.e3a += estadio3a;
  deptAgg.estadios.e3b += estadio3b;
  deptAgg.estadios.e4 += estadio4;
  deptAgg.estadios.e5 += estadio5;
  deptAgg.comorbilidades.enfVascularRenal += enfVascularRenal;
  deptAgg.comorbilidades.dmt2 += dmt2;
  deptAgg.comorbilidades.nefropatiasObstructivas += nefropatiasObstructivas;
  deptAgg.comorbilidades.nefropatiasAutoinmunes += nefropatiasAutoinmunes;
  deptAgg.comorbilidades.enfPoliquistica += enfPoliquistica;
  deptAgg.comorbilidades.otrasGlomerulonefritis += otrasGlomerulonefritis;
  deptAgg.records++;

  // Por grupo etario dentro del departamento
  if (grupoEtario) {
    if (!deptAgg.byGrupoEtario[grupoEtario]) {
      deptAgg.byGrupoEtario[grupoEtario] = {
        poblacion: 0, pacientesIncidentes: 0, mortalidadAbsoluta: 0, prevalenciaAbsoluta: 0
      };
    }
    const geAgg = deptAgg.byGrupoEtario[grupoEtario];
    geAgg.poblacion += poblacion;
    geAgg.pacientesIncidentes += pacientesIncidentes;
    geAgg.mortalidadAbsoluta += mortalidadAbsoluta;
    geAgg.prevalenciaAbsoluta += prevalenciaAbsoluta;
  }

  // ── Agregar por región ──
  if (region) {
    if (!aggregatedByRegion[region]) {
      aggregatedByRegion[region] = {
        name: region,
        poblacion: 0,
        pacientesIncidentes: 0,
        mortalidadAbsoluta: 0,
        prevalenciaAbsoluta: 0,
        departments: new Set(),
        records: 0
      };
    }
    const regionAgg = aggregatedByRegion[region];
    regionAgg.poblacion += poblacion;
    regionAgg.pacientesIncidentes += pacientesIncidentes;
    regionAgg.mortalidadAbsoluta += mortalidadAbsoluta;
    regionAgg.prevalenciaAbsoluta += prevalenciaAbsoluta;
    regionAgg.departments.add(deptCode);
    regionAgg.records++;
  }

  // ── Agregar por grupo etario global ──
  if (grupoEtario) {
    if (!aggregatedByGrupoEtario[grupoEtario]) {
      aggregatedByGrupoEtario[grupoEtario] = {
        name: grupoEtario,
        poblacion: 0,
        pacientesIncidentes: 0,
        mortalidadAbsoluta: 0,
        prevalenciaAbsoluta: 0,
        records: 0
      };
    }
    const geGlobalAgg = aggregatedByGrupoEtario[grupoEtario];
    geGlobalAgg.poblacion += poblacion;
    geGlobalAgg.pacientesIncidentes += pacientesIncidentes;
    geGlobalAgg.mortalidadAbsoluta += mortalidadAbsoluta;
    geGlobalAgg.prevalenciaAbsoluta += prevalenciaAbsoluta;
    geGlobalAgg.records++;
  }

  if ((index + 1) % 5000 === 0) {
    console.log(`  Procesados ${index + 1} registros...`);
  }
});

console.log(`Registros procesados: ${records.length}`);

// ── Calcular tasas para departamentos ──
Object.values(aggregatedByDepartment).forEach(dept => {
  dept.tasaIncidencia = dept.poblacion > 0 ? (dept.pacientesIncidentes / dept.poblacion) * 100000 : 0;
  dept.tasaMortalidad = dept.poblacion > 0 ? (dept.mortalidadAbsoluta / dept.poblacion) * 100000 : 0;
  dept.tasaPrevalencia = dept.poblacion > 0 ? (dept.prevalenciaAbsoluta / dept.poblacion) * 100000 : 0;

  Object.values(dept.byGrupoEtario).forEach(ge => {
    ge.tasaIncidencia = ge.poblacion > 0 ? (ge.pacientesIncidentes / ge.poblacion) * 100000 : 0;
    ge.tasaMortalidad = ge.poblacion > 0 ? (ge.mortalidadAbsoluta / ge.poblacion) * 100000 : 0;
    ge.tasaPrevalencia = ge.poblacion > 0 ? (ge.prevalenciaAbsoluta / ge.poblacion) * 100000 : 0;
  });
});

// ── Calcular tasas para regiones ──
Object.values(aggregatedByRegion).forEach(region => {
  region.tasaIncidencia = region.poblacion > 0 ? (region.pacientesIncidentes / region.poblacion) * 100000 : 0;
  region.tasaMortalidad = region.poblacion > 0 ? (region.mortalidadAbsoluta / region.poblacion) * 100000 : 0;
  region.tasaPrevalencia = region.poblacion > 0 ? (region.prevalenciaAbsoluta / region.poblacion) * 100000 : 0;
  region.departmentCount = region.departments.size;
  region.departments = Array.from(region.departments);
});

// ── Calcular tasas para grupos etarios globales ──
Object.values(aggregatedByGrupoEtario).forEach(ge => {
  ge.tasaIncidencia = ge.poblacion > 0 ? (ge.pacientesIncidentes / ge.poblacion) * 100000 : 0;
  ge.tasaMortalidad = ge.poblacion > 0 ? (ge.mortalidadAbsoluta / ge.poblacion) * 100000 : 0;
  ge.tasaPrevalencia = ge.poblacion > 0 ? (ge.prevalenciaAbsoluta / ge.poblacion) * 100000 : 0;
});

// Orden de grupos etarios
const ordenGruposEtarios = ['< 1', '1 a 5', '5 a 15', '15 a 19', '19 a 45', '45 a 50', '50 a 55', '55 a 60', '60 a 65', '65 a 70', '70 a 75', '> 75'];

// ── Registros coloreados por criticidad (del Excel) ──
const criticalityRecords = { MORADO: [], ROJO: [], AMARILLO: [], AZUL: [] };
records.forEach(r => {
  if (r.criticalityColor && criticalityRecords[r.criticalityColor]) {
    criticalityRecords[r.criticalityColor].push({
      id: r.id,
      departamento: r.departamento,
      departamentoCode: r.departamentoCode,
      region: r.region,
      asegurador: r.asegurador,
      grupoEtario: r.grupoEtario,
      poblacion: r.poblacion,
      pacientesIncidentes: r.pacientesIncidentes,
      mortalidadAbsoluta: r.mortalidadAbsoluta,
      prevalenciaAbsoluta: r.prevalenciaAbsoluta,
      tasaIncidencia: r.poblacion > 0 ? (r.pacientesIncidentes / r.poblacion) * 100000 : 0,
      tasaMortalidad: r.poblacion > 0 ? (r.mortalidadAbsoluta / r.poblacion) * 100000 : 0,
      tasaPrevalencia: r.poblacion > 0 ? (r.prevalenciaAbsoluta / r.poblacion) * 100000 : 0
    });
  }
});

// Ordenar según la métrica dominante de cada color
criticalityRecords.MORADO.sort((a, b) => (b.tasaMortalidad + b.tasaPrevalencia + b.tasaIncidencia) - (a.tasaMortalidad + a.tasaPrevalencia + a.tasaIncidencia));
criticalityRecords.ROJO.sort((a, b) => b.tasaMortalidad - a.tasaMortalidad);
criticalityRecords.AMARILLO.sort((a, b) => b.tasaIncidencia - a.tasaIncidencia);
criticalityRecords.AZUL.sort((a, b) => b.tasaPrevalencia - a.tasaPrevalencia);

console.log('Registros de criticidad:', {
  MORADO: criticalityRecords.MORADO.length,
  ROJO: criticalityRecords.ROJO.length,
  AMARILLO: criticalityRecords.AMARILLO.length,
  AZUL: criticalityRecords.AZUL.length
});

// ── Crear objeto final ──
const data = {
  metadata: {
    lastUpdated: new Date().toISOString(),
    totalRecords: records.length,
    source: 'Base de Datos ERC para Antigravity.xlsx',
    columns: Object.keys(colIndex),
    columnCount: numColumns
  },
  summary: {
    totalPoblacion,
    totalPacientesIncidentes,
    totalMortalidadAbsoluta,
    totalPrevalenciaAbsoluta,
    tasaIncidenciaGlobal: totalPoblacion > 0 ? (totalPacientesIncidentes / totalPoblacion) * 100000 : 0,
    tasaMortalidadGlobal: totalPoblacion > 0 ? (totalMortalidadAbsoluta / totalPoblacion) * 100000 : 0,
    tasaPrevalenciaGlobal: totalPoblacion > 0 ? (totalPrevalenciaAbsoluta / totalPoblacion) * 100000 : 0,
    totalDepartamentos: departamentos.size,
    totalRegiones: regiones.size,
    totalAseguradores: aseguradores.size
  },
  records,
  criticalityRecords,
  aggregatedByDepartment,
  aggregatedByRegion,
  aggregatedByGrupoEtario,
  lookups: {
    departments: Array.from(departamentos).sort(),
    regions: Array.from(regiones).sort(),
    ageGroups: ordenGruposEtarios.filter(g => gruposEtarios.has(g)),
    aseguradores: Array.from(aseguradores).sort()
  }
};

// Guardar JSON
const outputPath = join(__dirname, '..', 'src', 'data', 'erc-data.json');
writeFileSync(outputPath, JSON.stringify(data, null, 2), 'utf-8');

console.log('\n=== RESUMEN ===');
console.log(`Archivo guardado: ${outputPath}`);
console.log(`Total registros: ${records.length.toLocaleString()}`);
console.log(`Población total: ${totalPoblacion.toLocaleString()}`);
console.log(`Pacientes incidentes: ${totalPacientesIncidentes.toLocaleString()}`);
console.log(`Mortalidad absoluta total: ${totalMortalidadAbsoluta.toLocaleString()}`);
console.log(`Prevalencia absoluta total: ${totalPrevalenciaAbsoluta.toLocaleString()}`);
console.log(`Departamentos: ${departamentos.size}`);
console.log(`Regiones: ${regiones.size}`);
console.log(`Aseguradores: ${aseguradores.size}`);
console.log(`Grupos etarios: ${gruposEtarios.size}`);
console.log(`Columnas del Excel: ${numColumns}`);
