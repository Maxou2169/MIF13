import Role from "./roles.model";

export function isPosition(value: unknown): value is Position {
	return (
		Array.isArray(value) && 
      value.length === 2 && 
      typeof value[0] === 'number' && 
      typeof value[1] === 'number'
	);
}

export type Position = [number, number];

export function isPerimeter(value: unknown): value is Perimeter {
	return (
		Array.isArray(value) && 
    value.length === 2 && 
    isPosition(value[0]) && 
    isPosition(value[1])
	);
}
export type Perimeter = [Position, Position];

export interface GeoResource {
    id: string;
    position?: Position;
    role: Role;
}

export interface Vitrine extends GeoResource {
    role: Role.VITRINE;
    vitrineTTL: number;  // Seulement pour vitrines
} 

export interface Personne extends GeoResource {
    role: Role.POLICIER | Role.VOLEUR;
    vitrinesTraitees: number; // Seulement pour voleur/policier
}