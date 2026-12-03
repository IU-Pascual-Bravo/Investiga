# Tutor ABP Express

**Tutor ABP Express** es un tutor socrático para el **Aprendizaje Basado en Problemas (ABP)**, pensado para una sesión de clase de 45 a 60 minutos. A partir de un tema o concepto, la aplicación genera un escenario problema y guía al estudiante por cinco fases, sin entregarle la respuesta directamente.

Es una aplicación web estática: no requiere instalación, compilación ni servidor propio. Funciona abriendo `index.html` en el navegador, y usa la API del proveedor de IA que tú elijas (modelo BYOK, *Bring Your Own Key*).

---

## Características

- **Escenario problema automático**, adaptado al tema y al nivel educativo (Secundaria o Universitario).
- **Flujo pedagógico de 5 fases** con barra de progreso. Las fases futuras permanecen bloqueadas hasta completar la actual.
- **Vista dividida**: el escenario permanece fijo a la izquierda; las instrucciones, el diálogo con el tutor y el área de respuesta están a la derecha.
- **Renderizado enriquecido**: Markdown (`marked`), sanitización (`DOMPurify`) y fórmulas matemáticas (`KaTeX`).
- **Configuración BYOK** en un modal: proveedor, modelo y API Key, guardados en el `localStorage` del navegador.
- **Descarga de la sesión** en un archivo HTML autocontenido, listo para compartir con estudiantes.
- **Reporte en Markdown** (`.md`) al finalizar la sesión, como evidencia de aprendizaje.
- **Persistencia local**: si recargas la página, la sesión continúa donde quedó.

## Flujo pedagógico

| Fase | Nombre | Qué hace el estudiante | Qué hace el tutor |
|---|---|---|---|
| 1 | Planteamiento del escenario | Lee el caso del panel izquierdo | Genera un caso realista, intrigante y mal estructurado |
| 2 | Lluvia de ideas e identificación de datos | Lista lo que sabe, lo que desconoce y una hipótesis inicial | Valida aciertos, señala datos críticos omitidos y pide una hipótesis |
| 3 | Definición de objetivos de aprendizaje | Escribe qué conceptos debe investigar | Guía con preguntas detonadoras, sin resolver el problema |
| 4 | Investigación guiada y análisis | Contrasta hipótesis y propone un camino de solución | Actúa como revisor crítico con contra-preguntas |
| 5 | Síntesis y resolución argumentada | Redacta su propuesta final | Evalúa la coherencia con el escenario y entrega fortalezas y áreas de mejora |

El tutor indica al final de cada respuesta si el objetivo de la fase se cumplió. Si el modelo no lo indica después de varias respuestas del estudiante, la fase se desbloquea igualmente para evitar que la sesión quede trabada.

## Proveedores y modelos

La aplicación incluye estos proveedores (la lista de modelos se actualiza al cambiar de proveedor):

- **Red Descartes**: no requiere API Key.
- **Google AI Studio**, **Mistral AI**, **Cohere**, **Groq**, **Pollinations AI**, **OpenRouter** y **DeepSeek**: requieren una API Key propia.

Para configurarlo, abre **⚙️ Configuración IA**, elige el proveedor y el modelo, pega tu clave y pulsa **Guardar**. Puedes usar **Validar** para comprobar la clave antes de guardarla.

> **Privacidad:** la API Key se guarda solo en el `localStorage` de tu navegador y se envía únicamente al proveedor seleccionado. Ni la sesión descargada ni el reporte `.md` incluyen la clave.

## Descargas

- **💾 Descargar sesión** (barra de herramientas, disponible en cualquier momento de la sesión): genera una **copia funcional** de la aplicación en un único archivo HTML. La copia incluye la misma interfaz, las mismas reglas pedagógicas y el mismo tutor, con el escenario que generaste y el proveedor y modelo seleccionados. El estudiante empieza desde la Fase 1 y avanza por las cinco fases por su cuenta. El progreso se guarda en el navegador del estudiante. La copia no incluye tu API Key: el estudiante debe configurar la suya en **⚙️ Configuración IA** (no es necesario para Red Descartes).
- **📥 Descargar reporte (.md)**: disponible al completar la Fase 5. Incluye el escenario, el proceso por fase, la solución final propuesta por el estudiante y la retroalimentación del tutor.

## Estructura del proyecto

```
237_ABP/
├── index.html      Estructura semántica y carga de librerías CDN
├── styles.css      Estilos, variables CSS y diseño responsivo
├── app.js          Máquina de estados, conexión con la API y motor pedagógico
├── logoPB.png      Logo de la Institución Universitaria Pascual Bravo
├── logo_escuela.png Logo de la Escuela de Pensamiento Educativo y Pedagógico
├── servidor.ps1           Servidor local para Windows (sin instalaciones)
├── Iniciar_Tutor_ABP.bat  Inicia el servidor y abre la app
├── README.md
└── README.html
```

## Cómo usarla

1. Descarga o clona la carpeta del proyecto.
2. En Windows, haz doble clic en `Iniciar_Tutor_ABP.bat`. Se abre la app en `http://localhost:8080`. También puedes abrir `index.html` en un navegador moderno (Chrome, Edge o Firefox), pero en ese caso la descarga de la copia funcional no estará disponible.
3. Necesitas conexión a internet para cargar las librerías (marked, DOMPurify, KaTeX y las fuentes) y para llamar a la API del proveedor.
4. Configura tu proveedor y tu API Key en **⚙️ Configuración IA** (no es necesario para Red Descartes).
5. Escribe un tema, elige el nivel y pulsa **Generar Escenario Problema**.

> **Nota sobre la copia funcional:** para generarla, la aplicación necesita leer sus propios archivos (`index.html`, `styles.css`, `app.js` y los logos). Por eso debe abrirse desde un servidor local (`http://localhost`). Con doble clic en `index.html` el navegador lo impide y la descarga muestra un aviso. En Windows, usa **`Iniciar_Tutor_ABP.bat`**: inicia el servidor local incluido (`servidor.ps1`) y abre la app en el navegador. Deja esa ventana abierta mientras uses la app.

## Tecnologías

- HTML5 semántico, CSS3 (variables, Grid, Flexbox) y JavaScript ES6+ (Vanilla, sin frameworks ni compilación).
- [marked](https://github.com/markedjs/marked) para Markdown.
- [DOMPurify](https://github.com/cure53/DOMPurify) para sanitizar el HTML generado.
- [KaTeX](https://katex.org/) para fórmulas matemáticas.
- Fuente Inter desde Google Fonts.

## Limitaciones conocidas

- No hay backend: la clave y el historial viven en el navegador del usuario.
- La calidad del escenario y de las respuestas depende del modelo elegido. Conviene revisar el resultado antes de usarlo en clase.
- La disponibilidad de Red Descartes y de los modelos gratuitos puede variar.
- Las fórmulas en los textos deben escribirse entre `$...$` o `$$...$$`. Un símbolo `$` usado como moneda puede interpretarse como inicio de fórmula si hay otro `$` en la misma línea.

## Créditos

Herramienta diseñada por **Juan Guillermo Rivera Berrío** con tecnología **Claude Haiku 5.5**, para la **IU Pascual Bravo**.
