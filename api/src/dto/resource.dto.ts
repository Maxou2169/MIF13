import { Position } from "../models/resource.model";


export default interface ResourceDto {
    resourceId: string;
    position: Position;
    operationType: boolean;
}