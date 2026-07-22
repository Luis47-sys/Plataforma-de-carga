# CargaYa 🚛

**Plataforma que conecta empresas con mercancía y transportistas con viajes de retorno disponibles.**

> Reducimos los viajes vacíos de retorno, generando valor para transportistas y empresas al mismo tiempo.

---

## 🏗️ Arquitectura

```
CargaYa/
├── frontend/     # React + TypeScript + Vite + TailwindCSS
├── backend/      # Node.js + Express + TypeScript
├── database/     # Migraciones y seeds PostgreSQL
└── .github/      # CI/CD Workflows
```

## 🚀 Requisitos previos

| Herramienta | Versión mínima |
|-------------|---------------|
| Node.js     | 18.x          |
| npm         | 9.x           |
| Docker      | 24.x          |
| PostgreSQL  | 15.x          |

## ⚙️ Instalación local

### 1. Clonar el repositorio
```bash
git clone https://github.com/tu-org/cargaya.git
cd cargaya
```

### 2. Levantar la base de datos (Docker)
```bash
docker-compose up -d
```
> PostgreSQL disponible en `localhost:5432`  
> pgAdmin disponible en `http://localhost:5050`

### 3. Configurar variables de entorno

```bash
# Backend
cp backend/.env.example backend/.env

# Frontend
cp frontend/.env.example frontend/.env
```

### 4. Instalar dependencias y ejecutar

```bash
# Backend
cd backend
npm install
npm run dev

# Frontend (nueva terminal)
cd frontend
npm install
npm run dev
```

## 🌐 URLs de desarrollo

| Servicio    | URL                        |
|-------------|----------------------------|
| Frontend    | http://localhost:5173       |
| Backend API | http://localhost:3001       |
| Health Check| http://localhost:3001/api/v1/health |
| pgAdmin     | http://localhost:5050       |

## 📋 Scripts disponibles

### Frontend
```bash
npm run dev      # Servidor de desarrollo
npm run build    # Build de producción
npm run preview  # Preview del build
npm run lint     # Linter
```

### Backend
```bash
npm run dev      # Servidor con hot-reload
npm run build    # Compilar TypeScript
npm run start    # Producción
npm run lint     # Linter
```

## 🗂️ Sprints

| Sprint | Objetivo                        | Estado      |
|--------|---------------------------------|-------------|
| 1      | Arquitectura inicial            | ✅ Completo |
| 2      | Autenticación y usuarios        | 🔜 Pendiente|
| 3-12   | Por definir                     | 🔜 Pendiente|

## 📄 Licencia

Propietario — © 2025 CargaYa. Todos los derechos reservados.
# Plataforma-de-carga
