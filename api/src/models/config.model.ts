import { Perimeter } from "./georesource.model";

export interface Config {
    initialTTL : number;
    perimeter ?: Perimeter;
}