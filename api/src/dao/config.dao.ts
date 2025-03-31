import { Config } from "../models/config.model";
import { Perimeter, Position } from "../models/georesource.model";

const config : Config = {
	initialTTL: new Date(Date.now() + 60 * 60 * 1000), // 1h
};

export default class ConfigProvider {

	public get () : Config {
		return config;
	}

	public update(c : Partial<Config>) {
		Object.assign(config, c);
	}

	setZRRLimits(limits: Perimeter) {
		if (limits.length === 2) {
			config.perimeter = limits;
		}
	}

	getZRRLimits(): Position[] | null {
		return config.perimeter ?? null;
	}

	getConfig(): Config {
		return config;
	}
}