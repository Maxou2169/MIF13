export function calculateDistance(pos1: [number, number], pos2: [number, number]): number {
    const R = 6371e3; // Rayon de la Terre en mètres
    const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
  
    const lat1 = toRadians(pos1[0]);
    const lat2 = toRadians(pos2[0]);
    const deltaLat = toRadians(pos2[0] - pos1[0]);
    const deltaLon = toRadians(pos2[1] - pos1[1]);
  
    const a =
      Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
      Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLon / 2) * Math.sin(deltaLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  
    return R * c; // Distance en mètres
  }