import { Position } from "./georesource.model";

export interface Config {
    initialTTL : Date;
    perimeter? : Position[];
}