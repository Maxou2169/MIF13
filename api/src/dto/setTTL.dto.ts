export default interface SetTTL {
    ttl: number;
}

export const isSetTTL = (v : unknown) : v is SetTTL  => {
	if (typeof v !== 'object' || v === null) {
		return false;
	}
    
	if (!('ttl' in v)) {
		return false;
	}

	return typeof v.ttl === "number";
}
