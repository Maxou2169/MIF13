import { GeoResource, Position } from "../models/georesource.model";
//import { mockGeoResources } from "../mocks/mocksData";

export default class GeoResourceDAO {
	private static instance: GeoResourceDAO;

	private resources: Map<string, GeoResource> = new Map();

	/*private constructor() {
		mockGeoResources.forEach(resource => {
			this.resources.set(resource.id, resource);
		});
	}*/

	public static getInstance(): GeoResourceDAO {
		if (!GeoResourceDAO.instance) {
			GeoResourceDAO.instance = new GeoResourceDAO();
		}
		return GeoResourceDAO.instance;
	}

	public addResource(resource: GeoResource): void {
		this.resources.set(resource.id, resource);
	}

	public getResource(id: string): GeoResource | undefined {
		return this.resources.get(id);
	}

	public updatePosition(resourceId: string, position: Position): boolean {
		const resource = this.resources.get(resourceId);
		if (!resource) return false;

		resource.position = position;
		this.resources.set(resourceId, resource);
		return true;
	}

	public updateResource(resource: GeoResource): void {
		this.resources.set(resource.id, resource);
	}

	public deleteResource(id: string): void {
		this.resources.delete(id);
	}

	public getAllResources(): GeoResource[] {
		return Array.from(this.resources.values());
	}
}
