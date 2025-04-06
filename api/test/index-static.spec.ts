import request from 'supertest';
import app from '../src/app';

import "jasmine";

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
  

