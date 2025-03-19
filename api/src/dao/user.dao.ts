import User from '../models/user.model';

const users: User[] = [];

export default class UserDao {

	createUser(user: User): User {
		users.push(user);
		return user;
	}

	getUserById(id: string): User | undefined {
		return users.find(user => user.login === id);
	}

	getAllUsers(): User[] {
		return users;
	}

	updateUser(id: string, updatedUser: Partial<User>): User | undefined {
		const userIndex = users.findIndex(user => user.login === id);
		if (userIndex !== -1) {
			users[userIndex] = { ...users[userIndex], ...updatedUser };
			return users[userIndex];
		}
		return undefined;
	}

	deleteUser(id: string): boolean {
		const userIndex = users.findIndex(user => user.login === id);
		if (userIndex !== -1) {
			users.splice(userIndex, 1);
			return true;
		}
		return false;
	}
}