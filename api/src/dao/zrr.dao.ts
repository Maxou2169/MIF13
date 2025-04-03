import { Position } from "../models/georesource.model";

class ZRRDAO {
	private zrrLimits: Position[] | null = null;

	setZRRLimits(limits: Position[]) {
		if (limits.length === 2) {
			this.zrrLimits = limits;
		}
	}

	getZRRLimits(): Position[] | null {
		return this.zrrLimits;
	}
}

export default new ZRRDAO();
