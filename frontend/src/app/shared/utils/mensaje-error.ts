import { HttpErrorResponse } from '@angular/common/http';

// Obtiene el mensaje del backend ({ "mensaje": "..." }) o uno por defecto
export function obtenerMensajeError(
  error: HttpErrorResponse,
  mensajePorDefecto: string
): string {

  const cuerpo = error.error as { mensaje?: string } | null;

  if (cuerpo && typeof cuerpo.mensaje === 'string' && cuerpo.mensaje) {
    return cuerpo.mensaje;
  }

  if (error.status === 403) {
    return 'No tienes permiso para realizar esta acción.';
  }

  if (error.status === 0) {
    return 'No se pudo conectar con el servidor.';
  }

  return mensajePorDefecto;
}
