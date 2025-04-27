import { GeoResource, Position } from "../models/georesource.model";
import { mockGeoResources } from "../mocks/mocksData";

const resources: Map<string, GeoResource> = new Map();

export default class GeoResourceDAO {

	constructor() {
        mockGeoResources.forEach(resource => {
            resources.set(resource.id, resource);
        });
    }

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

	
}

