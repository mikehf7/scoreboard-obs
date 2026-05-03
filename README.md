# Scoreboard para OBS

Marcador estilo broadcast para reaccionar partidos en stream. Overlay transparente que se monta como Browser Source en OBS, controlado desde un panel separado.

## Estructura

- `overlay.html` — lo que va en OBS Browser Source (transparente)
- `control.html` — panel con botones, edición de equipos, reloj
- `index.html` — landing con accesos rápidos

## Probar local

Abrir con cualquier servidor estático. Por ejemplo:

```bash
cd /Users/mike/Sites/obs/scoreboard
python3 -m http.server 8000
```

Luego en el navegador:
- Control: http://localhost:8000/control.html
- Overlay: http://localhost:8000/overlay.html

## OBS

1. Agrega `Browser Source`
2. URL: la del overlay (local o desplegada)
3. Width: `1920` · Height: `1080`
4. Marca `Refresh browser when scene becomes active`
5. Marca `Shutdown source when not visible`

Fondo es transparente; el scoreboard aparece arriba al centro.

## Atajos del panel de control

- `Q` / `A` — sumar/restar gol local
- `P` / `L` — sumar/restar gol visita
- `Espacio` — iniciar/pausar reloj
- `R` — reset reloj

## Sincronización

Hoy: control y overlay se sincronizan vía `BroadcastChannel` + `localStorage`. Funciona en la **misma máquina, mismo navegador**. Abre control en una pestaña y overlay como Browser Source en OBS.

Pendiente: soporte Firebase para controlar el marcador desde otra máquina (ej. Mac controla, OBS muestra en PC).

## Deploy

### Netlify Drop (más rápido)
1. Ve a https://app.netlify.com/drop
2. Arrastra la carpeta `scoreboard/`
3. Te da una URL pública. Esa URL/overlay.html va en OBS.

### GitHub Pages
1. Crea repo, push de la carpeta
2. Settings → Pages → Deploy from branch → `main` / root
3. URL queda como `https://usuario.github.io/repo/overlay.html`

### Vercel
```bash
npx vercel
```

## Próximas mejoras

- [ ] Sincronización vía Firebase (control remoto desde Mac)
- [ ] Logos de equipos (subir imagen)
- [ ] Plantillas predefinidas (Liga MX, Premier, etc.)
- [ ] Sonido de gol opcional
- [ ] Modos: top-bar, bottom-bar, esquina
- [ ] Tarjetas (amarilla/roja), cambios, posesión
