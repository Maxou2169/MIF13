import Role from "./roles.model";

export function isPosition(value: unknown): value is Position {
	return (
		Array.isArray(value) && 
      value.length === 2 && 
      typeof value[0] === 'number' && 
      typeof value[1] === 'number'
	);
}

export type Position = [number, number]; // [latitude, longitude]

export function isPerimeter(value: unknown): value is Perimeter {
	// Expected structure: [[lat1, lon1], [lat2, lon2]]
	return (
		Array.isArray(value) && 
    value.length === 2 && 
    isPosition(value[0]) && 
    isPosition(value[1])
	);
}
export type Perimeter = [Position, Position]; // [top-left, bottom-right]

export interface GeoResource {
    id: string;
    position?: Position;
    role: Role;
}

export interface Vitrine extends GeoResource {
    role: Role.VITRINE;
    position: Position;
    vitrineTTL: Date;  // Seulement pour vitrines
} 

export interface Personne extends GeoResource {
    role: Role.POLICIER | Role.VOLEUR;
    vitrinesTraitees: number; // Seulement pour voleur/policier
}

export function isPersonne(gr : GeoResource) : gr is Personne {
    return gr.role === Role.POLICIER || gr.role === Role.VOLEUR;
}

export function isVitrine(gr : GeoResource) : gr is Vitrine {
    return gr.role === Role.VITRINE;
}