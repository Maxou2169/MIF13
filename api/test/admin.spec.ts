import request from 'supertest';
import app from '../src/app';

import "jasmine";

let token = '';
const getToken = async () => {
    const loginDto = { login: "admin", password: "admin" };

    console.log("Sending login request with body:", loginDto);

    const loginResponse = await fetch('http://localhost:8080/login', {
        method: 'POST',
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            'Origin': 'http://localhost',
        },
        body: JSON.stringify(loginDto),
    });

    if (loginResponse.status !== 204) {
        throw new Error("Échec de la connexion : statut non 204.");
    }

    const authHeader = loginResponse.headers.get('Authorization');

    if (!authHeader) {
        throw new Error("Échec de la récupération du token d'authentification.");
    }

    token = authHeader;
};

beforeAll(async () => {
    await getToken();
});


describe('POST /admin/handleInitPerimetre', () => {

    it('should return 200 and success message if perimeter is valid', async () => {
        type Position = [number, number];
        const validPerimeter: Position[] = [
            [45.764043, 4.835659],
            [45.750000, 4.800000]
        ];

        const response = await request(app)
            .post('/admin/init-perimetre')
            .set('Authorization', token)
            .send(validPerimeter);

        expect(response.status).toBe(200);
        expect(response.body.message).toBe('Perimètre enregistré');
    });

    it('should return 400 if perimeter is invalid', async () => {
        const invalidPerimeter = {}; // Données invalides pour le périmètre

        const response = await request(app)
            .post('/admin/init-perimetre')
            .set('Authorization', token)
            .send(invalidPerimeter);

        expect(response.status).toBe(400);
        expect(response.text).toBe('Mauvais pérmiètre ou DTO founi.');
    });

    it('should return 401 if token is missing', async () => {
        type Position = [number, number];
        const validPerimeter: Position[] = [
            [45.764043, 4.835659],
            [45.750000, 4.800000]
        ];

        const response = await request(app)
            .post('/admin/init-perimetre')
            .send(validPerimeter);

        expect(response.status).toBe(401);
    })

});

describe('POST /admin/handleSetTTLInitial', () => {

    it('should return 200 and success message if TTL is valid', async () => {
        const validTTL = { ttl: 3600 };

        const response = await request(app)
            .post('/admin/set-ttl-initial')
            .set('Authorization', token)
            .send(validTTL);

        expect(response.status).toBe(200);
        expect(response.body.message).toBe('TTL enregistré');
    });

    it('should return 400 if TTL is invalid', async () => {
        const invalidTTL = {}; // Données invalides pour le TTL

        const response = await request(app)
            .post('/admin/set-ttl-initial')
            .set('Authorization', token)
            .send(invalidTTL);

        expect(response.status).toBe(400);
        expect(response.text).toBe('Mauvais TTL ou DTO founi.');
    });
});

describe('POST /admin/apparition-vitrine', () => {

    it('should return 200 and create a vitrine if position is valid', async () => {
        const validPosition = [45.764043, 4.835659]; // Position valide

        const response = await request(app)
            .post('/admin/apparition-vitrine')
            .set('Authorization', token)
            .send(validPosition);

        expect(response.status).toBe(200);
        expect(response.body.id).toBeDefined();
        expect(response.body.position).toEqual(validPosition);
        expect(response.body.role).toBe('VITRINE');
        expect(response.body.vitrineTTL).toBeDefined();
    });

    it('should return 400 if position is invalid', async () => {
        const invalidPosition = {}; // Position invalide

        const response = await request(app)
            .post('/admin/apparition-vitrine')
            .set('Authorization', token)
            .send(invalidPosition);

        expect(response.status).toBe(400);
        expect(response.text).toBe('Position is not correct');
    });
});


