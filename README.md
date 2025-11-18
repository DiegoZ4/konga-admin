# Konga Admin

Sistema de administración para la aplicación Konga, construido con Next.js 14 y Firebase.

## 🚀 Características

- ✅ Sistema de autenticación con nombre y DNI
- ✅ Integración con Firebase Firestore
- ✅ Panel de control (Dashboard) protegido
- ✅ Diseño responsive con Tailwind CSS
- ✅ TypeScript para type safety

## 📋 Requisitos Previos

- Node.js 18+ instalado
- Cuenta de Firebase configurada
- Acceso a la base de datos Firestore de Konga

## 🔧 Configuración

### 1. Instalar dependencias

```bash
npm install
```

### 2. Configurar variables de entorno

Crea un archivo `.env.local` en la raíz del proyecto con las credenciales de Firebase:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=tu_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=konga-6b3c6.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=konga-6b3c6
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=konga-6b3c6.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=tu_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=tu_app_id
```

**Para obtener estas credenciales:**
1. Ve a [Firebase Console](https://console.firebase.google.com/u/2/project/konga-6b3c6/settings/general)
2. Ve a Configuración del proyecto > General
3. En "Tus apps" selecciona la app web o créala si no existe
4. Copia las credenciales de configuración

### 3. Ejecutar en desarrollo

```bash
npm run dev
```

La aplicación estará disponible en [http://localhost:3000](http://localhost:3000)

## 📱 Uso del Sistema

### Login

El sistema de login utiliza dos campos:
- **Nombre**: El nombre del usuario registrado en Firestore
- **DNI**: El número de documento del usuario

El sistema valida estas credenciales contra la colección `users` en Firestore.

### Estructura de Usuario en Firestore

```typescript
{
  uid: string;
  name: string;
  surname: string;
  dni: number;
  cellphone: string;
  role: 'employee' | 'admin';
  image?: string;
  branches: string[];
  days: string[];
}
```

## 📁 Estructura del Proyecto

```
konga-admin/
├── src/
│   ├── app/
│   │   ├── login/
│   │   │   └── page.tsx         # Página de login
│   │   ├── dashboard/
│   │   │   └── page.tsx         # Dashboard principal
│   │   ├── layout.tsx           # Layout raíz con AuthProvider
│   │   ├── page.tsx             # Página de inicio (redirección)
│   │   └── globals.css          # Estilos globales
│   ├── components/
│   │   └── ProtectedRoute.tsx   # Componente para rutas protegidas
│   ├── context/
│   │   └── AuthContext.tsx      # Contexto de autenticación
│   ├── lib/
│   │   ├── firebase.ts          # Configuración de Firebase
│   │   └── auth.ts              # Funciones de autenticación
│   └── types/
│       └── user.ts              # Tipos TypeScript
├── .env.example                 # Ejemplo de variables de entorno
├── .env.local                   # Variables de entorno (crear este archivo)
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── next.config.mjs
```

## 🔒 Seguridad

- Las rutas del dashboard están protegidas con el componente `ProtectedRoute`
- La sesión se mantiene en `localStorage`
- Solo usuarios registrados en Firestore pueden acceder

## 🎨 Tecnologías Utilizadas

- **Next.js 14**: Framework de React con App Router
- **TypeScript**: Para tipado estático
- **Tailwind CSS**: Framework de CSS utility-first
- **Firebase**: Backend as a Service (Firestore)
- **React Context**: Para manejo de estado de autenticación

## 📝 Próximos Pasos

El sistema está listo para expandirse. Algunas ideas:

- Módulo de gestión de activaciones
- Módulo de gestión de usuarios
- Módulo de gestión de sucursales (branches)
- Módulo de reportes
- Gestión de juguetes (toys)
- Sistema de mantenimiento

## 🐛 Solución de Problemas

### Error de conexión a Firebase

Verifica que:
1. Las credenciales en `.env.local` sean correctas
2. El proyecto de Firebase tenga Firestore habilitado
3. Las reglas de seguridad de Firestore permitan lectura

### Usuario no encontrado

Verifica que:
1. El usuario existe en la colección `users` de Firestore
2. El nombre y DNI coincidan exactamente (case-sensitive para el nombre)
3. El campo `dni` en Firestore sea de tipo `number`

## 📄 Licencia

Este proyecto es privado y está destinado únicamente para uso interno de Konga.
