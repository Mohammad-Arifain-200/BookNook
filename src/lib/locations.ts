export const BANGLADESH_CITIES = [
  'Dhaka',
  'Cumilla',
  'Chattogram',
  'Sylhet',
  'Rajshahi',
  'Khulna',
] as const;

export type BangladeshCity = (typeof BANGLADESH_CITIES)[number];

export const CITY_AREAS: Record<BangladeshCity, string[]> = {
  Dhaka: ['Bashundhara R/A', 'Dhanmondi', 'Uttara', 'Mirpur', 'Banani', 'TSC / Shahbagh'],
  Cumilla: ['Kandirpar', 'Kotbari', 'Shashongacha', 'Ranir Bazar'],
  Chattogram: ['GEC Circle', 'Agrabad', 'Nasirabad', 'Chawkbazar'],
  Sylhet: ['Zindabazar', 'Amberkhana', 'Shahjalal Upashahar', 'Tilagor'],
  Rajshahi: ['Shaheb Bazar', 'Talaimari', 'Motihar', 'Padma Residential'],
  Khulna: ['Shib Bari', 'Sonadanga', 'Khalishpur', 'Boyra'],
};

export const CITY_COORDINATES: Record<BangladeshCity, { lat: number; lng: number; subtitle: string }> = {
  Dhaka: {
    lat: 23.8103,
    lng: 90.4125,
    subtitle: 'Bashundhara, Dhanmondi & TSC stalls',
  },
  Cumilla: {
    lat: 23.4607,
    lng: 91.1809,
    subtitle: 'Kandirpar, Kotbari & campus circles',
  },
  Chattogram: {
    lat: 22.3569,
    lng: 91.7832,
    subtitle: 'GEC Circle, Nasirabad & port study',
  },
  Sylhet: {
    lat: 24.8949,
    lng: 91.8687,
    subtitle: 'Zindabazar & tea-garden reading spots',
  },
  Rajshahi: {
    lat: 24.3745,
    lng: 88.6042,
    subtitle: 'Shaheb Bazar & riverside book clubs',
  },
  Khulna: {
    lat: 22.8456,
    lng: 89.5403,
    subtitle: 'Shib Bari & southern reading rooms',
  },
};

export const CITY_QUICK_SPOTS: Record<BangladeshCity, string[]> = {
  Dhaka: ['NSU Gate 2', 'Jamuna Future Park', 'Dhanmondi Lake', 'TSC Tea Stall'],
  Cumilla: ['Kandirpar Town Hall', 'Kotbari Bard Gate', 'Shashongacha Point'],
  Chattogram: ['GEC Circle', 'CRB Shirish Tola', 'Nasirabad Housing'],
  Sylhet: ['Zindabazar Point', 'Keane Bridge Riverbank', 'Amberkhana'],
  Rajshahi: ['Shaheb Bazar Zero Point', 'Padma Garden', 'Talaimari'],
  Khulna: ['Shib Bari More', 'Hadis Park Gate', 'Sonadanga'],
};

export function findNearestCity(lat: number, lng: number): BangladeshCity {
  let closest: BangladeshCity = 'Dhaka';
  let minDist = Number.POSITIVE_INFINITY;
  for (const city of BANGLADESH_CITIES) {
    const coords = CITY_COORDINATES[city];
    const dLat = coords.lat - lat;
    const dLng = coords.lng - lng;
    const dist = dLat * dLat + dLng * dLng;
    if (dist < minDist) {
      minDist = dist;
      closest = city;
    }
  }
  return closest;
}
