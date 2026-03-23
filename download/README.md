# 💰 AppFinanzas - Aplicación de Finanzas Personales

## 📥 Descarga e Instalación

### Requisitos Previos

Antes de instalar la aplicación, necesitas tener instalado:

1. **Node.js** (versión 18 o superior)
   - Descargar desde: https://nodejs.org/
   - Elige la versión LTS (Long Term Support)
   - Esto instalará también `npm` (Node Package Manager)

2. **Git** (opcional, pero recomendado)
   - Descargar desde: https://git-scm.com/downloads

---

## 🚀 Instalación en PC (Windows/Mac/Linux)

### Paso 1: Obtener el proyecto

#### Opción A: Descargar como ZIP
1. Descarga el archivo `appfinanzas.zip`
2. Descomprime el archivo en la carpeta que prefieras (Windows puede descomprimir ZIP nativamente)

#### Opción B: Clonar con Git
```bash
git clone <url-del-repositorio>
cd appfinanzas
```

### Paso 2: Instalar dependencias

Abre una terminal (Símbolo del sistema en Windows, Terminal en Mac/Linux) y navega a la carpeta del proyecto:

```bash
# Navegar a la carpeta (ajusta la ruta según donde lo descomprimiste)
cd appfinanzas

# Instalar dependencias con npm
npm install

# O si tienes bun instalado (más rápido):
bun install
```

### Paso 3: Configurar la base de datos

```bash
# Crear la base de datos SQLite
npx prisma db push

# O con bun:
bun run db:push
```

### Paso 4: Ejecutar la aplicación

```bash
# Iniciar en modo desarrollo
npm run dev

# O con bun:
bun run dev
```

### Paso 5: Acceder a la aplicación

Abre tu navegador y ve a:
```
http://localhost:3000
```

---

## 📱 Acceder desde el Móvil (en la misma red WiFi)

### Paso 1: Obtener tu IP local

**En Windows:**
1. Abre el Símbolo del sistema (cmd)
2. Escribe: `ipconfig`
3. Busca "IPv4 Address" - algo como `192.168.1.XXX`

**En Mac/Linux:**
1. Abre la Terminal
2. Escribe: `ifconfig` o `ip addr`
3. Busca tu IP local (usualmente comienza con 192.168.x.x)

### Paso 2: Modificar la configuración

Edita el archivo `package.json` y cambia la línea del script `dev`:

```json
"dev": "next dev -p 3000 -H 0.0.0.0"
```

O ejecuta directamente:
```bash
# Con npm
npx next dev -p 3000 -H 0.0.0.0

# Con bun
bun next dev -p 3000 -H 0.0.0.0
```

### Paso 3: Acceder desde el móvil

1. Asegúrate de que tu móvil esté conectado a la misma red WiFi que tu PC
2. En el navegador de tu móvil, escribe:
```
http://TU_IP_LOCAL:3000
```

Por ejemplo: `http://192.168.1.100:3000`

---

## 🔧 Comandos Útiles

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Inicia el servidor de desarrollo |
| `npm run build` | Compila la aplicación para producción |
| `npm run start` | Ejecuta la aplicación en modo producción |
| `npm run lint` | Verifica errores en el código |
| `npx prisma studio` | Abre interfaz visual de la base de datos |

---

## 📁 Estructura del Proyecto

```
appfinanzas/
├── src/
│   ├── app/              # Páginas de Next.js
│   ├── components/       # Componentes React
│   │   ├── dashboard/    # Componentes del dashboard
│   │   ├── expenses/     # Gestión de gastos
│   │   ├── incomes/      # Gestión de ingresos
│   │   ├── reports/      # Informes y reportes
│   │   ├── budgets/      # Presupuestos
│   │   └── ui/           # Componentes de interfaz
│   ├── hooks/            # Hooks personalizados
│   └── lib/              # Utilidades y configuración
├── prisma/               # Esquema de base de datos
├── public/               # Archivos estáticos
└── package.json          # Dependencias
```

---

## ✨ Funcionalidades

- 📊 **Dashboard interactivo** con resumen financiero
- 💸 **Gestión de gastos** con categorización
- 💰 **Control de ingresos** 
- 📈 **Informes y reportes** exportables (PDF, Excel, CSV, JSON)
- 🗓️ **Filtros por período** (semana, mes, trimestre, año, personalizado)
- 📅 **Datos históricos** desde 2009
- 🎯 **Presupuestos** con seguimiento
- 🔔 **Recordatorios** de pagos
- 👨‍👩‍👧‍👦 **Gestión familiar**
- 🌙 **Modo oscuro/claro**
- 📱 **Diseño responsivo** (PC, tablet, móvil)

---

## ❓ Solución de Problemas

### Error: "Cannot find module"
```bash
# Reinstala las dependencias
rm -rf node_modules
npm install
```

### Error: "Port 3000 already in use"
```bash
# Usa otro puerto
npm run dev -- -p 3001
```

### La base de datos no funciona
```bash
# Regenera la base de datos
npx prisma generate
npx prisma db push
```

---

## 📞 Soporte

Si tienes problemas, verifica:
1. Que Node.js esté instalado correctamente: `node --version`
2. Que las dependencias estén instaladas: revisa que exista la carpeta `node_modules`
3. Que la base de datos esté creada: revisa que exista `prisma/dev.db`

---

¡Disfruta gestionando tus finanzas personales! 💪
