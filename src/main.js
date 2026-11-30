import mapboxgl from 'mapbox-gl';
import {
  MapboxExportControl,
  Size,
  PageOrientation,
  Format,
  DPI
} from '@watergis/mapbox-gl-export';

import 'mapbox-gl/dist/mapbox-gl.css';
import '@watergis/mapbox-gl-export/dist/mapbox-gl-export.css';
import './style.css';

const $ = (id) => document.getElementById(id);
let map = null;

function setStatus(message, isError = false) {
  $('status').textContent = message;
  $('status').classList.toggle('error', isError);
}

function getExtent() {
  const west = Number($('west').value);
  const south = Number($('south').value);
  const east = Number($('east').value);
  const north = Number($('north').value);

  if (![west, south, east, north].every(Number.isFinite)) {
    throw new Error('Enter valid numeric coordinates.');
  }
  if (west < -180 || east > 180 || south < -85.0511 || north > 85.0511 ||
      west >= east || south >= north) {
    throw new Error('Invalid extent. Check west < east, south < north, and coordinate ranges.');
  }
  return [[west, south], [east, north]];
}

function validateStyle(style) {
  const s = style.trim();
  if (!s.startsWith('mapbox://styles/') && !/^https:\/\/.+/.test(s)) {
    throw new Error('Enter a Mapbox style URL (mapbox://styles/...) or an HTTPS style JSON URL.');
  }
  return s;
}

$('load').addEventListener('click', () => {
  const token = $('token').value.trim();
  if (!token || !token.startsWith('pk.')) {
    setStatus('Please enter a public Mapbox token beginning with pk.', true);
    return;
  }

  let style;
  let bounds;
  try {
    style = validateStyle($('style').value);
    bounds = getExtent();
  } catch (error) {
    setStatus(error.message, true);
    return;
  }

  if (map) {
    map.remove();
    map = null;
  }

  $('map').innerHTML = '';
  $('apply').disabled = true;
  setStatus('Loading style and map tiles…');

  mapboxgl.accessToken = token;
  map = new mapboxgl.Map({
    container: 'map',
    style,
    bounds,
    fitBoundsOptions: { padding: 48, maxZoom: 19 },
    attributionControl: true,
    preserveDrawingBuffer: true,
    antialias: true
  });

  map.addControl(new mapboxgl.NavigationControl(), 'top-left');

  map.once('load', () => {
    try {
      const exportControl = new MapboxExportControl({
        PageSize: Size.A4,
        PageOrientation: PageOrientation.Landscape,
        Format: Format.SVG,
        DPI: DPI[300],
        svgVectorOptions: {
          enabled: true,
          labels: 'vector'
        },
        geoPdf: true,
        Filename: 'mapbox-urban-block'
      });
      map.addControl(exportControl, 'top-right');
      $('apply').disabled = false;
      setStatus('Map loaded. Adjust the extent, then export using the map control.');
    } catch (error) {
      setStatus(`Map loaded, but the export control could not start: ${error.message}`, true);
    }
  });

  map.on('error', (event) => {
    const message = event?.error?.message || 'Map loading error. Check token permissions and style URL.';
    setStatus(message, true);
  });
});

$('apply').addEventListener('click', () => {
  if (!map) return;
  try {
    map.fitBounds(getExtent(), { padding: 48, duration: 700, maxZoom: 19 });
    setStatus('Extent applied. The export will use the current map view.');
  } catch (error) {
    setStatus(error.message, true);
  }
});
