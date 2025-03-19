import { Resource, Position } from "../models/resource.model";

const resources: Map<string, Resource> = new Map();

export default class ResourceDAO {

	public addResource(resource: Resource): void {
		resources.set(resource.id, resource);
	}

	public getResource(id: string): Resource | undefined {
		return resources.get(id);
	}

	public updatePosition(resourceId: string, position: Position): boolean {
		const resource = resources.get(resourceId);
		if (!resource) return false;

		resource.position = [position[0], position[1]];
		resources.set(resourceId, resource);
		return true;
	}

	public deleteResource(id: string): void {
		resources.delete(id);
	}

	public getAllResources(): Resource[] {
		return Array.from(resources.values());
	}
}

