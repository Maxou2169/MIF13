import { Position } from "../models/georesource.model";

const EARTH_RADIUS = 6371000; // Rayon de la Terre en mètres

export default class UtilsPositionDAO {

    public static getDistanceInMeters = (pos1: Position, pos2: Position): number => {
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