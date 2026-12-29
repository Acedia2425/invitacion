// ─────────────────────────────────────────────────────────────
//  AQUÍ PERSONALIZAS TODO. Cambia solo lo que está entre comillas.
//  Si un texto lleva comillas dentro, usa estas: “ ”
// ─────────────────────────────────────────────────────────────
const CONFIG = {
  // Su nombre o apodo. Si lo dejas vacío, la página funciona sin nombre.
  nombre: "",

  // Tu nombre, para firmar la tarjeta. Vacío = sin firma.
  firma: "",

  // El nombre de la gatita. Si lo dejas vacío, los textos dicen "la gatita".
  gatita: "",

  // Tu WhatsApp con código de país, solo números. Ejemplo Chile: "56912345678"
  // Vacío = al enviar, ella tendrá que buscarte en sus contactos.
  whatsapp: "56959207461",

  // Una frase por lirio (de 1 a 5; si hay menos de 5, los lirios que sobran se abren solos). Salen en este orden, toque el que toque.
  frases: [
    "Porque te amo mucho, más de lo que sé decir.",
    "Porque pase lo que pase, no nos vamos a perder jamás.",
    "Porque en cada curva y en cada mirador, quiero ir contigo.",
    "Porque hasta lo más difícil, de a dos, pesa la mitad.",
    "Y porque quiero afrontarlo todo, siempre juntos.",
  ],

  // La tarjeta del ramo.
  mensaje:
    "Quería darte lirios que no se marchitaran, así que te planté estos. Son tuyos: vuelve a verlos cuando quieras.",

  // La invitación.
  invitacion: "Los lirios eran la excusa. ¿Salimos?",
  detalleInvitacion: "Yo invito. Tú eliges todo lo demás.",

  // Lo que pasa cada vez que toca “Otro día mejor”. Siempre termina en sí.
  // 1.º el botón se escapa en moto · 2.º la gatita se le recuesta encima · 3.º acepta por la gatita
  // {gatita} se cambia solo por su nombre, o por "la gatita" si no lo pusiste.
  excusas: [
    { texto: "“Otro día” se fue en moto y no dejó dirección.", boton: "¿Y si le insisto?" },
    { texto: "Ahora se le acostó {gatita} encima. Mover a una gata es ilegal.", boton: "Negociar con {gatita}" },
    { texto: "{gatita} lo pensó y dice que sí vas. Es su última oferta.", boton: "Ya, sí, pero por {gatita}" },
  ],

  // Lo que puede elegir. "Sorpréndeme" se agrega solo al final de cada lista.
  planes: [
    { icono: "🏍️", texto: "Vuelta en moto" },
    { icono: "🌃", texto: "Ir a un mirador" },
    { icono: "🐈", texto: "Café con gatos" },
    { icono: "🍽️", texto: "Cena tranquila" },
    { icono: "🎬", texto: "Noche de cine" },
  ],
  antojos: [
    { icono: "🍕", texto: "Pizza" },
    { icono: "🍣", texto: "Sushi" },
    { icono: "🌮", texto: "Tacos" },
    { icono: "🍝", texto: "Pasta" },
    { icono: "🍰", texto: "Algo dulce" },
  ],

  // Días de la semana que tienes libres. Las fechas próximas se calculan solas.
  diasLibres: ["viernes", "sábado", "domingo"],
  cuantasFechas: 6,

  horas: ["12:00 pm", "4:00 pm", "6:00 pm", "8:00 pm"],
};
