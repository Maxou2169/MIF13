import { Config } from "../models/config.model";
import { Perimeter, Position } from "../models/georesource.model";

export default class ConfigProvider {
	private static instance: ConfigProvider;

	private config: Config = {
		initialTTL: new Date(Date.now() + 60 * 60 * 1000), // 1h
	};

	private constructor() {}

	public static getInstance(): ConfigProvider {
		if (!ConfigProvider.instance) {
			ConfigProvider.instance = new ConfigProvider();
		}
		return ConfigProvider.instance;
	}

	public get(): Config {
		return this.config;
	}

	public update(c: Partial<Config>) {
		Object.assign(this.config, c);
	}

	public setZRRLimits(limits: Perimeter) {
		if (limits.length === 2) {
			this.config.perimeter = limits;
		}
	}

	public getZRRLimits(): Position[] | null {
		return this.config.perimeter ?? null;
	}

	public getConfig(): Config {
		return this.config;
	}
}
