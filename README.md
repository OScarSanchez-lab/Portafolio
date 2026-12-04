# Portafolio de Oscar Sánchez Villarruel
<img width="1293" height="670" alt="image" src="https://github.com/user-attachments/assets/2a272e7b-f8b1-4b07-a287-5ddb71be4119" />

https://portafolio-kohl-nu-65.vercel.app

Portafolio web personal de **Oscar Sánchez Villarruel**, estudiante de *Desarrollo de Aplicaciones Multiplataforma (DAM)* en La Salle Gràcia (Barcelona). Está pensado para que un reclutador entienda en pocos segundos **quién soy, qué sé hacer, qué he construido y cómo contactarme**.

Es un sitio estático: HTML, CSS y JavaScript, sin dependencias ni proceso de compilación.

## Qué encontrará un reclutador

El orden de la página sigue lo que una empresa busca primero:

| Apartado | Dónde está | Qué contiene |
|---|---|---|
| Perfil profesional | Cabecera (hero) y ficha rápida | Nombre, especialidad (desarrollador junior, DAM) y tecnologías |
| Contacto | Botón fijo «Contactar», hero y sección final | Email, LinkedIn, GitHub, Stack Overflow e Instagram |
| Formación | `#formacion` | Grado Superior en DAM y áreas que estudio |
| Hard skills | `#tecnologias` | Tecnologías concretas y en qué proyecto se usaron |
| Proyecto destacado | `#proyecto` | Travel Dashboard: para qué sirve |
| Aportación personal | `#proyecto` | Qué hice yo y qué conocimientos apliqué |
| Evidencia del trabajo | `#proyecto` y `#proyectos` | Demo en línea, repositorios y listado de GitHub en vivo |
| Soft skills | `#soft-skills` | Seis competencias y un ejemplo real de trabajo en equipo |
| Objetivo profesional | `#objetivo` | Qué busco, áreas de interés y ubicación |

## Características

- **Pantalla de carga** con el logotipo rebotando (efecto *squash & stretch*) sobre una malla animada.
- **Fondo low poly dinámico**: una malla de triángulos y polígonos en `<canvas>` cuyos vértices flotan, brillan y reaccionan al cursor. Se adapta al modo claro y oscuro.
- **Modo claro y oscuro** con preferencia guardada.
- **Repositorios en vivo** desde la API pública de GitHub.
- **Responsive** de móvil a escritorio y navegación accesible por teclado.
- **Respeta `prefers-reduced-motion`**: sin rebote ni malla animada si el sistema lo pide.

## Estructura

```
Portafolio/
├── index.html          # Contenido y estructura
├── css/styles.css      # Estilos, temas, pantalla de carga
├── js/
│   ├── main.js         # Menú, filtros, tema, GitHub, pantalla de carga
│   └── mesh.js         # Malla low poly animada (canvas)
└── images/
    ├── logo-256.png         # Logotipo ligero (cabecera y carga)
    ├── logo de github.png   # Logotipo original
    ├── fondo1.png           # Imagen original del hero
    ├── fondo1-hero.jpg      # Versión optimizada del hero
    ├── codigo.png           # Imagen de código original
    ├── codigo-band.jpg      # Versión optimizada de la franja de código
    ├── mesh-dark.svg / mesh-light.svg   # Malla estática de respaldo
    └── ilus-*.svg           # Ilustraciones de programación
```

## Cómo verlo en local

Basta con abrir `index.html` en el navegador. Para un servidor local:

```bash
python -m http.server 8000
# abre http://localhost:8000
```

## Cómo personalizarlo

- **Textos** (formación, soft skills, objetivo): `index.html`. Los ejemplos de soft skills y la aportación personal están pensados para sustituirse por casos reales.
- **Usuario de GitHub**: constante `GITHUB_USERNAME` al inicio de `js/main.js`.
- **Duración mínima de la carga**: `minTime` en `js/main.js`.
- **Colores de la malla**: objeto `PAL` en `js/mesh.js`. Los colores de la web son variables CSS al inicio de `css/styles.css`.

## Publicación

Es compatible con **GitHub Pages**, **Vercel** o **Netlify**: se sirve la raíz del repositorio, sin paso de compilación.

## Tecnologías

HTML5 semántico, CSS3 (grid, flexbox, variables), JavaScript moderno, Canvas 2D y la API pública de GitHub. Tipografías: Space Grotesk y DM Mono (Google Fonts).

## Créditos

Logotipo, fotografías de fondo y de código: material propio. Las ilustraciones `ilus-*.svg` están creadas expresamente para este portafolio.

## Contacto

- Email: oscar.sanchez@gracia.lasalle.cat
- [LinkedIn](https://www.linkedin.com/in/oscar-s%C3%A1nchez-villarruel/)
- [GitHub](https://github.com/OScarSanchez-lab)
