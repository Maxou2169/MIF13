import Role from "./roles.model";

export type Position = [number, number];

export interface Resource {
    id: string;
    position: Position;
    role: Role;
    vitrineTTL?: number;  // Seulement pour vitrines
    vitrinesTraitees?: number; // Seulement pour voleur/policier
}
