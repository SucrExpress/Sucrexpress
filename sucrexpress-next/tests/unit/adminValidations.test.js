import { describe, expect, it } from 'vitest';
import {
  sanitizeInput,
  validarNombre,
  validarEmail,
  validarTelefono,
  validarCI,
  validarDireccion,
  validarCiudad,
  validarPeso,
  validarPrecio,
  validarCodigoGuia,
  validarPassword,
  validarConfirmPassword,
} from '../../src/utils/adminValidations';

describe('validaciones del formulario administrativo', () => {
  it('retira caracteres peligrosos antes de guardar una nota', () => {
    expect(sanitizeInput('  Caja <urgente>;\n ')).toBe('Caja urgente');
  });

  it('convierte una entrada que no es texto en cadena vacía', () => {
    expect(sanitizeInput(null)).toBe('');
  });

  it('acepta un nombre boliviano con acentos', () => {
    expect(validarNombre('María Núñez').isValid).toBe(true);
  });

  it('rechaza un nombre con cifras', () => {
    expect(validarNombre('María 2').isValid).toBe(false);
  });

  it('exige el nombre del destinatario', () => {
    expect(validarNombre('   ').error).toBe('El nombre es requerido');
  });

  it('acepta una dirección de correo completa', () => {
    expect(validarEmail('cliente@gmail.com').isValid).toBe(true);
  });

  it('rechaza un correo sin dominio', () => {
    expect(validarEmail('cliente@').isValid).toBe(false);
  });

  it('acepta un teléfono de ocho dígitos', () => {
    expect(validarTelefono('71234567').isValid).toBe(true);
  });

  it('rechaza un teléfono demasiado corto', () => {
    expect(validarTelefono('123456').error).toContain('7 dígitos');
  });

  it('acepta un documento con complemento', () => {
    expect(validarCI('1234567-89').isValid).toBe(true);
  });

  it('rechaza letras en el documento', () => {
    expect(validarCI('1234A67').isValid).toBe(false);
  });

  it('acepta una dirección con número de casa', () => {
    expect(validarDireccion('Calle Bolívar #123').isValid).toBe(true);
  });

  it('rechaza una dirección formada solo por números', () => {
    expect(validarDireccion('123456').isValid).toBe(false);
  });

  it('acepta una ciudad con dos palabras', () => {
    expect(validarCiudad('Santa Cruz').isValid).toBe(true);
  });

  it('rechaza una ciudad con cifras', () => {
    expect(validarCiudad('Sucre2').isValid).toBe(false);
  });

  it('acepta peso positivo con dos decimales', () => {
    expect(validarPeso('6.25').isValid).toBe(true);
  });

  it('rechaza peso con más de dos decimales', () => {
    expect(validarPeso('6.257').isValid).toBe(false);
  });

  it('acepta un precio de envío cero', () => {
    expect(validarPrecio('0').isValid).toBe(true);
  });

  it('rechaza precios negativos', () => {
    expect(validarPrecio('-1').isValid).toBe(false);
  });

  it('acepta un número de guía alfanumérico', () => {
    expect(validarCodigoGuia('GS-12345').isValid).toBe(true);
  });

  it('rechaza caracteres ajenos al número de guía', () => {
    expect(validarCodigoGuia('GS/12345').isValid).toBe(false);
  });

  it('acepta contraseña con letras y cifras', () => {
    expect(validarPassword('Clave123').isValid).toBe(true);
  });

  it('rechaza contraseña sin cifras', () => {
    expect(validarPassword('ClaveLarga').isValid).toBe(false);
  });

  it('rechaza confirmación distinta de la contraseña', () => {
    expect(validarConfirmPassword('Clave123', 'Otra123').isValid).toBe(false);
  });
});
