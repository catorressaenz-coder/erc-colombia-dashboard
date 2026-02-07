import XLSX from 'xlsx';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const filePath = join(__dirname, '..', '..', 'Base de Datos ERC para Antigravity.xlsx');
console.log('Leyendo archivo:', filePath);

const workbook = XLSX.readFile(filePath);
const sheet = workbook.Sheets['Sheet1'];
const range = XLSX.utils.decode_range(sheet['!ref']);

console.log(`Total filas: ${range.e.r + 1}`);
console.log(`Total columnas: ${range.e.c + 1}`);

// Leer encabezados (fila 5, índice 5)
const data = XLSX.utils.sheet_to_json(sheet, { header: 1 });
const headers = data[5];
console.log('\nColumnas detectadas:');
headers.forEach((h, i) => console.log(`  [${i}]: ${h}`));

// Mostrar ejemplo de datos (fila 6)
console.log('\nEjemplo de fila de datos:');
const sampleRow = data[6];
headers.forEach((h, i) => {
  if (sampleRow[i] !== undefined) {
    console.log(`  ${h}: ${sampleRow[i]}`);
  }
});

// Calcular totales
console.log('\n--- TOTALES ---');
let totalPoblacion = 0;
let totalPacientes = 0;
const departamentos = new Set();
const regiones = new Set();
const aseguradores = new Set();
const gruposEtarios = new Set();

for (let i = 6; i < data.length; i++) {
  const row = data[i];
  if (row && row.length > 0) {
    totalPoblacion += parseFloat(row[6]) || 0;  // Poblacion
    totalPacientes += parseFloat(row[7]) || 0;  // Pacientes_Incidentes
    if (row[3]) departamentos.add(row[3]);
    if (row[8]) regiones.add(row[8]);
    if (row[2]) aseguradores.add(row[2]);
    if (row[5]) gruposEtarios.add(row[5]);
  }
}

console.log(`Registros de datos: ${data.length - 6}`);
console.log(`Población total: ${totalPoblacion.toLocaleString()}`);
console.log(`Pacientes incidentes total: ${totalPacientes.toLocaleString()}`);
console.log(`Departamentos únicos: ${departamentos.size}`);
console.log(`Regiones únicas: ${regiones.size}`);
console.log(`Aseguradores únicos: ${aseguradores.size}`);
console.log(`Grupos etarios únicos: ${gruposEtarios.size}`);

console.log('\nDepartamentos:', Array.from(departamentos).sort());
console.log('\nRegiones:', Array.from(regiones).sort());
console.log('\nGrupos etarios:', Array.from(gruposEtarios).sort());
