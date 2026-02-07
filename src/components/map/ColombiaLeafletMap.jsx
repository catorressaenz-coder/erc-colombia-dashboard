import { useEffect, useMemo, useRef } from 'react';
import { MapContainer, TileLayer, GeoJSON, useMap } from 'react-leaflet';
import { CRITICALITY_COLORS } from '../../hooks/useCriticality';
import { formatNumber, formatRate } from '../../utils/formatters';
import colombiaGeo from '../../data/colombia-geo.json';
import 'leaflet/dist/leaflet.css';

// Mapeo de nombres GeoJSON → códigos del Excel
const GEOJSON_TO_CODE = {
  'ANTIOQUIA': 'ANT',
  'ATLANTICO': 'ATL',
  'SANTAFE DE BOGOTA D.C': 'BOG',
  'BOLIVAR': 'BOL',
  'BOYACA': 'BOY',
  'CALDAS': 'CAL',
  'CAQUETA': 'CAQ',
  'CAUCA': 'CAU',
  'CESAR': 'CES',
  'CORDOBA': 'COR',
  'CUNDINAMARCA': 'CUN',
  'CHOCO': 'CHO',
  'HUILA': 'HUI',
  'LA GUAJIRA': 'LAG',
  'MAGDALENA': 'MAG',
  'META': 'MET',
  'NARIÑO': 'NAR',
  'NORTE DE SANTANDER': 'NSA',
  'QUINDIO': 'QUI',
  'RISARALDA': 'RIS',
  'SANTANDER': 'SAN',
  'SUCRE': 'SUC',
  'TOLIMA': 'TOL',
  'VALLE DEL CAUCA': 'VAL',
  'ARAUCA': 'ARA',
  'CASANARE': 'CAS',
  'PUTUMAYO': 'PUT',
  'AMAZONAS': 'AMA',
  'GUAINIA': 'GUA',
  'GUAVIARE': 'GUV',
  'VAUPES': 'VAU',
  'VICHADA': 'VIC',
  'ARCHIPIELAGO DE SAN ANDRES PROVIDENCIA Y SANTA CATALINA': 'SAP'
};

// Prioridad de colores
const COLOR_PRIORITY = ['MORADO', 'ROJO', 'AMARILLO', 'AZUL'];

function MapUpdater({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [map, center, zoom]);
  return null;
}

function getFeatureColor(deptData, activeColors) {
  if (!deptData) return '#374151';

  const criticality = deptData.criticality;

  if (criticality === 'SIN_COLOR' || !activeColors.includes(criticality)) {
    return '#374151';
  }

  // Si el departamento cumple múltiples criterios, usar la prioridad
  for (const color of COLOR_PRIORITY) {
    if (!activeColors.includes(color)) continue;

    if (color === 'MORADO' && deptData.isCriticalMort && deptData.isCriticalPrev && deptData.isCriticalInc) {
      return CRITICALITY_COLORS.MORADO;
    }
    if (color === 'ROJO' && deptData.isCriticalMort) {
      return CRITICALITY_COLORS.ROJO;
    }
    if (color === 'AMARILLO' && deptData.isCriticalInc) {
      return CRITICALITY_COLORS.AMARILLO;
    }
    if (color === 'AZUL' && deptData.isCriticalPrev) {
      return CRITICALITY_COLORS.AZUL;
    }
  }

  return '#374151';
}

