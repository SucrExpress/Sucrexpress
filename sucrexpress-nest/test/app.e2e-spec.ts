import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

describe('Acceso a la API (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
  });

  it('rechaza el listado de paquetes sin token', () => {
    return request(app.getHttpServer())
      .get('/api/paquetes')
      .expect(401)
      .expect(({ body }) => {
        expect(body.message).toBe('Token no proporcionado');
        expect(body.data).toBeUndefined();
      });
  });

  it('rechaza el listado de paquetes con token inválido', () => {
    return request(app.getHttpServer())
      .get('/api/paquetes')
      .set('Authorization', 'Bearer token-invalido')
      .expect(401)
      .expect(({ body }) => {
        expect(body.message).toBe('Token inválido o expirado');
        expect(body.data).toBeUndefined();
      });
  });

  afterEach(async () => {
    await app.close();
  });
});
