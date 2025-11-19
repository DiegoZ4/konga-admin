export interface User {
  uid: string;
  name: string;
  surname: string;
  dni: number;
  cellphone: string;
  password: string; // Contraseña hasheada con bcrypt
  role: 'employee' | 'admin';
  image?: string;
  branches: string[];
  days: string[];
}

export interface LoginCredentials {
  name: string;
  password: string;
}
