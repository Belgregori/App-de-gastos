# Libro

Gestión de gastos personales con una interfaz editorial, pensada para Android y usable también en web.

## Fase 1

- Expo + TypeScript + Expo Router
- Tema dinámico persistido
- Perfil con nombre
- Resumen con movimientos mock en ARS

## Requisitos

- Node.js 20+
- npm

## Arranque

```bash
npm install
npx expo start
```

- Android: `npm run android`
- Web: `npm run web`
- Typecheck: `npm run typecheck`

Copiá `.env.example` a `.env` cuando conectes backend o IA. No subas secretos al repositorio.

## Estructura

- `src/app` rutas y layouts
- `src/components` UI reutilizable
- `src/store` estado de usuario y tema
- `src/theme` tokens dinámicos
- `src/types` contratos de dominio
- `src/services` almacenamiento, biometría y futuros clientes HTTP/IA
