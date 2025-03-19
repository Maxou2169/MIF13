import { Config } from "../models/config.model";

const config : Config = {
    initialTTL: 60,
};

export default class ConfigProvider {
    public get () : Config {
        return config;
    }

    public update(c : Partial<Config>) {
        Object.assign(config, c);
    }
}