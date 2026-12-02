
import { getSupabaseClient } from './client'

export type BuildingGeometry = {
  type: 'MultiPolygon'
  coordinates: [number, number][][][]
}

export type Building = {
  id: string
  name: string
  address: string | null
  site: string | null
  coordinates: [number, number]
  geometry: BuildingGeometry
}

type BuildingRow = {
  global_id: string
  facility_name: string
  address: string | null
  site: string | null
  geometry: BuildingGeometry
  representative_point: {
    type: 'Point'
    coordinates: [number, number]
  }
}

export async function getCampusBuildings(): Promise<Building[]> {
  const supabase = getSupabaseClient()

  if (!supabase) {
    console.warn('Campus buildings are unavailable because Supabase is not configured.')
    return []
  }

  const { data, error } = await supabase
    .from('campus_buildings_geojson')
    .select('*')
    .order('facility_name')

  if (error) {
    console.error('Error fetching campus buildings:', error)
    throw error
  }

  return ((data ?? []) as BuildingRow[]).map((building) => ({
    id: building.global_id,
    name: building.facility_name,
    address: building.address,
    site: building.site,
    // GeoJSON is [longitude, latitude]; the app uses [latitude, longitude].
    coordinates: [
      building.representative_point.coordinates[1],
      building.representative_point.coordinates[0],
    ],
    geometry: building.geometry,
  }))
}
