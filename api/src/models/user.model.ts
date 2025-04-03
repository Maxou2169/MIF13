import Role from "./roles.model";

export default interface User {
    login : string;
    role: Role;
}