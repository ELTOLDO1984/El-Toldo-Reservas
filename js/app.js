import { db } from "./firebase-config.js";
import { collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// Elementos del formulario
const form = document.getElementById("form-reserva");
const horaSelect = document.getElementById("hora-select");
const bloqueExtendido = document.getElementById("bloque-extendido");
const horaCustom = document.getElementById("hora-custom");
const btnEnviar = document.getElementById("btn-enviar");

// Elementos del comprobante
const vistaComprobante = document.getElementById("vista-comprobante");
const ticketCaptura = document.getElementById("ticket-captura");
const datosTicket = document.getElementById("datos-ticket");
const btnDescargar = document.getElementById("btn-descargar");
const btnCompartir = document.getElementById("btn-compartir");
const btnNueva = document.getElementById("btn-nueva");
const btnVerCarta = document.getElementById("btn-verCarta");


// 1. AUTOCOMPLETADO PARA WHATSAPP (?tel=...&origen=wsp)
const params = new URLSearchParams(window.location.search);
if (params.get("tel")) document.getElementById("telefono").value = params.get("tel");
const origen = params.get("origen") || "web";

// 2. MOSTRAR U OCULTAR HORARIO EXTENDIDO
horaSelect.addEventListener("change", () => {
  const esExtendido = horaSelect.value === "otro";
  bloqueExtendido.classList.toggle("oculto", !esExtendido);
  horaCustom.required = esExtendido;
});

// 3. ENVIAR RESERVA Y MOSTRAR COMPROBANTE
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  btnEnviar.disabled = true;
  btnEnviar.textContent = "Enviando...";

  const esExtendido = horaSelect.value === "otro";

  const nuevaReserva = {
    cliente_nombre: document.getElementById("nombre").value.trim(),
    cliente_telefono: document.getElementById("telefono").value.trim(),
    fecha: document.getElementById("fecha").value,
    hora: esExtendido ? horaCustom.value : horaSelect.value,
    horario_extendido: esExtendido,
    personas: Number(document.getElementById("personas").value),
    area: document.getElementById("area").value,
    fumar: document.getElementById("fumar").value,
    tipo_reservacion: document.getElementById("tipo").value,
    observaciones: document.getElementById("observaciones").value.trim(),
    estado: "pendiente",
    origen: origen,
    creado_en: serverTimestamp()
  };

  try {
    await addDoc(collection(db, "reservas"), nuevaReserva);

    // Llenamos el ticket con los datos recién enviados
    datosTicket.innerHTML = `
      <p><strong>Cliente:</strong> ${nuevaReserva.cliente_nombre}</p>
      <p><strong>Teléfono:</strong> ${nuevaReserva.cliente_telefono}</p>
      <p><strong>Fecha:</strong> ${nuevaReserva.fecha}</p>
      <p><strong>Hora:</strong> ${nuevaReserva.hora} ${esExtendido ? "(Horario extendido)" : ""}</p>
      <p><strong>Personas:</strong> ${nuevaReserva.personas}</p>
      <p><strong>Área:</strong> ${nuevaReserva.area}</p>
      <p><strong>Fumadores:</strong> ${nuevaReserva.fumar}</p>
      <p><strong>Evento:</strong> ${nuevaReserva.tipo_reservacion}</p>
      ${nuevaReserva.observaciones ? `<p><strong>Obs:</strong> ${nuevaReserva.observaciones}</p>` : ""}
    `;

    // Ocultamos el formulario y mostramos el ticket
    form.classList.add("oculto");
    vistaComprobante.classList.remove("oculto");
    form.reset();
    bloqueExtendido.classList.add("oculto");
  } catch (error) {
    console.error("Error al guardar:", error);
    alert("Hubo un error al enviar tu reserva. Intenta nuevamente.");
  } finally {
    btnEnviar.disabled = false;
    btnEnviar.textContent = "Enviar solicitud";
  }
});

// ABRIR LA CARTA EN UNA PESTAÑA NUEVA
btnVerCarta.addEventListener("click", () => {
  window.open("https://eltoldo1984.github.io/El-Toldo-Parrilladas/", "_blank");
});



// 4. DESCARGAR EL TICKET COMO PNG
btnDescargar.addEventListener("click", async () => {
  const canvas = await html2canvas(ticketCaptura, { scale: 2 }); // scale: 2 da mejor nitidez
  const link = document.createElement("a");
  link.download = "comprobante-reserva.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
});

// 5. COMPARTIR LA IMAGEN (WhatsApp, redes, etc. desde el celular)
btnCompartir.addEventListener("click", async () => {
  const canvas = await html2canvas(ticketCaptura, { scale: 2 });
  canvas.toBlob(async (blob) => {
    const archivo = new File([blob], "comprobante-reserva.png", { type: "image/png" });

    // Si el navegador soporta compartir archivos (celulares)
    if (navigator.canShare && navigator.canShare({ files: [archivo] })) {
      await navigator.share({
        title: "Mi solicitud de reserva",
        text: "Aquí está el comprobante de mi solicitud de reserva.",
        files: [archivo]
      });
    } else {
      // Respaldo para PC: descarga la imagen directamente
      alert("Tu navegador de PC no permite compartir imágenes directo. Se descargará el archivo para que puedas enviarlo.");
      btnDescargar.click();
    }
  });
});

// 6. VOLVER AL FORMULARIO
btnNueva.addEventListener("click", () => {
  vistaComprobante.classList.add("oculto");
  form.classList.remove("oculto");
});
