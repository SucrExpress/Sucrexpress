import { BadRequestException, INestApplication, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { PaquetesController } from '../../src/paquetes/paquetes.controller';
import { PaquetesService } from '../../src/paquetes/paquetes.service';

describe('Paquetes: rutas HTTP y controlador (integración)', () => {
  let app: INestApplication;
  let service: Record<string, jest.Mock>;

  beforeEach(async () => {
    service = Object.fromEntries(
      ['findAll', 'getDisponibles', 'findOne', 'getQR', 'create', 'update', 'asignar', 'aceptar', 'remove']
        .map((method) => [method, jest.fn().mockResolvedValue({ success: true, data: { method } })]),
    );
    const module = await Test.createTestingModule({
      controllers: [PaquetesController],
      providers: [{ provide: PaquetesService, useValue: service }],
    }).compile();
    app = module.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
  });

  afterEach(async () => { await app.close(); });

  it('lista paquetes sin filtros', async () => {
    const res = await request(app.getHttpServer()).get('/api/paquetes').expect(200);
    expect(res.body.data.method).toBe('findAll');
    expect(service.findAll).toHaveBeenCalledWith({ estado: undefined, ciudad: undefined });
  });

  it('pasa el filtro de estado al servicio', async () => {
    await request(app.getHttpServer()).get('/api/paquetes?estado=pendiente').expect(200);
    expect(service.findAll).toHaveBeenCalledWith({ estado: 'pendiente', ciudad: undefined });
  });

  it('pasa el filtro de ciudad al servicio', async () => {
    await request(app.getHttpServer()).get('/api/paquetes?ciudad=Sucre').expect(200);
    expect(service.findAll).toHaveBeenCalledWith({ estado: undefined, ciudad: 'Sucre' });
  });

  it('combina ambos filtros', async () => {
    await request(app.getHttpServer()).get('/api/paquetes?estado=entregado&ciudad=La%20Paz').expect(200);
    expect(service.findAll).toHaveBeenCalledWith({ estado: 'entregado', ciudad: 'La Paz' });
  });

  it('separa la ruta de paquetes disponibles de la ruta por ID', async () => {
    const res = await request(app.getHttpServer()).get('/api/paquetes/disponibles').expect(200);
    expect(res.body.data.method).toBe('getDisponibles');
    expect(service.findOne).not.toHaveBeenCalled();
  });

  it('obtiene un paquete por ID', async () => {
    await request(app.getHttpServer()).get('/api/paquetes/pkg-7').expect(200);
    expect(service.findOne).toHaveBeenCalledWith('pkg-7');
  });

  it('obtiene el QR del paquete correcto', async () => {
    await request(app.getHttpServer()).get('/api/paquetes/pkg-7/qr').expect(200);
    expect(service.getQR).toHaveBeenCalledWith('pkg-7');
    expect(service.findOne).not.toHaveBeenCalled();
  });

  it('crea un paquete y responde 201', async () => {
    const res = await request(app.getHttpServer()).post('/api/paquetes').send({ numero_guia: 'GS-7' }).expect(201);
    expect(res.body.success).toBe(true);
    expect(service.create).toHaveBeenCalledWith({ numero_guia: 'GS-7' });
  });

  it('conserva los campos enviados al crear', async () => {
    const body = { numero_guia: 'GS-8', peso: 2.5, ciudad_destino: 'Sucre' };
    await request(app.getHttpServer()).post('/api/paquetes').send(body).expect(201);
    expect(service.create).toHaveBeenCalledWith(body);
  });

  it('actualiza el paquete indicado', async () => {
    await request(app.getHttpServer()).put('/api/paquetes/pkg-2').send({ estado: 'en_ruta' }).expect(200);
    expect(service.update).toHaveBeenCalledWith('pkg-2', { estado: 'en_ruta' });
  });

  it('envía la asignación al paquete y repartidor indicados', async () => {
    const body = { repartidor_id: 'rep-3', repartidor_nombre: 'Ana' };
    await request(app.getHttpServer()).put('/api/paquetes/pkg-2/asignar').send(body).expect(200);
    expect(service.asignar).toHaveBeenCalledWith('pkg-2', body);
  });

  it('envía la aceptación al paquete indicado', async () => {
    await request(app.getHttpServer()).put('/api/paquetes/pkg-2/aceptar').send({ observacion: 'OK' }).expect(200);
    expect(service.aceptar).toHaveBeenCalledWith('pkg-2', { observacion: 'OK' });
  });

  it('elimina el paquete indicado', async () => {
    await request(app.getHttpServer()).delete('/api/paquetes/pkg-2').expect(200);
    expect(service.remove).toHaveBeenCalledWith('pkg-2');
  });

  it('propaga 404 cuando el paquete no existe', async () => {
    service.findOne.mockRejectedValue(new NotFoundException('Paquete no encontrado'));
    const res = await request(app.getHttpServer()).get('/api/paquetes/ausente').expect(404);
    expect(res.body.message).toBe('Paquete no encontrado');
  });

  it('propaga 400 cuando un filtro no es válido', async () => {
    service.findAll.mockRejectedValue(new BadRequestException('Filtro inválido'));
    const res = await request(app.getHttpServer()).get('/api/paquetes?estado=otro').expect(400);
    expect(res.body.message).toBe('Filtro inválido');
  });

  it('devuelve sin alteración los datos del servicio', async () => {
    service.getDisponibles.mockResolvedValue({ success: true, data: [{ id: 'pkg-1' }] });
    const res = await request(app.getHttpServer()).get('/api/paquetes/disponibles').expect(200);
    expect(res.body).toEqual({ success: true, data: [{ id: 'pkg-1' }] });
  });

  it('espera el resultado asíncrono del servicio', async () => {
    service.findOne.mockResolvedValue(Promise.resolve({ success: true, data: { id: 'pkg-9' } }));
    const res = await request(app.getHttpServer()).get('/api/paquetes/pkg-9').expect(200);
    expect(res.body.data.id).toBe('pkg-9');
  });

  it('no llama al servicio de creación en una consulta GET', async () => {
    await request(app.getHttpServer()).get('/api/paquetes').expect(200);
    expect(service.create).not.toHaveBeenCalled();
  });
});
