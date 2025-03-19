import User from '../models/user.model';

export default class UserDao {
	private users: User[] = [];

	createUser(user: User): User {
		this.users.push(user);
		return user;
	}

	getUserById(id: string): User | undefined {
		return this.users.find(user => user.login === id);
	}

	getAllUsers(): User[] {
		return this.users;
	}

	updateUser(id: string, updatedUser: Partial<User>): User | undefined {
		const userIndex = this.users.findIndex(user => user.login === id);
		if (userIndex !== -1) {
			this.users[userIndex] = { ...this.users[userIndex], ...updatedUser };
			return this.users[userIndex];
		}
		return undefined;
	}

	deleteUser(id: string): boolean {
		const userIndex = this.users.findIndex(user => user.login === id);
		if (userIndex !== -1) {
			this.users.splice(userIndex, 1);
			return true;
		}
		return false;
	}
}