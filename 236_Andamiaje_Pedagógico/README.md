# Andamiaje Pedagógico

Un tutor adaptativo interactivo que genera andamiajes educativos personalizados para 7 áreas de aprendizaje diferentes.

## 🎯 Descripción

**Andamiaje Pedagógico** es una herramienta web que utiliza inteligencia artificial para crear experiencias de aprendizaje estructuradas y progresivas. Basada en principios de pedagogía constructivista, genera andamiajes que retiran el apoyo gradualmente conforme el estudiante demuestra dominio.

### Áreas de Aprendizaje

La plataforma soporta 7 áreas de aprendizaje, cada una con su propio enfoque pedagógico:

1. **Matemáticas y Ciencias**
   - Enfoque: Aprendizaje progresivo y resolución de problemas
   - Énfasis: Conceptos, procedimientos y razonamiento lógico

2. **Lectura, Escritura y Comunicación**
   - Enfoque: Construcción de textos y argumentos propios
   - Énfasis: Comprensión, análisis, redacción y pensamiento crítico

3. **Ingeniería y Programación**
   - Enfoque: Diseño, implementación y validación de soluciones
   - Énfasis: Problemas técnicos, código funcional y depuración

4. **Aprendizaje Colaborativo**
   - Enfoque: Resolución grupal de problemas
   - Énfasis: Argumentación, colaboración y construcción colectiva del conocimiento

5. **Educación Digital e Inteligencia Artificial**
   - Enfoque: Uso de herramientas digitales e IA con pensamiento crítico
   - Énfasis: Autonomía intelectual, evaluación de resultados y verificación

6. **Educación Inclusiva**
   - Enfoque: Accesibilidad y enseñanza diferenciada
   - Énfasis: Apoyos ajustados, ritmo personalizado y autonomía

7. **Formación Profesional**
   - Enfoque: Competencias prácticas y experienciales
   - Énfasis: Desempeño, seguridad y transferencia a situaciones reales

## 📚 Niveles de Andamiaje

Cada andamiaje generado incluye 4 niveles progresivos:

1. **Yo lo hago — Modelado**
   - Presenta un problema resuelto completo
   - Explica cada paso y justifica las decisiones

2. **Lo hacemos juntos — Práctica Guiada**
   - El estudiante resuelve paso a paso con guía
   - Retroalimentación inmediata ante errores

3. **Tú, con ayuda — Práctica Asistida**
   - El estudiante resuelve el problema completo
   - Pistas progresivas según necesidad

4. **Tú lo haces solo — Práctica Autónoma**
   - 5 retos sin apoyo para transferencia del aprendizaje
   - Evaluación de capacidad de generalización

## 🚀 Características

### Generación Dinámica de Andamiajes
- Selecciona un área de aprendizaje
- Escribe un tema específico
- La IA genera un andamiaje completo con 4 niveles de apoyo

### Interfaz Interactiva
- Práctica interactiva integrada con fracciones
- Visualización gráfica de operaciones
- Andamiaje adaptativo que se retira automáticamente

### Descarga de Andamiajes
- Exporta andamiajes como archivos HTML independientes
- Comparte con estudiantes o colegas
- Funciona sin conexión una vez descargado

### Múltiples Proveedores de IA
- Red Descartes (gratuito)
- Google AI Studio
- Mistral AI
- Cohere
- Groq
- OpenRouter (recomendado)
- DeepSeek
- Pollinations AI

## 💻 Instalación

### Requisitos
- Navegador web moderno (Chrome, Firefox, Safari, Edge)
- Conexión a internet (para generar andamiajes)

### Uso Local
1. Descarga o clona el repositorio
2. Abre `index.html` en tu navegador
3. ¡Listo para usar!

## 🔧 Configuración

### Seleccionar Proveedor de IA

1. Abre la sección "⚙️ Proveedor y modelo de IA"
2. Elige un proveedor:
   - **Red Descartes** (gratuito, recomendado para iniciar)
   - **OpenRouter** (recomendado para mejor calidad)
   - Otros proveedores según tus preferencias

### Obtener Claves de API

Algunos proveedores requieren una clave de API:

- **Google AI Studio**: https://aistudio.google.com/app/apikey
- **OpenRouter**: https://openrouter.ai/keys
- **Mistral AI**: https://console.mistral.ai/api-keys/
- **Cohere**: https://dashboard.cohere.com/api-keys
- **Groq**: https://console.groq.com/keys
- **DeepSeek**: https://platform.deepseek.com/api_keys

