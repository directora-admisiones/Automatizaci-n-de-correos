# Agente Auto-Borrador Gmail — Admisiones UFM

Crea borradores de respuesta automáticamente para correos nuevos usando **Claude AI**. Corre 24/7 en los servidores de Google sin necesidad de tener la computadora encendida.

## Cómo funciona

```
Correo nuevo en Gmail
       ↓
Google Apps Script (trigger cada 5 min en Google Cloud)
       ↓
Claude API genera respuesta personalizada
       ↓
Borrador creado en Gmail para tu revisión
```

## Instalación paso a paso

### 1. Crear el proyecto en Google Apps Script

1. Ve a [script.google.com](https://script.google.com)
2. Haz clic en **Nuevo proyecto**
3. Nómbralo: `Agente Admisiones UFM`
4. Borra el código de ejemplo
5. Copia y pega el contenido de `Code.gs`
6. En el menú: **Proyecto** → **Configuración del proyecto** → activa **Mostrar archivo de manifiesto**
7. Abre `appsscript.json` y reemplaza su contenido con el del archivo del repositorio

### 2. Configurar la API Key de Claude

1. En Apps Script: **Configuración del proyecto** (ícono ⚙️)
2. Baja a **Propiedades del script** → **Agregar propiedad**
3. Nombre: `CLAUDE_API_KEY`
4. Valor: tu clave de Anthropic (`sk-ant-api03-...`)
5. Haz clic en **Guardar**

> ⚠️ Nunca pegues la API key directamente en el código.

### 3. Probar manualmente

1. En el editor, selecciona la función `probarAgente`
2. Haz clic en **Ejecutar**
3. Autoriza los permisos de Gmail cuando se soliciten
4. Revisa **Ver → Registros** para ver el resultado
5. Verifica que aparezcan borradores en Gmail con la etiqueta `borrador-generado`

### 4. Activar el trigger automático

1. En el menú izquierdo haz clic en **Activadores** (ícono de reloj)
2. Clic en **+ Agregar activador**
3. Configura:
   - Función: `procesarCorreosNuevos`
   - Fuente: **Basado en tiempo**
   - Tipo: **Temporizador de minutos**
   - Intervalo: **Cada 5 minutos**
4. Guarda — el agente ya está activo 24/7

## Uso diario

- Los correos nuevos reciben un borrador de respuesta automáticamente
- Los correos procesados se etiquetan como `borrador-generado`
- Tú revisas el borrador, editas si es necesario, y envías
- Los logs se guardan en **Apps Script → Ejecuciones** para monitoreo

## Personalización

Para ajustar las respuestas, edita la constante `SISTEMA_PROMPT` en `Code.gs`:
- Agrega información específica de programas o requisitos
- Cambia el tono o la firma
- Añade preguntas frecuentes con sus respuestas

## Solución de problemas

| Problema | Solución |
|---|---|
| No crea borradores | Verifica la API key en Propiedades del script |
| Error de permisos | Vuelve a ejecutar `probarAgente` y re-autoriza |
| No detecta correos | Verifica que los correos estén marcados como no leídos |
| Respuestas incorrectas | Edita `SISTEMA_PROMPT` con más contexto específico |
