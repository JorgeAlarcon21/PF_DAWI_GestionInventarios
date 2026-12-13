
// 1. Solicitud de registro
export interface UsuarioRequest {
  username: string;
  password: string;
}

// 2. Respuesta de registro
export interface UsuarioResponse {
  id: number;
  username: string;
}

// 3. Solicitud de inicio de sesión
export interface LoginRequest {
  username: string;
  password: string;
}

// 4. Respuesta de inicio de sesión
export interface LoginResponse {
  id: number;
  username: string;
  mensaje: string;
}

// 5. Respuesta del token CSRF
export interface CsrfResponse {
  headerName: string;
  parameterName: string;
  token: string;
}

// 6. Respuesta de error del backend
export interface ApiErrorResponse {
  mensaje: string;
}
