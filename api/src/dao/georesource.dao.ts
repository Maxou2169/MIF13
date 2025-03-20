import { GeoResource, Position } from "../models/georesource.model";

const EARTH_RADIUS = 6371000; // Rayon de la Terre en mètres

const resources: Map<string, GeoResource> = new Map();

export default class GeoResourceDAO {

	public addResource(resource: GeoResource): void {
		resources.set(resource.id, resource);
	}

	public getResource(id: string): GeoResource | undefined {
		return resources.get(id);
	}

	public updatePosition(resourceId: string, position: Position): boolean {
		const resource = resources.get(resourceId);
		if (!resource) return false;

		resource.position = [position[0], position[1]];
		resources.set(resourceId, resource);
		return true;
	}

	public updateResource(resource: GeoResource): void {
		resources.set(resource.id, resource);
	}

	public deleteResource(id: string): void {
		resources.delete(id);
	}

	public getAllResources(): GeoResource[] {
		return Array.from(resources.values());
	}

	public getDistanceInMeters = (pos1: Position, pos2: Position): number => {
		const toRadians = (degrees: number) => degrees * (Math.PI / 180);

		const lat1 = toRadians(pos1[0]);
		const lon1 = toRadians(pos1[1]);
		const lat2 = toRadians(pos2[0]);
		const lon2 = toRadians(pos2[1]);

		const dLat = lat2 - lat1;
		const dLon = lon2 - lon1;

		const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
		const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

		return EARTH_RADIUS * c;
	}
	
}