Las claves se guardan localmente en el navegador y no se transmiten a servidores externos.

## 📝 Cómo Usar

### Generar un Andamiaje

1. **Selecciona el área de aprendizaje**
   - Elige de la lista desplegable superior
   - El enunciado cambiará automáticamente

2. **Escribe el tema**
   - Ejemplo: "Derivadas de funciones polinómicas"
   - O usa uno de los ejemplos sugeridos (solo en Matemáticas)

3. **Configura el proveedor de IA**
   - Selecciona proveedor y modelo
   - Añade tu API Key si es necesario

4. **Genera el andamiaje**
   - Haz clic en "✨ Generar andamiaje"
   - Espera a que se construya (1-2 minutos)

5. **Explora el andamiaje**
   - Navega por los 4 niveles
   - Resuelve ejercicios en cada nivel
   - Descarga como HTML si deseas compartir

### Práctica Interactiva con Fracciones

En la sección 2, practica operaciones con fracciones:

1. **Selecciona la operación** (+, −, ×, ÷)
2. **Elige el nivel de apoyo** (1-4)
3. **Resuelve los retos**
4. **El andamiaje se retira automáticamente** al avanzar

## 📊 Estructura del Proyecto

```
Andamiaje_Pedagógico/
├── index.html              # Aplicación principal
├── andamiaje.md           # System prompts pedagógicos
├── README.md              # Este archivo
├── ejemplos/              # Ejemplos de uso
│   ├── ejemplo1.html
│   ├── ejemplo2.html
│   └── ejemplo3.html
└── gifanimadoRedProyecto.gif
```

## 🎓 Principios Pedagógicos

### Andamiaje Progresivo
El apoyo se retira gradualmente conforme aumenta la autonomía del estudiante.

### Adaptación
El andamiaje se ajusta al desempeño:
- Respuestas correctas → reduce el apoyo
- Errores repetidos → refuerza el apoyo

### Transferencia
Los niveles 3 y 4 incluyen problemas nuevos que requieren aplicar el conocimiento a situaciones diferentes.

### Retroalimentación Específica
Cada error recibe una explicación conceptual, no solo la respuesta correcta.

### Evaluación Formativa
Se valora exactitud, procedimiento, comprensión conceptual y autonomía.

## ⚙️ Personalización

### Modificar System Prompts

Edita `andamiaje.md` para personalizar los enfoques pedagógicos de cada área. Cada sección inicia con:

```
# SYSTEM PROMPT — Tutor de andamiaje para [área]
```

### Agregar Proveedores de IA

En el archivo `index.html`, modifica el objeto `PROVIDERS` para añadir nuevos proveedores:

```javascript
const PROVIDERS = {
  tuProveedor: {
    name: 'Nombre del Proveedor',
    url: 'https://api.ejemplo.com/chat',
    model: 'modelo-por-defecto',
    placeholder: 'Formato de clave',
    keyUrl: 'https://ejemplo.com/keys'
  }
};
```

## 🐛 Solución de Problemas

### "No se pudo generar el andamiaje"
- Verifica que la API Key sea válida
- Intenta con otro proveedor de IA
- Revisa la conexión a internet

### "El andamiaje ignora el área seleccionada"
- Usa OpenRouter como proveedor (Red Descartes tiene limitaciones)
- Algunos modelos responden mejor que otros

### "La práctica de fracciones no funciona"
- Limpia el caché del navegador (Ctrl+Shift+R)
- Asegúrate de que JavaScript esté habilitado

## 📄 Licencia

Este proyecto es de código abierto y disponible para fines educativos.

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Para reportar errores o sugerir mejoras, crea un issue o envía un pull request.

## 📧 Contacto

Para preguntas o sugerencias, contacta al equipo de desarrollo.

## 🔗 Referencias

### Pedagogía
- Scaffolding in Education (Vygotsky, 1978)
- Zone of Proximal Development (ZPD)
- Constructivism in Learning

### Tecnologías
- [MathJax](https://www.mathjax.org/) para renderizado matemático
- APIs de IA para generación de contenido
- HTML5, CSS3, JavaScript vanilla

## 📚 Recursos Adicionales

- [Ejemplos de andamiajes](./ejemplos/)
- [Documentación de áreas de aprendizaje](./andamiaje.md)
- [Guía de proveedores de IA](./docs/providers.md)

---

**Versión**: 1.0.0  
**Última actualización**: 2026  
**Estado**: En desarrollo activo
