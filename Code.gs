// ============================================================
// Agente Auto-Borrador Gmail - Admisiones UFM
// Crea borradores de respuesta para correos nuevos usando Claude API
// ============================================================

const CLAUDE_API_KEY = PropertiesService.getScriptProperties().getProperty('CLAUDE_API_KEY');
const LABEL_PROCESADO = 'borrador-generado';
const MAX_EMAILS = 10;

const SISTEMA_PROMPT = `Eres la asistente virtual de la Dirección de Admisiones de la 
Universidad Francisco Marroquín (UFM) en Guatemala.

Respondes correos de personas interesadas en el proceso de admisión.

INFORMACIÓN CLAVE DE ADMISIONES UFM:
- Programas: Licenciatura, Maestría y Doctorado
- Proceso de admisión: solicitud en línea → entrevista → examen de admisión
- Requisitos generales licenciatura: título de bachiller, fotografías, DPI
- Requisitos generales maestría: título universitario, CV, carta de motivación
- Web oficial: www.ufm.edu
- Para más detalles o casos específicos, el equipo de admisiones está disponible

INSTRUCCIONES DE RESPUESTA:
- Responde en el mismo idioma del correo recibido (español o inglés)
- Tono: profesional, cálido y orientador
- Sé específica con los requisitos si te los preguntan
- Si la información solicitada no está en tus datos, invita a contactar admisiones
- Cierra siempre con disposición a resolver más dudas
- Firma: Dirección de Admisiones | Universidad Francisco Marroquín`;

// -------------------------------------------------------
// Función principal — se ejecuta con el trigger automático
// -------------------------------------------------------
function procesarCorreosNuevos() {
  const label = obtenerOCrearEtiqueta(LABEL_PROCESADO);
  const threads = GmailApp.search('is:unread -label:' + LABEL_PROCESADO, 0, MAX_EMAILS);

  Logger.log(`Correos encontrados: ${threads.length}`);

  for (const thread of threads) {
    const messages = thread.getMessages();
    const ultimo = messages[messages.length - 1];

    if (esCorreoAutomatico(ultimo)) {
      Logger.log('Omitido (automático): ' + ultimo.getFrom());
      continue;
    }

    const remitente = ultimo.getFrom();
    const asunto = ultimo.getSubject();
    const cuerpo = ultimo.getPlainBody().substring(0, 3000);

    Logger.log(`Procesando: ${asunto} de ${remitente}`);

    const respuesta = generarBorradorConClaude(remitente, asunto, cuerpo);

    if (respuesta) {
      GmailApp.createDraft(
        remitente,
        'Re: ' + asunto,
        respuesta
      );
      thread.addLabel(label);
      Logger.log('Borrador creado para: ' + remitente);
    }
  }
}

// -------------------------------------------------------
// Llama a Claude API y retorna el texto de la respuesta
// -------------------------------------------------------
function generarBorradorConClaude(remitente, asunto, cuerpo) {
  const url = 'https://api.anthropic.com/v1/messages';

  const payload = {
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    system: SISTEMA_PROMPT,
    messages: [{
      role: 'user',
      content: `Correo recibido de: ${remitente}\nAsunto: ${asunto}\n\nContenido:\n${cuerpo}\n\nRedacta una respuesta apropiada para este correo de admisiones.`
    }]
  };

  const opciones = {
    method: 'post',
    contentType: 'application/json',
    headers: {
      'x-api-key': CLAUDE_API_KEY,
      'anthropic-version': '2023-06-01'
    },
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };

  try {
    const response = UrlFetchApp.fetch(url, opciones);
    const data = JSON.parse(response.getContentText());

    if (data.error) {
      Logger.log('Error Claude API: ' + JSON.stringify(data.error));
      return null;
    }

    return data.content[0].text;
  } catch (e) {
    Logger.log('Excepción llamando Claude API: ' + e.toString());
    return null;
  }
}

// -------------------------------------------------------
// Detecta correos automáticos para no procesarlos
// -------------------------------------------------------
function esCorreoAutomatico(mensaje) {
  const remitente = mensaje.getFrom().toLowerCase();
  const asunto = mensaje.getSubject().toLowerCase();

  const patrones = [
    'noreply', 'no-reply', 'donotreply', 'mailer-daemon',
    'postmaster', 'automatic reply', 'auto-reply', 'out of office',
    'fuera de la oficina', 'respuesta automática', 'notificacion'
  ];

  return patrones.some(p => remitente.includes(p) || asunto.includes(p));
}

// -------------------------------------------------------
// Obtiene o crea la etiqueta en Gmail
// -------------------------------------------------------
function obtenerOCrearEtiqueta(nombre) {
  let label = GmailApp.getUserLabelByName(nombre);
  if (!label) label = GmailApp.createLabel(nombre);
  return label;
}

// -------------------------------------------------------
// Prueba manual — ejecutar la primera vez para verificar
// -------------------------------------------------------
function probarAgente() {
  Logger.log('=== INICIANDO PRUEBA DEL AGENTE ===');
  procesarCorreosNuevos();
  Logger.log('=== PRUEBA COMPLETADA — revisa Borradores en Gmail ===');
}
