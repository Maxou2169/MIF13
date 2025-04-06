import request from 'supertest';
import app from '../src/app';

import "jasmine";

let token = 'Bearer eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiJhZG1pbiIsImlzcyI6Im0xaWYxMy11c2VyLWFwaSIsImlhdCI6MTc0Mzk0NzY3OSwiZXhwIjoxNzQzOTQ5NDc5LCJzcGVjaWVzIjoiQURNSU4iLCJvcmlnaW4iOiJodHRwOi8vbG9jYWxob3N0In0.NU9AkaPKuzi9DknTPT1XW9gIkB-ulrpKutqjMkdlMRS6L5DyJuSiG8ILm7TU3bttQ7if57nIVGiEbZ03qrwdJg';
const getToken = async () => {

    const loginDao = {login:"admin",password:"admin"}

    const loginResponse = await request('http://localhost:8080')
      .post('/login')
      .send(loginDao)
      .set('Content-Type', 'application/json');
  
    console.log('Login Response:', loginResponse.body);
    console.log('Login Response Headers:', loginResponse.headers);
  
    token = loginResponse.headers['authorization'];

    console.log('Token:', token);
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


