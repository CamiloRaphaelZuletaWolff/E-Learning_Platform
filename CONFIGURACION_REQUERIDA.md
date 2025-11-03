# 📋 Configuración Requerida para el Proyecto

Este documento contiene **TODAS** las configuraciones necesarias para que el proyecto funcione correctamente sin errores en tiempo de ejecución.

---

## ✅ 1. Configuración de Imágenes (Next.js)

### Ya está configurado ✅
El archivo `next.config.ts` ya está actualizado para permitir imágenes de Unsplash.

**Verificar que contenga**:
```typescript
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
```

### Imágenes Actuales en Uso
El proyecto usa imágenes de **Unsplash** (servicio gratuito de imágenes):
- ✅ No requiere API key
- ✅ No requiere descarga manual
- ✅ Funcionan automáticamente con la configuración de arriba

Las URLs están en `lib/mockData.ts`:
- Web Development: `https://images.unsplash.com/photo-1498050108023-c5249f4df085`
- Data Science: `https://images.unsplash.com/photo-1551288049-bebda4e38f71`
- UI/UX Design: `https://images.unsplash.com/photo-1561070791-2526d30994b5`
- AWS Cloud: `https://images.unsplash.com/photo-1451187580459-43490279c0fa`
- Mobile Dev: `https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c`
- AI: `https://images.unsplash.com/photo-1677442136019-21780ecad995`

---

## 🔥 2. Configuración de Firebase (Para Fase 2)

### ⚠️ Actualmente NO es necesario
El proyecto usa autenticación mock (localStorage). Firebase se implementará en Fase 2.

### Cuando implementes Firebase (Fase 2):

#### Paso 1: Crear Proyecto Firebase
1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Crea un nuevo proyecto
3. Habilita Authentication → Email/Password

#### Paso 2: Obtener Credenciales
En Firebase Console → Project Settings → General:
- Copia la configuración de tu app web

#### Paso 3: Crear archivo de variables de entorno

**Crear archivo**: `.env.local` en la raíz del proyecto

```env
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=tu_api_key_aqui
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=tu_proyecto.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=tu_proyecto_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=tu_proyecto.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=tu_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=tu_app_id

# Optional: Firebase Measurement ID
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=tu_measurement_id
```

#### Paso 4: Crear archivo de configuración Firebase

**Crear archivo**: `lib/firebase.ts`

```typescript
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
```

#### Paso 5: Instalar Firebase SDK

```bash
npm install firebase
```

---

## 📁 3. Archivos Opcionales (Imágenes Locales)

Si prefieres usar imágenes locales en lugar de Unsplash:

### Opción A: Usar tu propio logo

**Crear**: `public/logo.png` (tu logo de UPB)

Luego actualiza en `components/Navbar.tsx` y `components/Footer.tsx`:

```typescript
// Reemplazar esto:
<div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
  <span className="text-white font-bold text-xl">U</span>
</div>

// Con esto:
<Image src="/logo.png" alt="UPB Logo" width={32} height={32} />
```

### Opción B: Descargar imágenes de cursos localmente

1. Crea carpeta: `public/courses/`
2. Descarga imágenes y guárdalas como:
   - `public/courses/web-dev.jpg`
   - `public/courses/data-science.jpg`
   - `public/courses/design.jpg`
   - etc.

3. Actualiza `lib/mockData.ts`:
```typescript
thumbnail: '/courses/web-dev.jpg',  // En lugar de URL de Unsplash
```

4. Actualiza `next.config.ts` (ya no necesitarías remotePatterns si usas solo locales)

---

## 🔒 4. Archivo .gitignore (Seguridad)

**Verificar que `.gitignore` contenga**:

```gitignore
# Dependencias
/node_modules
/.pnp
.pnp.js

# Testing
/coverage

# Next.js
/.next/
/out/

# Production
/build

# Misc
.DS_Store
*.pem

# Debug
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Variables de entorno locales
.env*.local
.env

# Vercel
.vercel

# Typescript
*.tsbuildinfo
next-env.d.ts
```

⚠️ **MUY IMPORTANTE**: NUNCA subas `.env.local` a Git (contiene credenciales)

---

## 🌐 5. Variables de Entorno para Producción

### Para desarrollo local (.env.local):
```env
# URL del backend (cuando lo implementes)
NEXT_PUBLIC_API_URL=http://localhost:4000/api

# URL del frontend
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Para producción (.env.production):
```env
# URL del backend en AWS
NEXT_PUBLIC_API_URL=https://api.tupdominio.com

# URL del frontend en AWS
NEXT_PUBLIC_APP_URL=https://tupdominio.com

