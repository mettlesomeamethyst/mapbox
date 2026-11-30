# Mapbox Vector Exporter

A small, password-protected browser tool for previewing a Mapbox Studio style and exporting an extent to SVG/PDF.

## Deploy to Render

1. Create a GitHub repository and upload the contents of this folder.
2. In Render, choose **New → Blueprint** and connect the repository (Render reads `render.yaml`).
   - Alternatively choose **New → Web Service**, set build command to `npm install && npm run build`, and start command to `npm start`.
3. Add environment variables:
   - `APP_USER`: username for the web app
   - `APP_PASSWORD`: a long, unique password
4. Deploy. Render will provide an HTTPS URL.

The app deliberately refuses to start if the username/password environment variables are missing.

## Use

1. Open the Render URL and authenticate.
2. Enter a Mapbox **public** access token (`pk.`) and a style URL.
3. Enter West, South, East, North coordinates in decimal degrees (WGS84).
4. Click **Load map**, then **Apply extent** if you change the coordinates.
5. Use the export control in the map's top-right corner. Choose SVG or PDF and enable **Export as vector**. The exporter is configured to start with vector export and editable vector labels enabled.

## Security and token handling

- The web app is protected by HTTP Basic Authentication.
- The Mapbox token is entered in the browser and is not stored by this app or sent to its server.
- Use a public `pk.` token, not a secret `sk.` token. Restrict the token's allowed URLs/domains in your Mapbox account to your Render hostname where practical.
- Anyone who can use the tool can inspect a public token in their browser while the map is loaded. A public token is not a secret credential.

## Export limitations

Vector export is experimental. Fill, line and point layers can be converted to vector paths. Raster imagery, hillshade, heatmaps, fill extrusions and some other layers remain raster. Mapbox Standard styles, terrain and globe projection may cause full-image fallback. Vector label positions are approximations.

The map uses the Mapbox GL Export package. Retain the required Mapbox and underlying data-provider attribution in exported artwork.

## Local development (optional)

```bash
npm install
APP_USER=demo APP_PASSWORD=change-me npm run dev
```

For the production server:

```bash
npm run build
APP_USER=demo APP_PASSWORD=change-me npm start
```
