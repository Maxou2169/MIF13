import Role from "./roles.model";

export type Position = [number, number];

export interface Resource {
    id: string;
    position: Position;
    role: Role;
}

export interface Vitrine extends Resource {
    role: Role.VITRINE;
    vitrineTTL: number;  // Seulement pour vitrines
} 

export interface Personne extends Resource {
    role: Role.POLICIER | Role.VOLEUR;
    vitrinesTraitees: number; // Seulement pour voleur/policier
}