# Mitades

**Actividad urbana y seguridad en dos barrios puerto**

![Previsualización de Mitades](docs/preview.gif)

**Ver en línea:** [gloria-garcia.github.io/mitades](https://gloria-garcia.github.io/mitades/)

Mitades es una visualización de datos interactiva que responde a la pregunta:

> ¿Qué coincidencias y contradicciones existen entre las percepciones de actividad urbana y seguridad en las calles portuarias?

Cada calle se dibuja como una esfera partida en dos: la mitad izquierda es la **actividad urbana** y la derecha la **seguridad**. El tamaño de cada mitad depende de cuántas fichas la registran, y su color, de la proporción entre percepciones positivas y negativas. Al juntar las mitades se ve si ambas percepciones coinciden o se contradicen.

## Datos

| Ciudad | Sector | Jornadas | Fichas | Calles |
|---|---|---|---|---|
| Valparaíso | Barrio Puerto | 6 | 348 | Serrano, Errázuriz, Blanco, Cochrane |
| Buenos Aires | Sector portuario | 3 | 75 | Paseo Colón, Azopardo, Alicia Moreau de Justo, Ingeniero Huergo |

Los datos se levantaron en terreno con fichas de observación peatonal y están en `assets/data/` (`fichas.csv` y `fichas.json`).

## Recorrido

1. **Portada:** la pregunta y las cifras del levantamiento.
2. **Vista general:** una cápsula con las cuatro calles de cada ciudad como mitades anidadas. Se abre con una línea de tiempo y, al hacer clic en una calle, sus mitades se juntan y aparece su ficha.
3. **De la mitad a la ficha:** cada mitad se desarma en las fichas que la componen, separadas en positivas y negativas.
4. **Comparación entre puertos:** las fichas de ambas ciudades viajan al centro y forman un mosaico por capas.
5. **La respuesta:** un plano de cuatro cuadrantes (A, B, C, D) que ubica cada calle según el balance de sus dos variables.
6. **Acerca:** el proceso, la codificación, las plantillas de levantamiento, los datos en bloques y las fuentes.

## Cómo verla

Es un sitio estático, sin dependencias ni instalación. Puedes abrir `index.html` directamente en el navegador o levantar un servidor local:

```bash
python3 -m http.server 8000
```

y abrir `http://localhost:8000`.

## Estructura

```
index.html            visualización principal
about.html            proceso, datos y fuentes
style.css             estilos (capas base, componentes, secciones, utilidades)
javascript/script.js  visualizaciones en SVG y JavaScript sin librerías
assets/data/          fichas del levantamiento (CSV y JSON)
assets/img/           tableros de proceso, plantillas y favicon
assets/docs/          plantillas de levantamiento en PDF
```

## Tecnología

HTML, CSS y JavaScript nativo. Los gráficos son SVG generados en el navegador, con animaciones controladas por línea de tiempo, control de velocidad y respeto por `prefers-reduced-motion`. El sitio es responsivo y accesible (textos alternativos, navegación por teclado y diálogos nativos).

## Créditos

- **Autora:** Gloria García, Taller de Diseño de Servicios 2026, Escuela de Arquitectura y Diseño PUCV.
- **Diseño:** la forma de las mitades, la paleta y la diagramación parten de las plantillas en Illustrator de la autora (`assets/img/plantillas/` y `assets/docs/plantillas-mitades.pdf`).
- **Desarrollo:** el código se construyó con asistencia de Claude (Anthropic), a partir de las plantillas y de las indicaciones de diseño de la autora en cada iteración.
- **Datos:** levantamiento en terreno del Grupo 1 del taller en Valparaíso y Buenos Aires.

Wiki del taller: [Taller de Diseño de Servicios 2026](https://wiki.ead.pucv.cl/Taller_de_Dise%C3%B1o_de_Servicios_2026#Visualizaci%C3%B3n_de_Datos_Interactiva)
Wiki personal: [Visualización de Datos Interactiva TDS 2026 – Gloria García](https://wiki.ead.pucv.cl/Visualizaci%C3%B3n_de_Datos_Interactiva_TDS_2026_-_Gloria_Garc%C3%ADa)
