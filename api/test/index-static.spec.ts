import request from 'supertest';
import app from '../src/app';

import "jasmine";

let token = 'Bearer eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiJhZG1pbiIsImlzcyI6Im0xaWYxMy11c2VyLWFwaSIsImlhdCI6MTc0Mzk0MzkyNiwiZXhwIjoxNzQzOTQ1NzI2LCJzcGVjaWVzIjoiQURNSU4iLCJvcmlnaW4iOiJodHRwOi8vbG9jYWxob3N0In0.KF0Q3zPlBFYMcsQ0G4IUmiu_Z5KEBx-KneezC7IGnefEOF7_tKkLFc7rC58_WakbgT83clC0LVIZ-Vjg0fpBrQ';
const getToken = async () => {
    const loginResponse = await request('http://localhost:8080')
      .post('/login')
      .send({ login: 'admin', password: 'admin' })
      .set('Content-Type', 'application/json');
  
    console.log('Login Response:', loginResponse.body);
    console.log('Login Response Headers:', loginResponse.headers);
  
    if (!loginResponse.headers['authorization']) {
      throw new Error("Échec de la récupération du token d'authentification");
    }
  
    token = loginResponse.headers['authorization'];
  };


describe("Tests page d'accueil / fichiers statiques", function() {
    it("Test redirection depuis /", async function() {
        const res = await request(app).get("/");
        expect(res.status).toBe(302);
    });

    it("Test fichier statique", async function() {
        const res = await request(app).get("/static/index.html");
        expect(res.status).toBe(200);
    });
});

describe('POST /admin/handleInitPerimetre', () => {
    beforeAll(async () => {
        await getToken();
      });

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
});

describe('POST /admin/handleSetTTLInitial', () => {
    beforeAll(async () => {
        await getToken();
      });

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
    beforeAll(async () => {
        await getToken();
      });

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


