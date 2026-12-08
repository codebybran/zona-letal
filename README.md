# ZONA LETAL · Overlays para OBS

*Cada bala cuenta.*

Paquete de overlays para OBS (fuente «Navegador») en estilo militar/táctico, negro carbón y rojo.

**Vista previa y guía de instalación:** https://codebybran.github.io/zona-letal/

## Pantallas

| Pantalla | Tamaño | Enlace |
|---|---|---|
| Empezando pronto | 1920 × 1080 | https://codebybran.github.io/zona-letal/empezando.html |
| Vuelvo enseguida | 1920 × 1080 | https://codebybran.github.io/zona-letal/vuelvo.html |
| Gracias por ver | 1920 × 1080 | https://codebybran.github.io/zona-letal/final.html |
| Marco de cámara | 520 × 293 | https://codebybran.github.io/zona-letal/camara.html |
| Barra inferior | 1920 × 72 | https://codebybran.github.io/zona-letal/barra.html |
| Contador | 460 × 150 | https://codebybran.github.io/zona-letal/contador.html |

**Panel de control** (para un Dock de navegador en OBS, ~400 px de ancho): https://codebybran.github.io/zona-letal/control.html. Un botón por juego (la barra cambia al instante) y la sección «Próximos streams» (3 filas con fecha y hora reales: empezando.html cuenta hasta el más cercano y final.html los lista ordenados, sin los pasados; «Restablecer» vuelve a config.js). Todo con localStorage + BroadcastChannel + evento `storage`.

**Cambiar el juego con el teclado:** en OBS, clic derecho en la fuente → «Interactuar» y pulsa `1`–`9` para elegir el juego de la lista de `config.js` (`0` = «Shooters en vivo»). Se guarda aunque se cierre OBS. También se puede fijar con el enlace (`barra.html?juego=3`), que tiene prioridad sobre lo elegido con el teclado.

## Editar textos

Todos los textos están en [`config.js`](config.js). Edítalo en GitHub con el lápiz ✏, guarda con «Commit changes», espera 1 o 2 minutos y en OBS pulsa «Actualizar la caché de la página actual».

## Gráficos del canal de YouTube

En la carpeta `canal/` están las imágenes listas para subir:

| Archivo | Tamaño | Para qué |
|---|---|---|
| `canal/foto-perfil.png` | 800 × 800 | Foto de perfil (se ve bien recortada en círculo) |
| `canal/portada.png` | 2560 × 1440 | Banner del canal; nombre, lema y redes dentro de la zona segura de 1546 × 423 |
| `canal/miniatura-base.png` | 1280 × 720 | Plantilla de miniatura para los directos |

Los diseños están en `canal/fuentes/` (HTML) y toman nombre, lema y redes de `config.js`. Para volver a generar los PNG:

```
npm install --no-save playwright
npx playwright install chromium
node canal/generar.js
```

La miniatura se puede personalizar desde el enlace, por ejemplo
`canal/fuentes/miniatura.html?l1=¡VAMOS POR LA&l2=VICTORIA!&juego=Free Fire&captura=mi-captura.jpg`.
