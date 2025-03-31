import { Position } from "./georesource.model";

export interface Config {
    initialTTL : number;
    perimeter? : Position[];
}