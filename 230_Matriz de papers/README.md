# Matriz de Análisis de Fuentes

Aplicación web de un solo archivo (`index.html`) que lee documentos **PDF** y **Word**, los analiza con inteligencia artificial y construye una **matriz de fuentes** (antecedentes de investigación): una fila por documento con categoría, título, autor, año, enlace, palabras clave, resumen y observaciones.

A partir de la matriz se pueden **exportar** los resultados (Excel, HTML, PDF), **redactar los antecedentes** del proyecto con IA (texto, TXT y Word con formato APA 7) y **volver a cargar** una matriz descargada antes.

Diseñada para contextos educativos en español. El diseño de la tabla sigue el de la app `matriz.html`.

---

## Contenido

1. [Características](#características)
2. [Requisitos y archivos](#requisitos-y-archivos)
3. [Guía de uso](#guía-de-uso)
4. [La matriz](#la-matriz)
5. [Exportaciones](#exportaciones)
6. [Generar antecedentes](#generar-antecedentes)
7. [Generar estado del arte](#generar-estado-del-arte)
8. [Generar marco teórico](#generar-marco-teórico)
9. [Resultado de antecedentes, estado del arte y marco teórico](#resultado-de-antecedentes-estado-del-arte-y-marco-teórico)
10. [Cargar matriz](#cargar-matriz)
11. [Detalles técnicos](#detalles-técnicos)
12. [Limitaciones y buenas prácticas](#limitaciones-y-buenas-prácticas)
13. [Solución de problemas](#solución-de-problemas)
14. [Créditos](#créditos)

---

## Características

| Función | Descripción |
|---|---|
| Análisis por lotes | Sube uno o varios `.pdf` / `.docx` (clic o arrastrar y soltar). La IA analiza cada documento por separado y agrega una fila por cada uno. |
| Tema de la matriz | Cuadro de texto con el nombre del tema. Orienta las observaciones de la IA y sirve de **título** en Excel, HTML, PDF y antecedentes. |
| Tabla tipo `matriz.html` | Categoría, título/autor/año, enlace, palabras clave, resumen y observaciones, con buscador, filtros, favoritos y orden por columnas. |
| Datos bibliográficos | La IA extrae de cada documento la revista, el volumen, el número, las páginas y el DOI, sin completarlos con conocimiento externo. Se usan en las referencias APA y se guardan en el Excel y el HTML. |
| Enlace al archivo | Cada fila abre el documento original ubicado en la **misma carpeta** que la app. |
| Proveedores de IA | Selector con 9 proveedores y sus modelos, con controles para obtener, validar y limpiar la API Key. |
| Exportar | Excel (`.xlsx`) y HTML con controles de búsqueda, filtros y favoritos. |
| Generar antecedentes | Redacta los antecedentes a partir de **6 a 8 artículos representativos** de la matriz, con citas y referencias APA; descarga en **TXT** o **Word (APA 7)**. |
| Generar estado del arte | Revisión crítica y comparativa de **todas** las fuentes (evolución, perspectivas teóricas, metodologías, hallazgos, vacíos y oportunidades); descarga en **TXT** o **Word (APA 7)**. |
| Generar marco teórico | Construye el marco teórico con **todas** las fuentes: teorías explicativas, modelos, conceptos, dimensiones y posicionamiento teórico; descarga en **TXT** o **Word (APA 7)**. |
| Cargar matriz | Recupera una matriz descargada antes, en Excel o HTML. |

---

## Requisitos y archivos

### Archivos

Coloca todo en **una misma carpeta**:

```
mi-proyecto/
├── index.html          ← estructura de la aplicación
├── styles.css          ← estilos
├── app.js              ← lógica de la aplicación
├── logoPB0.png         ← logo del encabezado (izquierda)
├── logo_escuela.png    ← logo del encabezado (derecha)
├── articulo-1.pdf      ← tus documentos fuente
├── articulo-2.pdf
└── ...
```

> Los enlaces de la matriz se construyen con el **nombre exacto** del archivo subido. Si el documento no está en la misma carpeta (o cambia de nombre), el enlace no lo encontrará.

### Navegador y conexión

- Un navegador moderno (Chrome, Edge, Firefox, Safari).
- Conexión a internet: la app usa la API de IA y carga sus librerías desde CDN.

### Librerías (CDN)

| Librería | Versión | Uso |
|---|---|---|
| pdf.js | 3.11.174 | Extraer el texto de los PDF |
| mammoth | 1.6.0 | Extraer el texto de los Word (`.docx`) |
| ExcelJS | 4.4.0 | Crear y leer archivos Excel |
| docx | 8.5.0 | Crear el Word de antecedentes |
| Google Fonts | — | Tipografías DM Sans, DM Mono y Fraunces |

### Proveedores de IA y API Key

El selector **Proveedor de IA** elige el servicio y el selector **Modelo de IA** se llena con los modelos de ese proveedor.

| Grupo | Proveedor | Requiere API Key |
|---|---|---|
| Gratuitos | Red Descartes (por defecto) | No |
| Gratuitos | Google AI Studio, Mistral AI, Cohere, Groq | Sí |
| Pago por uso | Pollinations AI, OpenRouter, DeepSeek | Sí |

Los controles de la API Key son:

- **🔑 Obtener API Key**: abre la página del proveedor para crear una clave. Pollinations redirige de vuelta a la app con la clave.
- **✅ Validar**: consulta la lista de modelos del proveedor con la clave introducida y confirma si es válida. No genera texto ni consume el uso del modelo.
- **🧹 Limpiar**: borra la API Key guardada en el navegador para el proveedor seleccionado.

La API Key se guarda en el **almacenamiento local del navegador** (`localStorage`), una clave por proveedor, y se envía solo al proveedor elegido. Red Descartes no necesita clave.

---

## Guía de uso

1. **Abre `index.html`** en el navegador.
2. **Escribe el nombre del tema** de la matriz (por ejemplo, *IA educativa y pensamiento crítico*). Es opcional, pero se usa como título en las descargas.
3. **Elige el proveedor y el modelo de IA**. Si el proveedor requiere clave, introdúcela y pulsa **Validar**.
4. **Sube los documentos**: haz clic en la zona punteada o arrastra los archivos. Verás la lista de archivos listos.
5. Pulsa **Analizar y Generar Tabla**. La barra de estado muestra el avance (`Analizando archivo.pdf (2 de 5)…`). Cada fila aparece en la tabla en cuanto se procesa.
6. **Revisa y organiza** la matriz: busca, filtra, ordena y marca favoritos.
7. **Exporta** la matriz o pulsa **Generar antecedentes**.

Puedes repetir los pasos 4 y 5 las veces que quieras: las nuevas fuentes se **añaden** a la matriz. Si un archivo falla, se informa el error de ese archivo, se conservan los demás y el fallido queda en la lista para reintentar.

---

## La matriz

### Columnas

| Columna | Contenido |
|---|---|
| ★ | Marca de favorito. Debajo hay una ✕ para eliminar la fila. |
| Categoría | Etiqueta temática. La IA reutiliza las categorías ya existentes cuando encajan. |
| Referencia o título y autor | Título del documento, autor(es) y año (`s.f.` si no se identifica). |
| Enlace | `Abrir PDF ↗` abre el archivo de la misma carpeta en una pestaña nueva. Para Word dice `Abrir ↗`. |
| Palabras clave | De 3 a 5 etiquetas. |
| Resumen | De 2 a 3 oraciones: qué investiga o propone, metodología y hallazgos. |
| Observaciones | Aporte de la fuente a la investigación (1 a 2 oraciones), con el símbolo ↳. |

### Controles

- **Buscar**: filtra en categoría, título, autor, resumen, observaciones y palabras clave.
- **Categoría** y **Palabra clave**: listas desplegables construidas con el contenido de la matriz.
- **Favoritos**: muestra solo las filas marcadas con ★.
- **Ordenar**: clic en los encabezados *Categoría*, *Referencia o título y autor* u *Observaciones*; un segundo clic invierte el orden.
- **Vaciar matriz**: elimina todas las fuentes (pide confirmación).

El contador *«N fuentes visibles»* refleja los filtros activos.

---

## Exportaciones

Todas las exportaciones (excepto los antecedentes) respetan los **filtros activos**: se exporta lo que está visible. El **nombre del tema** aparece como título en cada una.

### 📊 Excel (`.xlsx`)

- **Archivo:** `[tema]-[fecha].xlsx`.
- **Primera fila:** el tema en mayúsculas (o «MATRIZ DE ANÁLISIS DE FUENTES · ANTECEDENTES DE INVESTIGACIÓN» si no hay tema).
- **Segunda fila:** el periodo de publicación y el número de fuentes visibles.
- **Columnas:** Categoría · Título del material · Autor(es) · Año · Palabras clave · Resumen · Aporte a la investigación · Archivo local · Revista · Volumen · Número · Páginas · DOI.
- **Archivo local:** hipervínculo relativo al documento de la misma carpeta.
- **Formato:** banda de título oscura, encabezados, filas alternadas, categoría resaltada y aporte con borde de color. Primeras 4 filas inmovilizadas.
- El tema también se guarda en las propiedades del libro, para recuperarlo exacto al volver a cargarlo.

### 🌐 HTML

- **Archivo:** `[tema]-[fecha].html`, autónomo y sin conexión (salvo las tipografías).
- **Título:** el nombre del tema.
- **Controles incluidos:** buscador, filtro por categoría, filtro por palabra clave, favoritos, orden por columnas y contador de fuentes visibles.
- **Favoritos:** las fuentes marcadas en la app salen marcadas; los cambios dentro del HTML no se guardan al cerrarlo.
- **Enlaces:** abren los documentos de la misma carpeta que el HTML.
- **Impresión:** oculta los controles y las filas filtradas.

---

## Generar antecedentes

El botón **📄 Generar antecedentes** selecciona los **6 a 8 artículos más representativos** de la matriz (si hay 5 o menos, usa todos) y redacta un texto breve de antecedentes con el estilo de un trabajo de investigación.

**Favoritos:** antes de seleccionar, la IA incluye **todas las fuentes marcadas con ★**. Las favoritas no se suman a la selección: reemplazan a las fuentes no favoritas menos pertinentes, de modo que el total se mantiene entre 6 y 8. Si hay más de 8 favoritas, se incluyen todas.

El texto generado:

- Un párrafo introductorio que indica cuántos estudios se analizan, su período de publicación y el problema común.
- Un párrafo por estudio: autoría y año, objetivo, enfoque metodológico, contexto, principales resultados y su relevancia para el proyecto.
- Citas dentro del texto en formato **APA 7** y sección final **Referencias** solo con las fuentes citadas.

## Generar estado del arte

El botón **🧭 Generar estado del arte** envía a la IA **todas** las fuentes de la matriz junto con el rol y las indicaciones completas de la revisión (propósito, análisis de fuentes, estructura 3.1 a 3.8, criterios de escritura, citación APA 7 e integridad académica). El texto resultante:

- Evoluciona por el campo, compara perspectivas teóricas y metodologías, y contrasta convergencias, divergencias y contradicciones.
- Distingue entre información explícita de las fuentes, interpretación analítica e inferencias.
- Identifica vacíos de conocimiento y oportunidades de investigación, declarando el alcance del corpus.
- Cierra con **Referencias** en **APA 7.ª edición**.

## Generar marco teórico

El botón **🧱 Generar marco teórico** envía a la IA **todas** las fuentes de la matriz con las instrucciones de construcción de marcos teóricos. El texto resultante:

- Articula teorías explicativas, modelos teóricos, conceptos y categorías, y dimensiones y relaciones conceptuales, diferenciando los fundamentos documentados de las interpretaciones analíticas.
- Atribuye cada teoría o concepto a su autor original y no presenta como consenso lo que es objeto de debate.
- Declara expresamente las insuficiencias documentales cuando el corpus no basta para fundamentar un concepto.
- Termina con un posicionamiento teórico y las **Referencias** en **APA 7.ª edición**.

La app solo recibe el nombre del tema y las fuentes de la matriz, así que la selección de los fundamentos depende de que el tema esté bien escrito y de que las fuentes cubran el problema de investigación.

## Resultado de antecedentes, estado del arte y marco teórico

Los tres documentos aparecen en una ventana con tres opciones:

| Botón | Resultado |
|---|---|
| 📋 Copiar texto | Copia el texto al portapapeles. |
| 💾 Descargar TXT | `antecedentes-[tema].txt`, `estado-del-arte-[tema].txt` o `marco-teorico-[tema].txt`, con el tema como título. |
| 📝 Descargar Word | `antecedentes-[tema].docx`, `estado-del-arte-[tema].docx` o `marco-teorico-[tema].docx`, con formato APA 7. |

### Formato del Word (APA 7)

| Elemento | Formato |
|---|---|
| Fuente | Times New Roman, 12 pt |
| Interlineado | Doble, sin espacio adicional entre párrafos |
| Márgenes | 2,54 cm por todos los lados |
| Número de página | Arriba a la derecha |
| Título | Nombre del tema, en negrita y centrado, al inicio de la primera página |
| Párrafos | Alineados a la izquierda, con sangría de primera línea (1,27 cm) |
| Encabezados de sección | Centrados y en negrita |
| Referencias | En página nueva, título «Referencias» centrado, orden alfabético, **sangría francesa** y cursivas en títulos de obra y revista |

> **Importante:** la IA redacta las referencias a partir de los datos de la matriz (autor, año, título, revista, volumen, número, páginas y DOI). Si un dato no se extrajo del documento, aparece como `[dato no disponible: …]`. Las fuentes analizadas antes de esta versión no tienen revista, volumen, número, páginas ni DOI: vuelve a analizarlas (vacía la matriz y sube los archivos de nuevo) para completar las referencias. Verifícalas antes de usar el documento.

El archivo no incluye portada (autor, institución, curso, fecha); el título va al inicio de la primera página, como en un trabajo estudiantil APA 7.

---

## Cargar matriz

El botón **📂 Cargar matriz (Excel o HTML)** recupera una matriz descargada antes con esta misma app:

- **Excel (`.xlsx`)**: lee la hoja con las columnas de la exportación y recupera el tema del libro. Los favoritos no se guardan en el Excel, así que no se recuperan.
- **HTML**: lee la tabla del archivo descargado y recupera el tema (título), las fuentes, los datos bibliográficos y los favoritos.

Si ya hay fuentes en pantalla, la app pregunta:

- **Aceptar** → reemplaza la matriz actual por la cargada.
- **Cancelar** → añade las fuentes cargadas al final (se omiten las repetidas: mismo título, autor y año).

Si el archivo no tiene el formato esperado, se muestra un mensaje de error y la matriz actual no cambia.

---

## Detalles técnicos

### Estructura de una fuente

```json
{
  "id": "src-1700000000000-ab12c",
  "file": "articulo-1.pdf",
  "category": "Tutoría socrática y diálogo pedagógico",
  "title": "Título completo del documento",
  "author": "Nombre Apellido & Nombre Apellido",
  "year": "2025",
  "tags": ["ia generativa", "tutoría", "educación superior"],
  "summary": "Resumen de 2 a 3 oraciones.",
  "observation": "Aporte a la investigación.",
  "journal": "Nombre de la revista",
  "volume": "12",
  "issue": "3",
  "pages": "45-67",
  "doi": "10.1000/xyz123"
}
```

Los campos `journal`, `volume`, `issue`, `pages` y `doi` quedan vacíos si el documento no los muestra.

### Flujo de análisis

1. Se extrae el texto del archivo (pdf.js o mammoth) en el navegador.
2. Se envía a la IA, **hasta 30 000 caracteres por documento**, con la instrucción de devolver un único JSON con los campos anteriores.
3. Se valida la respuesta, se eliminan los prefijos de DOI (`https://doi.org/`) y se agrega la fila a la matriz.

Los documentos se leen en el navegador y solo se envía a la API el **texto** (no el archivo). Los datos de la matriz viven en la memoria de la página.

---

## Limitaciones y buenas prácticas

- **La matriz no se guarda sola.** Si cierras o recargas la página se pierde; **descarga el Excel o el HTML** antes de salir y usa *Cargar matriz* para continuar después.
- **Enlaces:** funcionan solo si el documento está en la misma carpeta y conserva su nombre. Al abrir la app directamente desde el disco o desde un servidor, la regla es la misma.
- **PDF escaneados** (imágenes sin texto) no se pueden analizar: la app avisa que no se pudo extraer texto.
- **Documentos extensos:** solo se analizan los primeros 30 000 caracteres; el resumen puede no cubrir el final.
- **API Key:** queda guardada en el navegador. En un equipo compartido, usa **🧹 Limpiar** al terminar.
- **Calidad de la IA:** revisa categorías, autores y años; la IA puede equivocarse, sobre todo si el documento no trae esos datos visibles.
- **Referencias APA:** verifícalas siempre (ver el aviso en [Generar antecedentes](#generar-antecedentes)).
- **Favoritos:** no se incluyen en el Excel; sí en el HTML.
- **Tiempos:** cada documento es una consulta a la IA; los lotes grandes y los antecedentes pueden tardar de 30 a 60 segundos o más.

---

## Solución de problemas

| Problema | Posible causa y solución |
|---|---|
| «Error API» al analizar | La API no respondió. Reintenta o cambia de modelo en el selector. |
| «La IA no devolvió un JSON válido» | Respuesta mal formada. Pulsa de nuevo *Analizar*; el archivo sigue en la lista. |
| «Introduce la API Key de …» al generar | El proveedor seleccionado requiere clave. Introdúcela o cambia a Red Descartes. |
| «No se pudo validar la API Key» | La clave es incorrecta o el proveedor no respondió. Revisa la clave o tu conexión. Si el error es de red o de CORS, el navegador no pudo consultar al proveedor. |
| «No se pudo extraer texto» | PDF escaneado o protegido. Usa una versión con texto seleccionable. |
| El enlace no abre el documento | El archivo no está en la misma carpeta o cambió de nombre. |
| El botón de Word avisa que no se cargó la librería | Sin conexión al CDN. Revisa internet y recarga la página. |
| «No se reconoce el formato» al cargar | El archivo no fue descargado desde esta app, o fue modificado. |

---

## Créditos

Diseñado por **Juan Guillermo Rivera Berrío** con tecnología GPT-5.6 Luna y asistencia de OpenCode.

Interfaz de tabla basada en la app *Matriz de fuentes | Antecedentes de investigación* (`matriz.html`).
