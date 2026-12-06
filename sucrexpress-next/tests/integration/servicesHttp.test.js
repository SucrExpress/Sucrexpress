import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import apiClient from '../../src/lib/apiClient';
import { paquetesService } from '../../src/services/paquetesService';
import { incidenciasService } from '../../src/services/incidenciasService';
import { reportesService } from '../../src/services/reportesService';

// Ejercita los servicios reales, Axios y su interceptor JWT. Solo se sustituye
// el transporte externo para no escribir datos en Supabase en esta suite.
describe('servicios web integrados con el cliente HTTP', () => {
  const originalAdapter = apiClient.defaults.adapter;
  let requests;

  beforeEach(() => {
    requests = [];
    localStorage.clear();
    localStorage.setItem('token', 'token-de-prueba');
    apiClient.defaults.adapter = async (config) => {
      requests.push(config);
      return {
        data: { success: true, data: { id: 'resultado' } },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    };
  });

  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter;
    localStorage.clear();
  });

  const request = () => requests.at(-1);

  it('envía un paquete nuevo con JWT y devuelve la respuesta de API', async () => {
    const data = { numero_guia: 'GS-12345', peso: 6 };
    const result = await paquetesService.crear(data);
    expect(result).toEqual({ success: true, data: { id: 'resultado' } });
    expect(request().method).toBe('post');
    expect(request().url).toBe('/paquetes');
    expect(JSON.parse(request().data)).toEqual(data);
    expect(request().headers.Authorization).toBe('Bearer token-de-prueba');
  });

  it('consulta paquetes con un parámetro que evita respuestas en caché', async () => {
    await paquetesService.obtenerTodos();
    expect(request().method).toBe('get');
    expect(request().url).toMatch(/^\/paquetes\?t=\d+$/);
  });

  it('consulta un paquete por su identificador', async () => {
    await paquetesService.obtenerPorId('paquete-7');
    expect(request().url).toMatch(/^\/paquetes\/paquete-7\?t=\d+$/);
  });

  it('envía la edición al paquete seleccionado', async () => {
    await paquetesService.actualizar('paquete-7', { estado: 'entregado' });
    expect(request().method).toBe('put');
    expect(request().url).toBe('/paquetes/paquete-7');
    expect(JSON.parse(request().data)).toEqual({ estado: 'entregado' });
  });

  it('elimina el paquete seleccionado', async () => {
    await paquetesService.eliminar('paquete-7');
    expect(request().method).toBe('delete');
    expect(request().url).toBe('/paquetes/paquete-7');
  });

  it('envía la asignación al repartidor indicado', async () => {
    await paquetesService.asignar('paquete-7', { repartidor_id: 'r-2' });
    expect(request().url).toBe('/paquetes/paquete-7/asignar');
    expect(JSON.parse(request().data)).toEqual({ repartidor_id: 'r-2' });
  });

  it('consulta el QR de un paquete', async () => {
    await paquetesService.obtenerQR('paquete-7');
    expect(request().method).toBe('get');
    expect(request().url).toBe('/paquetes/paquete-7/qr');
  });

  it('acepta un paquete con los datos de entrega', async () => {
    await paquetesService.aceptarPaquete('paquete-7', { recibido_por: 'Cliente' });
    expect(request().url).toBe('/paquetes/paquete-7/aceptar');
    expect(JSON.parse(request().data)).toEqual({ recibido_por: 'Cliente' });
  });

  it('compone filtros y paginación de incidencias', async () => {
    await incidenciasService.getIncidencias({ estado: 'pendiente', search: 'GS-123' }, 2, 5);
    const url = new URL(request().url, 'http://localhost');
    expect(url.pathname).toBe('/incidencias');
    expect(Object.fromEntries(url.searchParams)).toEqual({
      estado: 'pendiente', search: 'GS-123', page: '2', limit: '5',
    });
  });

  it('consulta el detalle de una incidencia', async () => {
    await incidenciasService.getIncidenciaById('inc-4');
    expect(request().url).toBe('/incidencias/inc-4');
  });

  it('envía una respuesta y el estado nuevo del paquete', async () => {
    await incidenciasService.responderIncidencia('inc-4', 'Entregado', 'solucion', 'entregado');
    expect(request().method).toBe('post');
    expect(request().url).toBe('/incidencias/inc-4/responder');
    expect(JSON.parse(request().data)).toEqual({
      respuesta_admin: 'Entregado', tipo_respuesta: 'solucion', nuevo_estado_paquete: 'entregado',
    });
  });

  it('resuelve una incidencia', async () => {
    await incidenciasService.resolverIncidencia('inc-4');
    expect(request().method).toBe('put');
    expect(request().url).toBe('/incidencias/inc-4/resolver');
  });

  it('cancela una incidencia', async () => {
    await incidenciasService.cancelarIncidencia('inc-4');
    expect(request().method).toBe('delete');
    expect(request().url).toBe('/incidencias/inc-4');
  });

  it('consulta estadísticas de incidencias', async () => {
    await incidenciasService.getEstadisticas();
    expect(request().url).toBe('/incidencias/estadisticas/resumen');
  });

  it('consulta el reporte de paquetes del período solicitado', async () => {
    await reportesService.getReportePaquetes('semana');
    expect(request().url).toBe('/reportes/paquetes?periodo=semana');
  });

  it('consulta el reporte de incidencias del período solicitado', async () => {
    await reportesService.getReporteIncidencias('hoy');
    expect(request().url).toBe('/reportes/incidencias?periodo=hoy');
  });

  it('no envía Authorization cuando se ha cerrado sesión', async () => {
    localStorage.removeItem('token');
    await paquetesService.obtenerTodos();
    expect(request().headers.Authorization).toBeUndefined();
  });
});
