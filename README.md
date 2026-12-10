# Calculadora de Hallacas 🎄

**Dime cuántos son y te digo cuántas hallacas hacer y qué comprar.**

Una página web hecha solo con HTML, CSS y JavaScript. No necesita instalar nada: se abre en el navegador, desde el teléfono o la computadora.

👉 **Pruébala aquí:** https://luzydev.github.io/calculadora-hallacas/

☕ **¿Te sirvió? Invítame un café:** https://ko-fi.com/luzydev

## Qué hace

- Calcula cuántas hallacas hacer según los adultos, los niños, cuántas come cada adulto y cuántas quieres de extra para regalar o congelar.
- Arma **una sola lista de compras** ordenada por pasillo. Si compras harina, hojas, guiso y todo lo demás, te dice cuánto de cada cosa.
- Redondea para que sea fácil comprar: paquetes de harina, botellas de vino, hojas de plátano con 10% extra por las que se rompen.
- Te deja marcar lo que ya compraste, y **las marcas se guardan** aunque cierres la página.
- Comparte la lista por WhatsApp, la copia con un toque o **la imprime** para llevarla al mercado.
- Guarda en el link lo que escribiste: si compartes la página, la otra persona ve tus mismos números.
- Te deja ajustar la receta de tu familia y **agregar ingredientes nuevos** con su cantidad, unidad y pasillo. Lo que cambies se guarda en tu navegador.
- Una hallaca con gorro de Navidad te recibe en el encabezado. 🎄
- Se puede **instalar como app** en el teléfono (Android y iPhone) y usarla sin internet, porque guarda los archivos en el teléfono.

## ¿Y los niños?

Un niño cuenta como **medio adulto**. Con 8 adultos y 4 niños, la comida se calcula para 8 + 4 × ½ = **10 porciones**.

Se puede cambiar en la página: "Un niño come…" la mitad, tres cuartos o igual que un adulto.

## Cómo funciona

La receta base rinde 50 hallacas, y la calculadora hace una regla de tres:

```js
const veces = hallacasQueQuieres / 50;
const cantidadQueNecesitas = cantidadDeLaReceta * veces;
```

Toda la lógica está en `app.js`, separada en dos partes:

- **Lógica pura** (`contarGente`, `calcularHallacas`, `formatear`): no toca la página, así que se puede probar sola con Node.js.
- **Página** (`iniciarPagina`): lee el formulario, pinta la lista y maneja los botones.

## Archivos

| Archivo | Qué tiene |
| --- | --- |
| `index.html` | La estructura de la página |
| `styles.css` | Los colores y el diseño navideño |
| `app.js` | Los ingredientes, la receta y los cálculos |
| `hallaca-navidad.png` | La hallaca con gorro de Navidad, del encabezado y de la vista previa al compartir |

## Cómo abrirla en tu computadora

No hace falta instalar nada. Descarga la carpeta y abre `index.html` con doble clic.

## Cómo publicarla gratis con GitHub Pages

1. Crea un repositorio **público** en GitHub llamado `calculadora-hallacas`, sin README (ya tienes uno).

2. En la carpeta del proyecto, abre una terminal y escribe:

   ```bash
   git init
   git add .
   git commit -m "Calculadora de hallacas"
   git branch -M main
   git remote add origin https://github.com/luzydev/calculadora-hallacas.git
   git push -u origin main
   ```

   Si ya lo habías subido antes, solo necesitas:

   ```bash
   git add .
   git commit -m "Mejora la calculadora"
   git push
   ```

3. En GitHub, entra al repositorio y ve a **Settings → Pages**.
4. En **Build and deployment**, elige **Deploy from a branch**, la rama `main` y la carpeta `/ (root)`. Guarda.
5. Espera uno o dos minutos. Tu página queda en `https://luzydev.github.io/calculadora-hallacas/`.

## Personaliza la receta

Cada familia tiene su receta. Hay dos formas de cambiarla:

- **Desde la página:** abre "Ajusta la receta de tu familia" y cambia las cantidades. Se guardan solo en tu navegador.
- **Desde el código:** en `app.js`, los ingredientes están en `INGREDIENTES` y la receta en `RECETA_ORIGINAL`:

  ```js
  // Un ingrediente: nombre, pasillo del supermercado y unidad
  tomate: { nombre: 'Tomate', pasillo: 'verduras', unidad: 'g' },

  // La receta: ingrediente → cantidad, para 50 hallacas
  receta: { harina: 2500, res: 2000, hojas: 50 },
  ```

## Probar la lógica con Node.js

```bash
node -e "const app = require('./app.js'); const r = app.calcularHallacas({ adultos: 8, ninos: 4, comeNino: 0.5, porAdulto: 2, extra: 10 }, app.recetaConCambios({})); console.log('Hallacas:', r.gente.hallacas); console.table(r.lista.map(i => ({ ingrediente: i.nombre, cantidad: i.texto })));"
```

## Ideas para mejorarla

¿Quieres contribuir? Estas son algunas ideas:

- Calcular el costo aproximado de la lista.
- Versiones regionales de la hallaca: andina, oriental o zuliana.
- Modo oscuro.
- Guardar los números del formulario aunque cierres la página.

## De dónde salen las cantidades

Son aproximadas y parten de una receta caraqueña de referencia, para 50 hallacas:

- [Hallacas, receta de AARP en español](https://www.aarp.org/espanol/cocina/recetas/info-04-2011/tamal-latinoamerica-receta-venezuela-hallaca.html)
- [Hallaca de Sumito Estévez, en La Verdad de Monagas](https://laverdaddemonagas.com/2023/01/05/hallaca-de-sumito-estevez)
- [Hallacas navideñas, receta de Morixe](https://morixe.com.ar/en/recetas/hallacas-navideñas)

## Licencia

MIT. Puedes usarla, copiarla y mejorarla.

Hecho con cariño por [@luzydev](https://www.youtube.com/@luzydev) · Donde lo difícil se vuelve lógico.
