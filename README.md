# Diautos

App para talleres mecánicos: el mecánico carga el **código OBD-II** y/o los **síntomas**, el sistema devuelve un **ranking de fallas probables** con **pruebas para confirmar**, una IA lo explica en lenguaje simple y todo queda en el **historial del vehículo**. Cuando el mecánico confirma la falla real, el sistema aprende (de forma anónima y global).

- **App**: Expo + React Native (celular y web con el mismo código)
- **Backend**: Vercel Functions, motor de reglas + llamada opcional al LLM
- **Base de datos, login y aislamiento por taller**: Supabase (Postgres + Auth + RLS)

---

## Arquitectura

El proyecto está en capas, y **cada capa solo depende de la de abajo** (las flechas apuntan hacia lo que se importa).

```
 FRONTEND (src/)                                BACKEND (server/)
 ───────────────                                ─────────────────
 presentation  pantallas, componentes, tema     presentation   controlador HTTP (CORS, token, errores)
      ↓                                               ↓
 application   servicios + sesión               application    caso de uso + puertos (interfaces)
      ↓                                               ↓
 data          repositorios Supabase / API      domain         motor de reglas, explicación, tipos
      ↓                                               ↑
 domain        tipos y reglas puras             infrastructure  implementa los puertos (Supabase, Anthropic)

                       shared/  →  contrato común app ↔ API (tipos y constantes)
```

```
app/                       Rutas de Expo Router: cada archivo solo re-exporta una pantalla
src/
  domain/                  entities.ts, rules.ts (validaciones y formatos puros)
  data/                    supabaseClient, repositorios por entidad, diagnoseApi (HTTP)
  application/
    services/              authService, vehicleService, diagnosisService, workshopService, adminService
    session/               SessionProvider (sesión y contexto del usuario)
  presentation/
    screens/               una pantalla por archivo
    navigation/            RootLayout, TabsLayout, AuthGuard
    components/            ui.tsx (botones, tarjetas, campos…)
    theme.ts               paleta (tema negro): todos los colores salen de este archivo
    utils/
server/
  domain/                  engine.ts (motor), explanation.ts, knowledge.ts, entities.ts
  application/             diagnoseUseCase.ts, diagnoseInput.ts (validación), ports.ts, errors.ts
  infrastructure/          config.ts, supabase/* (puertos), llm/anthropicExplainer.ts
  presentation/            diagnoseController.ts, http.ts
  container.ts             raíz de composición: conecta implementaciones con el caso de uso
  dev-server.ts            servidor local (solo desarrollo)
api/diagnose.ts            entrada de Vercel Functions (3 líneas, delega en server/)
api/tsconfig.json          compilación de la función (CommonJS), independiente de la config de Expo
shared/diagnosis.ts        contrato compartido (RankedFault, request/response, regex de códigos)
supabase/                  schema.sql y seed.sql
scripts/                   check-env.mjs (antes del build) y patch-html.mjs (después: fondo negro en index.html)
```

Reglas que mantienen el orden:

- Las **pantallas nunca** hablan con Supabase: llaman a un servicio de `application/`.
- El **caso de uso** del backend no conoce Supabase ni Anthropic: usa interfaces (`ports.ts`). Por eso se testea con datos falsos (`diagnoseUseCase.test.ts`).
- `api/` y `app/` son solo "enchufes" que exige Vercel / Expo Router; no tienen lógica.

---

## 1. Base de datos (Supabase)

1. Creá un proyecto en https://supabase.com.
2. **SQL Editor → New query**: pegá **todo** `supabase/schema.sql` y ejecutá (**Run**).
3. Nueva query: pegá `supabase/seed.sql` y ejecutá (carga la base de conocimiento inicial).
4. **Project Settings → API**: copiá la **Project URL** y la **anon public key**.
5. (Recomendado para probar) **Authentication → Providers → Email**: desactivá *Confirm email*.

## 2. Ejecutar en local

Requiere **Node 22** (mínimo 20.12). Copiá `.env.example` a `.env` y completá las claves públicas de Supabase (si ya tenés `.env`, usalo).

```bash
npm install
npm run api    # Terminal 1: API local en http://localhost:3001
npm run web    # Terminal 2: la app en el navegador
```

