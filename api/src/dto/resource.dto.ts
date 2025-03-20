import { Position } from "../models/georesource.model";


export default interface ResourceDto {
    resourceId: string;
    position: Position;
    operationType: boolean;
}