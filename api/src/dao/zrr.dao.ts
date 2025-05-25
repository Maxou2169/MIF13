import { Perimeter, Position } from "../models/georesource.model";

class ZRRDAO {
	private zrrLimits: Perimeter | null = [
      [45.750000, 4.800000],
      [45.770000, 4.850000],
    ];

	setZRRLimits(limits: Perimeter) {
		if (limits.length === 2) {
			this.zrrLimits = limits;
		}
	}

	getZRRLimits(): Position[] | null {
		return this.zrrLimits;
	}
}

export default new ZRRDAO();
