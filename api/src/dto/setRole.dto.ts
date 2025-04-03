import Role from "../models/roles.model";

export default interface SetRole {
    role: Role.POLICIER | Role.VOLEUR;
}

export const isSetRole = (v : unknown) : v is SetRole  => {
	if (typeof v !== 'object' || v === null) {
		return false;
	}
    
	if (!('role' in v)) {
		return false;
	}

	const roleValue = (v as Record<string, unknown>).role;
	return roleValue === Role.POLICIER || roleValue === Role.VOLEUR;
}
