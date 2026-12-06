import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { LoginDto } from './auth/dto/login.dto';
import { RegisterDto } from './auth/dto/register.dto';
import { CreatePaqueteDto } from './paquetes/dto/create-paquete.dto';

const errorsFor = <T extends object>(Dto: new () => T, payload: Record<string, unknown>) =>
  validateSync(plainToInstance(Dto, payload)).map((error) => error.property);

const login = { email: 'prueba@gmail.com', password: 'clave-segura' };
const register = { usuario: 'Usuario Prueba', ...login };
const paquete = {
  numero_guia: 'GS-2026-100', nombre_destinatario: 'Ana', apellido_destinatario: 'Pérez',
  ci_destinatario: '1234567', email_destinatario: 'ana@gmail.com',
  telefono_destinatario: '71234567', direccion_destino: 'Calle 1', numero_casa: '12',
  ciudad_destino: 'Sucre', contenido: 'Documentos', peso: 2.5, precio_envio: 18,
};

describe('Validación de DTO de autenticación y paquetes (unitarias)', () => {
  it('acepta un login válido', () => {
    expect(errorsFor(LoginDto, login)).toEqual([]);
  });

  it('rechaza un email de login mal formado', () => {
    expect(errorsFor(LoginDto, { ...login, email: 'sin-arroba' })).toContain('email');
  });

  it('requiere email en login', () => {
    expect(errorsFor(LoginDto, { password: login.password })).toContain('email');
  });

  it('requiere contraseña en login', () => {
    expect(errorsFor(LoginDto, { email: login.email })).toContain('password');
  });

  it('rechaza contraseña numérica en login', () => {
    expect(errorsFor(LoginDto, { ...login, password: 1234 })).toContain('password');
  });

  it('acepta un registro válido sin código de tipo', () => {
    expect(errorsFor(RegisterDto, register)).toEqual([]);
  });

  it('rechaza email de registro mal formado', () => {
    expect(errorsFor(RegisterDto, { ...register, email: 'correo' })).toContain('email');
  });

  it('requiere nombre de usuario en registro', () => {
    expect(errorsFor(RegisterDto, login)).toContain('usuario');
  });

  it('rechaza nombre de usuario numérico', () => {
    expect(errorsFor(RegisterDto, { ...register, usuario: 77 })).toContain('usuario');
  });

  it('acepta un código de tipo numérico', () => {
    expect(errorsFor(RegisterDto, { ...register, codigo_tu: 2 })).toEqual([]);
  });

  it('rechaza un código de tipo textual', () => {
    expect(errorsFor(RegisterDto, { ...register, codigo_tu: 'administrador' })).toContain('codigo_tu');
  });

  it('acepta un paquete completo', () => {
    expect(errorsFor(CreatePaqueteDto, paquete)).toEqual([]);
  });

  it('requiere número de guía', () => {
    const { numero_guia: _omitido, ...resto } = paquete;
    expect(errorsFor(CreatePaqueteDto, resto)).toContain('numero_guia');
  });

  it('requiere nombre de destinatario', () => {
    const { nombre_destinatario: _omitido, ...resto } = paquete;
    expect(errorsFor(CreatePaqueteDto, resto)).toContain('nombre_destinatario');
  });

  it('rechaza un email de destinatario inválido', () => {
    expect(errorsFor(CreatePaqueteDto, { ...paquete, email_destinatario: 'incorrecto' }))
      .toContain('email_destinatario');
  });

  it('convierte un peso numérico recibido como cadena', () => {
    expect(errorsFor(CreatePaqueteDto, { ...paquete, peso: '2.5' })).toEqual([]);
  });

  it('rechaza un peso que no puede convertirse a número', () => {
    expect(errorsFor(CreatePaqueteDto, { ...paquete, peso: 'mucho' })).toContain('peso');
  });

  it('rechaza un precio que no puede convertirse a número', () => {
    expect(errorsFor(CreatePaqueteDto, { ...paquete, precio_envio: 'gratis' })).toContain('precio_envio');
  });

  it('acepta coordenadas numéricas opcionales', () => {
    expect(errorsFor(CreatePaqueteDto, { ...paquete, latitud_destino: -19.03, longitud_destino: -65.25 }))
      .toEqual([]);
  });

  it('rechaza una latitud no numérica', () => {
    expect(errorsFor(CreatePaqueteDto, { ...paquete, latitud_destino: 'sur' }))
      .toContain('latitud_destino');
  });

  it('rechaza observaciones numéricas', () => {
    expect(errorsFor(CreatePaqueteDto, { ...paquete, observaciones: 123 }))
      .toContain('observaciones');
  });
});
