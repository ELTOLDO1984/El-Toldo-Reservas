import { db, auth } from "./firebase-config.js";
import {
  collection, onSnapshot, doc, updateDoc, deleteDoc, query, orderBy
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import {
  signInWithEmailAndPassword, signOut, onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

// Elementos de Login y Panel
const vistaLogin = document.getElementById("vista-login");
const vistaPanel = document.getElementById("vista-panel");
const formLogin = document.getElementById("form-login");
const loginError = document.getElementById("login-error");
const btnSalir = document.getElementById("btn-salir");
const usuarioActivo = document.getElementById("usuario-activo");

// Elementos de Reservas
const listaReservas = document.getElementById("lista-reservas");
const botonesFiltro = document.querySelectorAll(".btn-filtro");

let todasLasReservas = [];
let filtroActual = "pendiente";
let detenerEscucha = null; // Guarda la conexión en tiempo real para cerrarla al salir

// 1. VIGILANTE DE SESIÓN (decide qué pantalla mostrar)
onAuthStateChanged(auth, (user) => {
  if (user) {
    // Logueado: mostramos panel y activamos escucha en tiempo real
    vistaLogin.classList.add("oculto");
    vistaPanel.classList.remove("oculto");
    usuarioActivo.textContent = `👤 ${user.email}`;
    iniciarEscuchaReservas();
  } else {
    // Sin sesión: mostramos login y cortamos conexión a Firestore
    vistaPanel.classList.add("oculto");
    vistaLogin.classList.remove("oculto");
    if (detenerEscucha) detenerEscucha();
    todasLasReservas = [];
  }
});

// 2. INICIAR Y CERRAR SESIÓN
formLogin.addEventListener("submit", async (e) => {
  e.preventDefault();
  loginError.textContent = "";
  const email = document.getElementById("login-email").value.trim();
  const pass = document.getElementById("login-pass").value;

  try {
    await signInWithEmailAndPassword(auth, email, pass);
    formLogin.reset();
  } catch (error) {
    loginError.textContent = "❌ Correo o contraseña incorrectos.";
  }
});

btnSalir.addEventListener("click", () => signOut(auth));

// 3. ESCUCHAR FIRESTORE EN TIEMPO REAL
function iniciarEscuchaReservas() {
  const q = query(collection(db, "reservas"), orderBy("creado_en", "desc"));
  detenerEscucha = onSnapshot(q, (snapshot) => {
    todasLasReservas = snapshot.docs.map((documento) => ({
      id: documento.id,
      ...documento.data()
    }));
    renderizarReservas();
  });
}

// 4. FILTROS Y RENDERIZADO
botonesFiltro.forEach((btn) => {
  btn.addEventListener("click", () => {
    botonesFiltro.forEach((b) => b.classList.remove("activo"));
    btn.classList.add("activo");
    filtroActual = btn.dataset.filtro;
    renderizarReservas();
  });
});

function renderizarReservas() {
  const filtradas = filtroActual === "todas"
    ? todasLasReservas
    : todasLasReservas.filter((r) => r.estado === filtroActual);

  if (filtradas.length === 0) {
    listaReservas.innerHTML = `<p class="texto-vacio">No hay reservas en esta sección.</p>`;
    return;
  }

  listaReservas.innerHTML = filtradas.map((r) => `
    <article class="card-reserva estado-${r.estado}">
      <div class="card-header">
        <h3>${r.cliente_nombre}</h3>
        <span class="badge">${r.estado}</span>
      </div>

      <div class="card-datos">
        <p><strong>📅 Fecha:</strong> ${r.fecha} | <strong>⏰ Hora:</strong> ${r.hora}</p>
        ${r.horario_extendido ? `<span class="badge badge-extendido">⚠️ Horario extendido</span>` : ""}
        <p><strong>👥 Personas:</strong> ${r.personas} | <strong>🚬 Fumar:</strong> ${r.fumar}</p>
        <p><strong>📍 Área:</strong> ${r.area}</p>
        <p><strong>🎉 Tipo:</strong> ${r.tipo_reservacion}</p>
        <p><strong>📞 Tel:</strong> ${r.cliente_telefono}</p>
        ${r.observaciones ? `<p><strong>📝 Obs:</strong> ${r.observaciones}</p>` : ""}
      </div>

      <div class="acciones-card">
        ${r.estado !== "aprobada" ? `<button class="btn-aprobar" data-accion="aprobar" data-id="${r.id}">✅ Aprobar</button>` : ""}
        ${r.estado !== "rechazada" ? `<button class="btn-rechazar" data-accion="rechazar" data-id="${r.id}">❌ Rechazar</button>` : ""}
        <button class="btn-wsp" data-accion="wsp" data-id="${r.id}">💬 Confirmar por WhatsApp</button>
        <button class="btn-borrar" data-accion="borrar" data-id="${r.id}">🗑️ Eliminar</button>
      </div>
    </article>
  `).join("");
}

// 5. ACCIONES DE TARJETAS
listaReservas.addEventListener("click", async (e) => {
  const boton = e.target.closest("button");
  if (!boton) return;

  const { accion, id } = boton.dataset;
  const reserva = todasLasReservas.find((r) => r.id === id);

  if (accion === "aprobar") await updateDoc(doc(db, "reservas", id), { estado: "aprobada" });
  if (accion === "rechazar") await updateDoc(doc(db, "reservas", id), { estado: "rechazada" });

  if (accion === "borrar" && confirm(`¿Eliminar la reserva de ${reserva.cliente_nombre}?`)) {
    await deleteDoc(doc(db, "reservas", id));
  }

  if (accion === "wsp") {
    const telLimpio = reserva.cliente_telefono.replace(/\D/g, "");
    const mensaje = `Hola ${reserva.cliente_nombre}, te confirmamos tu reserva en *El Toldo Parrilladas* para el día *${reserva.fecha}* a las *${reserva.hora}* (${reserva.personas} personas, ${reserva.area}). ¡Te esperamos!`;
    window.open(`https://wa.me/${telLimpio}?text=${encodeURIComponent(mensaje)}`, "_blank");
  }
});