- Sin `ANTHROPIC_API_KEY` todo funciona igual: la explicación "En criollo" es automática.
- Para probar en el **celular** con Expo Go: en `.env` poné `EXPO_PUBLIC_API_URL=http://IP-DE-TU-PC:3001` y corré `npx expo start`.
- Si cambiás el `.env`, reiniciá los dos procesos.

Otros comandos: `npm test` (motor + caso de uso) · `npm run typecheck` · `npm run build:web`.

## 3. Desplegar en Vercel

1. Subí la carpeta a GitHub (el `.env` NO se sube: está en `.gitignore`) e importala en https://vercel.com. `vercel.json` ya define build, salida (`dist`), rutas SPA y la función `api/diagnose.ts`.
2. En **Settings → Environment Variables** cargá (Production y Preview):

   | Variable | Valor |
   |---|---|
   | `EXPO_PUBLIC_SUPABASE_URL` | URL del proyecto Supabase |
   | `EXPO_PUBLIC_SUPABASE_ANON_KEY` | anon / publishable key |
   | `SUPABASE_URL` | la misma URL |
   | `SUPABASE_ANON_KEY` | la misma clave |
   | `ANTHROPIC_API_KEY` | *(opcional)* explicaciones con IA |
   | `LLM_MODEL`, `DAILY_LLM_LIMIT` | *(opcionales)* |
   | `ALLOWED_ORIGIN` | *(opcional)* tu dominio, para restringir CORS |

   **No** cargues `EXPO_PUBLIC_API_URL`: en Vercel la API vive en la misma URL (`/api/diagnose`).
3. **Deploy**. Las variables `EXPO_PUBLIC_*` se incorporan al compilar, así que si las cambiás hay que **redesplegar**.
4. En Supabase, **Authentication → URL Configuration**, agregá tu dominio de Vercel como *Site URL*.

> La **service_role / secret key de Supabase no se usa en ningún lado**. La API actúa siempre con el token del usuario, así que las reglas de seguridad (RLS) también valen para el servidor.

## 4. Convertirte en administrador global

1. Registrate en la app con tu email.
2. En el SQL Editor de Supabase:
   ```sql
   insert into public.platform_admins (user_id)
   select id from auth.users where email = 'TU_EMAIL@ejemplo.com';
   ```
3. Cerrá sesión y volvé a entrar: aparece la pestaña **Admin** (solo conteos y estados; no puede leer datos de los talleres).

## 5. Probar el aislamiento entre talleres

1. Creá dos cuentas y un taller para cada una (dos navegadores o ventana de incógnito).
2. Cargá vehículos y diagnósticos en el taller A: el taller B no tiene que ver nada.
3. Para probar el aprendizaje con un solo taller, en `get_learning` (schema.sql) el mínimo es `2`; mientras probás podés poner `min_workshops = 1`.

---

## Cómo decide el sistema

`server/domain/engine.ts` (motor puro, con tests):

- Cada código OBD-II y cada síntoma reparte probabilidad entre las fallas candidatas según sus **pesos** (`kb_dtc_fault`, `kb_symptom_fault`).
- Las evidencias se combinan multiplicando (tipo Naive Bayes, con suavizado) y se normaliza a 100 %.
- **Aprendizaje**: cada falla confirmada suma una confirmación a (código, marca, falla), y solo cuenta si viene de **al menos 2 talleres distintos**.
- **Privacidad**: a la base global viaja solo código + marca + falla + un hash del taller. Nada de patente, cliente, modelo exacto ni notas.
- La **IA solo redacta la explicación**; el ranking lo decide el motor. Si la IA falla o se pasó el tope diario, se muestra una explicación automática.

## Límites conocidos del MVP

- Un usuario pertenece a **un solo taller**.
- El código OBD-II se **escribe a mano** (lectura por Bluetooth ELM327: fase posterior).
- El aprendizaje usa (código + marca); los síntomas todavía no aprenden.
- La base inicial es chica: revisala con un mecánico antes de usarla en serio.
- El resultado es una **sugerencia**: el mecánico debe confirmarla con pruebas.
- Antes de publicar en tiendas, cambiá los identificadores `com.tuempresa.diautos` en `app.json`.
