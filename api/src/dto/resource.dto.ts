import { Position } from "../models/georesource.model";


export default interface GeoResourceDto {
    resourceId: string;
    position: Position;
    operationType: boolean;
}