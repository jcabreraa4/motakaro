'use client';

import type { StyleSpecification } from 'maplibre-gl';

import { Map, type MapProps } from '@workspace/ui/components/map';

// Natural Earth Countries, Public Domain and Without Attribution
const countries = new URL('@workspace/assets/countries.json', import.meta.url).toString();

function getStyle(water: string, land: string, border: string): StyleSpecification {
  return {
    version: 8,
    projection: { type: 'globe' },
    sources: { countries: { type: 'geojson', data: countries } },
    layers: [
      { id: 'water', type: 'background', paint: { 'background-color': water } },
      { id: 'land', type: 'fill', source: 'countries', paint: { 'fill-color': land } },
      { id: 'borders', type: 'line', source: 'countries', paint: { 'line-color': border, 'line-width': 0.5 } }
    ]
  };
}

const styles = {
  light: getStyle('#e5e5e5', '#ffffff', '#a3a3a3'),
  dark: getStyle('#404040', '#171717', '#737373')
};

export function WorldGlobe(props: MapProps) {
  return (
    <Map
      projection={{ type: 'globe' }}
      styles={styles}
      zoom={1.1}
      maxZoom={3}
      attributionControl={false}
      {...props}
    />
  );
}
