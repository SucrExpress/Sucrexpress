import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';

/**
 * E2E de lectura contra la aplicación Nest real y el Supabase configurado.
 * Requiere una cuenta académica de prueba; no crea, edita ni borra registros.
 */
describe('API completa con datos de prueba autorizados (e2e)', () => {
  let app: INestApplication<App>;
  let token: string;
  const email = process.env.SQA_EMAIL;
  const password = process.env.SQA_PASSWORD;

  beforeAll(async () => {
    if (!email || !password) {
      throw new Error('Configure SQA_EMAIL y SQA_PASSWORD para el E2E autenticado');
    }
    const module: TestingModule = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = module.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
    const login = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email, password });
    expect(login.status).toBe(201);
    expect(login.body.success).toBe(true);
    token = login.body.data.token;
  });

  afterAll(async () => { if (app) await app.close(); });

  const get = (path: string) => request(app.getHttpServer())
    .get(path)
    .set('Authorization', `Bearer ${token}`);

  it('autentica la cuenta de prueba y entrega un JWT', () => {
    expect(token).toEqual(expect.any(String));
    expect(token.split('.')).toHaveLength(3);
  });

  it('verifica el JWT mediante la ruta protegida', async () => {
    const response = await get('/api/auth/verify');
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  it('rechaza una contraseña incorrecta', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email, password: `${password}-incorrecta` });
    expect(response.status).toBe(401);
  });

  it('rechaza un dominio de correo no permitido', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'prueba@example.com', password: 'Clave123' });
    expect(response.status).toBe(400);
  });

  it('lista los paquetes con la cuenta autenticada', async () => {
    const response = await get('/api/paquetes');
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toEqual(expect.any(Array));
  });

  it('filtra los paquetes pendientes', async () => {
    const response = await get('/api/paquetes?estado=pendiente');
    expect(response.status).toBe(200);
    expect(response.body.data.every((row: { estado: string }) => row.estado === 'pendiente')).toBe(true);
  });

  it('consulta los paquetes disponibles', async () => {
    const response = await get('/api/paquetes/disponibles');
    expect(response.status).toBe(200);
    expect(response.body.data).toEqual(expect.any(Array));
  });

  it('lista los repartidores', async () => {
    const response = await get('/api/repartidores');
    expect(response.status).toBe(200);
    expect(response.body.data).toEqual(expect.any(Array));
  });

  it('consulta repartidores por estado', async () => {
    const response = await get('/api/repartidores/estado/Activo');
    expect(response.status).toBe(200);
    expect(response.body.data).toEqual(expect.any(Array));
  });

  it('consulta repartidores por ciudad', async () => {
    const response = await get('/api/repartidores/ciudad/Sucre');
    expect(response.status).toBe(200);
    expect(response.body.data).toEqual(expect.any(Array));
  });

  it('consulta incidencias paginadas', async () => {
    const response = await get('/api/incidencias?page=1&limit=5');
    expect(response.status).toBe(200);
    expect(response.body.data).toEqual(expect.any(Array));
    expect(response.body.pagination.page).toBe(1);
  });

  it('consulta estadísticas de incidencias', async () => {
    const response = await get('/api/incidencias/estadisticas/resumen');
    expect(response.status).toBe(200);
    expect(response.body.data.total_incidencias).toEqual(expect.any(Number));
  });

  it('lista las rutas de distribución', async () => {
    const response = await get('/api/rutas');
    expect(response.status).toBe(200);
    expect(response.body.data).toEqual(expect.any(Array));
  });

  it('genera el reporte de paquetes de hoy', async () => {
    const response = await get('/api/reportes/paquetes?periodo=hoy');
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  it('genera el reporte de incidencias de hoy', async () => {
    const response = await get('/api/reportes/incidencias?periodo=hoy');
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  it('obtiene la actividad reciente de sincronización', async () => {
    const response = await get('/api/sincronizaciones?limite=5');
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  it('consulta cambios posteriores a una fecha futura sin alterar datos', async () => {
    const response = await get('/api/sincronizaciones/cambios?desde=2099-01-01T00%3A00%3A00.000Z');
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });
});