# AWS S3 (para videos)
NEXT_PUBLIC_S3_BUCKET_URL=https://tu-bucket.s3.amazonaws.com
```

---

## 📦 6. Dependencias Necesarias

### Ya instaladas ✅
```json
{
  "react": "19.2.0",
  "react-dom": "19.2.0",
  "next": "16.0.1",
  "typescript": "^5",
  "tailwindcss": "^4"
}
```

### Para instalar en Fase 2 (Firebase):
```bash
npm install firebase
```

### Para instalar en Fase 3 (Video player):
```bash
npm install react-player
# o
npm install video.js @types/video.js
```

### Para instalar en Fase 4 (Backend calls):
```bash
npm install axios
# o usar fetch (ya incluido en Next.js)
```

---

## 🚀 7. Comandos para Ejecutar

### Desarrollo:
```bash
npm run dev
```
Abre: http://localhost:3000

### Producción (local):
```bash
npm run build
npm run start
```

### Linting:
```bash
npm run lint
```

---

## ✅ 8. Checklist de Configuración

Marca lo que ya tienes configurado:

### Básico (Ya está listo) ✅
- [x] Node.js instalado (v18+)
- [x] npm instalado
- [x] Dependencias instaladas (`npm install`)
- [x] next.config.ts configurado para imágenes
- [x] Tailwind CSS configurado

### Para ejecutar SIN errores (Ya está listo) ✅
- [x] Puerto 3000 libre (o usar otro puerto)
- [x] Configuración de imágenes de Unsplash
- [x] Archivos de tipos TypeScript
- [x] Mock data con URLs válidas

### Para Fase 2 (Próximamente) ⏳
- [ ] Proyecto Firebase creado
- [ ] Credenciales Firebase en .env.local
- [ ] Firebase SDK instalado
- [ ] Archivo lib/firebase.ts creado

### Para Fase 3 (Backend) ⏳
- [ ] Backend API corriendo
- [ ] Variables de entorno de API configuradas
- [ ] CORS configurado en backend

### Para Fase 4 (Videos) ⏳
- [ ] AWS S3 bucket creado
- [ ] Credenciales AWS configuradas
- [ ] Video player instalado
- [ ] URLs de S3 en variables de entorno

---

## 🐛 Solución de Problemas Comunes

### Error: "Port 3000 is already in use"
**Solución**:
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID [numero_del_proceso] /F

# Mac/Linux
lsof -ti:3000 | xargs kill -9
```

### Error: "Image optimization using Next.js' default loader"
**Causa**: next.config.ts no está configurado para imágenes remotas
**Solución**: Ya está solucionado en el archivo actual

### Error: "Module not found: Can't resolve '@/types'"
**Causa**: Falta configuración de paths en tsconfig.json
**Solución**: Ya está configurado correctamente

### Error: Tailwind CSS no funciona
**Solución**: 
```bash
# Reiniciar servidor
npm run dev
# Borrar cache
rm -rf .next
npm run dev
```

### Advertencia: "Unhandled Runtime Error"
**Causa común**: Problema con datos mock o rutas
**Solución**: Revisar console del navegador (F12) para más detalles

---

## 📝 Resumen Rápido

### ¿Qué necesitas AHORA para que funcione? ✅

**NADA** - El proyecto ya está completamente funcional con:
- ✅ Configuración de Next.js lista
- ✅ Imágenes de Unsplash funcionando
- ✅ Mock data implementado
- ✅ Todos los componentes creados

### ¿Qué necesitarás DESPUÉS (Fase 2)?

Solo cuando quieras agregar funcionalidad real:
1. 🔥 **Firebase**: Crear proyecto y agregar credenciales
2. 🔌 **Backend**: Configurar API y variables de entorno
3. 📹 **Videos**: Configurar AWS S3
4. 🚀 **Deployment**: Configurar AWS EC2

---

## 🎯 Para Ejecutar AHORA (Todo está listo)

```bash
# 1. Instalar dependencias (si aún no lo hiciste)
npm install

# 2. Ejecutar proyecto
npm run dev

# 3. Abrir navegador
# http://localhost:3000
```

**¡Eso es todo!** No necesitas configurar nada más para que funcione actualmente.

---

## 📞 Ayuda Adicional

Si encuentras algún error específico:
1. Revisa la consola del navegador (F12)
2. Revisa la terminal donde corre `npm run dev`
3. Consulta este documento para la solución
4. Pregunta con el mensaje de error específico

---

**✅ Estado Actual: LISTO PARA EJECUTAR**

Todo lo necesario para la Fase 1 (Frontend) ya está configurado y funcionando.
