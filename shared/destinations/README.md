# Destinations Data

This folder contains structured data for travel destinations.

## Current Destinations

- **puerto-rico.json** - All 78 Puerto Rico municipalities with attractions, restaurants, and businesses

## Data Structure

Each destination file follows this structure:

```json
{
  "version": "1.0",
  "island": "Island Name",
  "description": "Brief description",
  "lastUpdated": "YYYY-MM-DD",
  "totalMunicipalities": 78,
  "regions": ["Region1", "Region2"],
  "municipalities": [
    {
      "name": "Town Name",
      "region": "Region",
      "description": "Town description",
      "coordinates": [lat, lng],
      "highlights": ["Attraction 1", "Attraction 2"]
    }
  ]
}
```

## Future Islands

Placeholder for future Caribbean island destinations:

- [ ] Dominican Republic
- [ ] US Virgin Islands (St. Thomas, St. John, St. Croix)
- [ ] British Virgin Islands
- [ ] Bahamas
- [ ] Jamaica
- [ ] Cuba
- [ ] Aruba
- [ ] Curacao

## Data Sources

Full detailed data with restaurants, businesses, and attraction URLs is maintained in:
- `client/src/data/puertoRicoTowns.ts` - TypeScript source with complete data

The JSON files in this folder serve as:
1. Lightweight summaries for quick loading
2. API-ready data format
3. Documentation of available destinations