export default function ColombiaLeafletMap({ criticalityData, activeColors, onDepartmentSelect, selectedDepartment }) {
  const geoJsonRef = useRef(null);
  const mapRef = useRef(null);

  const style = useMemo(() => {
    return (feature) => {
      const geoName = feature.properties?.NOMBRE_DPT;
      const code = GEOJSON_TO_CODE[geoName];
      const deptData = code ? criticalityData?.byDepartment?.[code] : null;
      const fillColor = getFeatureColor(deptData, activeColors);
      const isSelected = code === selectedDepartment;

      return {
        fillColor,
        weight: isSelected ? 3 : 1,
        opacity: 1,
        color: isSelected ? '#FFFFFF' : '#1a1a2e',
        fillOpacity: 0.8
      };
    };
  }, [criticalityData, activeColors, selectedDepartment]);

  const onEachFeature = useMemo(() => {
    return (feature, layer) => {
      const geoName = feature.properties?.NOMBRE_DPT;
      const code = GEOJSON_TO_CODE[geoName];
      const deptData = code ? criticalityData?.byDepartment?.[code] : null;

      if (deptData) {
        const tooltipContent = `
          <div style="font-family: sans-serif; min-width: 200px;">
            <div style="font-weight: bold; margin-bottom: 4px; color: ${deptData.color};">${deptData.name}</div>
            <div style="font-size: 11px; color: #666; margin-bottom: 6px;">${deptData.label}</div>
            <div style="font-size: 12px;">
              <div style="display: flex; justify-content: space-between; margin: 2px 0;">
                <span>Tasa Incidencia:</span>
                <span style="font-weight: ${deptData.isCriticalInc ? 'bold' : 'normal'}; color: ${deptData.isCriticalInc ? '#FFFF00' : '#333'};">${formatRate(deptData.tasaIncidencia)}</span>
              </div>
              <div style="display: flex; justify-content: space-between; margin: 2px 0;">
                <span>Tasa Prevalencia:</span>
                <span style="font-weight: ${deptData.isCriticalPrev ? 'bold' : 'normal'}; color: ${deptData.isCriticalPrev ? '#0000FF' : '#333'};">${formatRate(deptData.tasaPrevalencia)}</span>
              </div>
              <div style="display: flex; justify-content: space-between; margin: 2px 0;">
                <span>Tasa Mortalidad:</span>
                <span style="font-weight: ${deptData.isCriticalMort ? 'bold' : 'normal'}; color: ${deptData.isCriticalMort ? '#FF0000' : '#333'};">${formatRate(deptData.tasaMortalidad)}</span>
              </div>
            </div>
          </div>
        `;
        layer.bindTooltip(tooltipContent, { sticky: true, className: 'custom-tooltip' });
      } else {
        layer.bindTooltip(geoName || 'Desconocido');
      }

      layer.on({
        mouseover: (e) => {
          const l = e.target;
          l.setStyle({
            weight: 3,
            color: '#FFFFFF',
            fillOpacity: 0.9
          });
          l.bringToFront();
        },
        mouseout: (e) => {
          if (geoJsonRef.current) {
            geoJsonRef.current.resetStyle(e.target);
          }
        },
        click: () => {
          if (code) {
            onDepartmentSelect(code === selectedDepartment ? null : code);
          }
        }
      });
    };
  }, [criticalityData, activeColors, onDepartmentSelect, selectedDepartment]);

  // Update styles when activeColors or selectedDepartment changes
  useEffect(() => {
    if (geoJsonRef.current) {
      geoJsonRef.current.setStyle((feature) => {
        const geoName = feature.properties?.NOMBRE_DPT;
        const code = GEOJSON_TO_CODE[geoName];
        const deptData = code ? criticalityData?.byDepartment?.[code] : null;
        const fillColor = getFeatureColor(deptData, activeColors);
        const isSelected = code === selectedDepartment;
        return {
          fillColor,
          weight: isSelected ? 3 : 1,
          opacity: 1,
          color: isSelected ? '#FFFFFF' : '#1a1a2e',
          fillOpacity: 0.8
        };
      });
    }
  }, [activeColors, selectedDepartment, criticalityData]);

  return (
    <div style={{ height: '500px', width: '100%', borderRadius: '8px', overflow: 'hidden' }}>
      <MapContainer
        center={[4.5, -73.5]}
        zoom={5}
        style={{ height: '100%', width: '100%', background: '#1a1a2e' }}
        scrollWheelZoom={true}
        ref={mapRef}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://carto.com/">CARTO</a>'
        />
        <GeoJSON
          key={`geojson-${activeColors.join('-')}-${selectedDepartment}`}
          ref={geoJsonRef}
          data={colombiaGeo}
          style={style}
          onEachFeature={onEachFeature}
        />
      </MapContainer>
    </div>
  );
}
