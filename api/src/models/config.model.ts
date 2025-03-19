import { Perimeter } from "./resource.model";

export interface Config {
    initialTTL : number;
    perimeter ?: Perimeter;
}