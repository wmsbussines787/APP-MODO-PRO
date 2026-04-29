# Plan de mejoras - Gym Modo Pro

## Objetivo

Convertir la app actual de visor de rutinas en una web app de entrenamiento completa: usable en el gimnasio, instalable como PWA, con seguimiento de progreso, timer, historial y datos mejor estructurados.

## Estado actual

- App React + Vite + Tailwind creada.
- PWA base con `manifest.webmanifest`, iconos SVG y `sw.js`.
- Rutinas cargadas desde `src/data/workouts.json`.
- `public/plan.html` queda como respaldo/referencia para regenerar datos.
- Script disponible: `npm run extract:workouts`.
- Navegacion por semanas y dias.
- Buscador de ejercicios.
- Progreso local simple por ejercicio usando `localStorage`.
- Timer de descanso por ejercicio con controles flotantes.
- Modo entrenamiento paso a paso.
- Registro local de pesos, reps reales y notas por ejercicio.
- Historial local de sesiones completadas.
- Barras y resumen de progreso por plan, semana y dia.
- Estructura para imagenes por ejercicio con subida manual y edicion.
- PWA avanzada con instalacion, offline fallback e iconos PNG.
- UI responsive para celular.

## Fase 1 - Base de datos de rutinas en JSON

Prioridad: alta

Estado: completada

### Tareas

- [x] Crear `src/data/workouts.json`.
- [x] Convertir la informacion de `plan.html` a estructura JSON:
  - semanas
  - dias
  - calentamientos
  - ejercicios
  - musculos
  - series
  - reps
  - descanso
  - notas
- [x] Reemplazar el parser de HTML por lectura directa de JSON.
- [x] Mantener `public/plan.html` solo como respaldo o referencia.
- [x] Agregar script de regeneracion `npm run extract:workouts`.

### Archivos probables

- `scripts/extractWorkouts.mjs`
- `src/App.jsx`
- `src/data/workouts.json`

### Criterios de aceptacion

- [x] La app funciona sin depender de parsear HTML.
- [x] Todas las semanas y dias siguen apareciendo correctamente.
- [x] El buscador sigue funcionando.
- [x] `npm run build` pasa sin errores.

## Fase 2 - Timer de descanso

Prioridad: alta

Estado: completada

### Tareas

- [x] Agregar boton de timer en cada ejercicio.
- [x] Leer automaticamente el descanso del ejercicio.
- [x] Permitir iniciar, pausar, reiniciar y finalizar.
- [x] Mostrar timer flotante o fijo en la parte inferior en celular.
- [x] Reproducir una alerta visual cuando termine.

### Archivos probables

- `src/App.jsx`
- `src/components/RestTimer.jsx`
- `src/hooks/useRestTimer.js`

### Criterios de aceptacion

- [x] Cada ejercicio puede iniciar su descanso.
- [x] El timer funciona aunque el usuario cambie de ejercicio o haga scroll.
- [x] En celular no tapa informacion importante.
- [x] El timer se puede cerrar o reiniciar.

## Fase 3 - Modo entrenamiento

Prioridad: alta

Estado: completada

### Tareas

- [x] Crear una vista enfocada para entrenar paso a paso.
- [x] Mostrar:
  - ejercicio actual
  - series
  - reps
  - descanso
  - notas principales
  - progreso del dia
- [x] Agregar controles:
  - anterior
  - siguiente
  - marcar completado
  - iniciar descanso
  - salir del modo entrenamiento
- [x] Mantener la navegacion normal como vista secundaria.

### Archivos probables

- `src/App.jsx`
- `src/components/TrainingMode.jsx`
- `src/components/ExerciseCard.jsx`

### Criterios de aceptacion

- [x] El usuario puede completar un dia sin volver a la lista completa.
- [x] El estado de ejercicios completados se sincroniza con la vista principal.
- [x] La experiencia se siente comoda en celular.

## Fase 4 - Registro de pesos y reps reales

Prioridad: alta

Estado: completada

### Tareas

- [x] Agregar campos por ejercicio:
  - peso usado
  - reps reales
  - nota breve
- [x] Si el ejercicio tiene 4 series, separar:
  - calentamiento
  - aproximacion
  - top set
  - back off
- [x] Si tiene 3 series, separar:
  - calentamiento
  - serie efectiva
  - ultima serie
- [x] Guardar todo en `localStorage`.
- [x] Mostrar ultima carga usada al volver al ejercicio.

