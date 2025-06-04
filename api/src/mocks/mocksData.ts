import { GeoResource, Personne, Vitrine } from "../models/georesource.model";
import Role from "../models/roles.model";

export const mockGeoResources: GeoResource[] = [
    {
    	id: "vitrine-1",
    	position: [45.764043, 4.835659],
    	role: Role.VITRINE,
    	vitrineTTL: new Date(Date.now() + 3600 * 1000),
    } as Vitrine,
    {
    	id: "vitrine-2",
    	position: [45.75801, 4.800101],
    	role: Role.VITRINE,
    	vitrineTTL: new Date(Date.now() + 7200 * 1000),
    } as Vitrine,
    {
    	id: "policier-1",
    	position: [45.750000, 4.850000],
    	role: Role.POLICIER,
    	vitrinesTraitees: 5,
    } as Personne,
    {
    	id: "voleur-1",
    	position: [45.7310208, 4.8693248],
    	role: Role.VOLEUR,
    	vitrinesTraitees: 2,
    } as Personne,
    {
    	id: "joueur",
    	position: [45.765000, 4.835000],
    	role: Role.POLICIER,
    } as Personne,
];