### Archivos probables

- `src/App.jsx`
- `src/hooks/useWorkoutLogs.js`
- `src/components/ExerciseLog.jsx`
- `src/components/TrainingMode.jsx`

### Criterios de aceptacion

- [x] Los datos persisten al recargar la pagina.
- [x] Cada ejercicio guarda registros independientes por semana y dia.
- [x] El usuario puede editar o borrar valores.

## Fase 5 - Historial por fecha

Prioridad: media

Estado: completada

### Tareas

- [x] Crear un historial de sesiones completadas.
- [x] Guardar:
  - fecha
  - semana
  - dia
  - ejercicios completados
  - pesos/reps registrados
  - duracion aproximada
- [x] Crear vista de historial.
- [x] Permitir revisar sesiones anteriores.

### Archivos probables

- `src/App.jsx`
- `src/components/HistoryView.jsx`
- `src/hooks/useWorkoutHistory.js`
- `src/components/TrainingMode.jsx`

### Criterios de aceptacion

- [x] Al finalizar un entrenamiento se guarda una sesion.
- [x] El usuario puede abrir sesiones pasadas.
- [x] El historial no se pierde al recargar.

## Fase 6 - Progreso visual

Prioridad: media

Estado: completada

### Tareas

- [x] Agregar barras de progreso por:
  - dia
  - semana
  - plan completo
- [x] Mostrar resumen:
  - ejercicios completados
  - dias completados
  - porcentaje semanal
  - racha si aplica
- [x] Resaltar dias terminados en las pestañas.

### Archivos probables

- `src/App.jsx`
- `src/components/ProgressSummary.jsx`

### Criterios de aceptacion

- [x] El progreso se actualiza en tiempo real.
- [x] Las semanas muestran avance claro.
- [x] La UI sigue limpia en movil.

## Fase 7 - Imagenes o GIFs por ejercicio

Prioridad: media

Estado: completada

### Tareas

- [x] Definir estructura de media por ejercicio usando `localStorage`.
- [x] Agregar boton para subir imagen en cada tarjeta.
- [x] Desaparecer boton de subida cuando ya existe imagen.
- [x] Mostrar solo lapiz para editar/cambiar imagen cargada.
- [x] Agregar miniatura en cada tarjeta.
- [x] Agregar media grande en modo entrenamiento.
- [x] Agregar modal de zoom.
- [x] Permitir fallback si no hay imagen.
- [x] Evaluar carpeta `public/exercises/` para assets locales como mejora futura.

### Archivos probables

- `public/exercises/`
- `src/data/workouts.json`
- `src/components/ExerciseMedia.jsx`
- `src/hooks/useExerciseMedia.js`

### Criterios de aceptacion

- [x] Cada ejercicio puede mostrar imagen/GIF.
- [x] Si falta imagen, la app no se rompe.
- [x] Las imagenes cargan bien en celular.

## Fase 8 - PWA avanzada

Prioridad: media

Estado: completada

### Tareas

- [x] Mejorar cache del service worker.
- [x] Agregar pagina offline.
- [x] Agregar boton visible de instalar app cuando el navegador lo permita.
- [x] Crear iconos PNG reales para mejor compatibilidad.
- [x] Revisar `manifest.webmanifest`.
- [x] Agregar script `npm run generate:icons`.

### Archivos probables

- `public/sw.js`
- `public/manifest.webmanifest`
- `src/components/InstallPrompt.jsx`
- `public/icons/`
- `public/offline.html`
- `scripts/generatePngIcons.mjs`

### Criterios de aceptacion

- [x] La app funciona offline despues de abrirla una vez.
- [x] El navegador permite instalarla.
- [x] En movil aparece con nombre e icono correctos.

## Orden recomendado de ejecucion

1. Convertir rutinas a JSON.
2. Crear timer de descanso.
3. Crear modo entrenamiento.
4. Agregar registro de pesos y reps.
5. Agregar historial.
6. Mejorar progreso visual.
7. Agregar imagenes/GIFs por ejercicio.
8. Pulir PWA avanzada.

## Notas tecnicas

- Mantener `localStorage` por ahora para velocidad y simplicidad.
- Si luego se desea sincronizacion entre dispositivos, migrar a Supabase, Firebase o una API propia.
- Mantener componentes pequenos para evitar que `App.jsx` crezca demasiado.
- Antes de cada fase, correr `npm run build`.
- Despues de cambios visuales grandes, probar en ancho movil y desktop.
