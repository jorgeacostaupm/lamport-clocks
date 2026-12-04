import { useState } from "react";
import { Link } from "react-router-dom";
import { useEscenario } from "../EscenarioContext";
import { Lienzo } from "../components/Lienzo";
import type { Modo } from "../components/Lienzo";
import { PanelEvento } from "../components/PanelEvento";
import { crearEscenario, anadirProceso, eliminarProceso } from "../../logic/escenario";
import { anadirEvento, eliminarEvento, MoverEventoAproceso } from "../../logic/eventos";
import { anadirMensaje, eliminarMensaje } from "../../logic/mensajes";
import { errorNumProcesos } from "../../logic/validaciones";
import { eventoPorId } from "../../logic/consultas";
import { MIN_PROCESOS, MAX_PROCESOS } from "../../model/constantes";
import type { Escenario } from "../../model/tipos";
import { calcularRelojes, relojDe } from "../../logic/relojes";

function PreguntaProcesos({ onCrear }: { onCrear: (n: number) => void }) {
  const [valor, setValor] = useState(String(MIN_PROCESOS));
  const [error, setError] = useState<string | null>(null);

  function confirmar() {
    const numero = Number(valor);
    const err = errorNumProcesos(numero);
    if (err !== null) {
      setError(err);
      return;
    }
    onCrear(numero);
  }

  return (
    <div className="pagina centrado">
      <h1>Nuevo diseño</h1>
      <p className="subtitulo">¿Cuántos procesos deseas crear? ({MIN_PROCESOS} - {MAX_PROCESOS})</p>
      <div className="fila">
        <input
          type="number"
          value={valor}
          min={MIN_PROCESOS}
          max={MAX_PROCESOS}
          onChange={(e) => setValor(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") confirmar(); }}
        />
        <button className="boton" onClick={confirmar}>Crear</button>
      </div>
      {error !== null && <p className="error">{error}</p>}
      <Link to="/" className="enlace">Volver al inicio</Link>
    </div>
  );
}

const AYUDA: Record<Modo, string> = {
  evento: "Haz click sobre la línea de un proceso para añadir un evento",
  mensaje: "Haz click en el evento de envío y después en el de recepción.",
  modificar: "Selecciona un evento para poder editarlo.",
  eliminar: "Haz click en un evento o en un mensaje para eliminarlos.",
};

const MODOS: { modo: Modo; texto: string }[] = [
  { modo: "evento", texto: "Eventos" },
  { modo: "mensaje", texto: "Mensajes" },
  { modo: "modificar", texto: "Modificar" },
  { modo: "eliminar", texto: "Eliminar" },
];

export default function Diseno() {
  const { escenario, setEscenario } = useEscenario();
  const [modo, setModo] = useState<Modo>("evento");
  const [seleccionado, setSeleccionado] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (escenario === null) {
    return (
      <PreguntaProcesos
        onCrear={(n) => {
          setEscenario(crearEscenario(n));
          setError(null);
        }}
      />
    );
  }

  // Ejecuta una operación de la lógica; si lanza error lo muestra
  function aplicar(accion: () => Escenario): boolean {
    try {
      setEscenario(accion());
      setError(null);
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error desconocido");
      return false;
    }
  }

  function cambiarModo(nuevo: Modo) {
    setModo(nuevo);
    setSeleccionado(null);
    setError(null);
  }

  function clickLinea(procesoId: number, tiempo: number) {
    if (modo === "evento") {
      const nuevoId = escenario!.siguienteId; // id que tendrá el evento recién creado
      if (aplicar(() => anadirEvento(escenario!, procesoId, tiempo))) {
        setSeleccionado(nuevoId); // abre el panel del evento nuevo
      }
    } else if (modo === "modificar" && seleccionado !== null) {
      aplicar(() => MoverEventoAproceso(escenario!, seleccionado, tiempo, procesoId));
    }
  }

  function clickEvento(eventoId: number) {
    if (modo === "evento" || modo === "modificar") {
      setSeleccionado(seleccionado === eventoId ? null : eventoId);
    } else if (modo === "mensaje") {
      if (seleccionado === null) {
        setSeleccionado(eventoId);
      } else if (seleccionado === eventoId) {
        setSeleccionado(null);
      } else {
        aplicar(() => anadirMensaje(escenario!, seleccionado, eventoId));
        setSeleccionado(null);
      }
    } else if (modo === "eliminar") {
      aplicar(() => eliminarEvento(escenario!, eventoId));
    }
  }

  function clickMensaje(mensajeId: number) {
    if (modo === "eliminar") {
      aplicar(() => eliminarMensaje(escenario!, mensajeId));
    }
  }

  function quitarUltimoProceso() {
    const ultimo = escenario!.procesos[escenario!.procesos.length - 1];
    aplicar(() => eliminarProceso(escenario!, ultimo.id));
  }

  // El panel solo se muestra en los modos de edición y si el evento sigue existiendo
  const eventoSel = seleccionado !== null ? eventoPorId(escenario, seleccionado) : undefined;
  const mostrarPanel = eventoSel !== undefined && (modo === "evento" || modo === "modificar");

  let relojSel: number | undefined = undefined;
  if (eventoSel !== undefined) {
    try {
      relojSel = relojDe(calcularRelojes(escenario), eventoSel.id);
    } catch {
      relojSel = undefined;
    }
  }

  return (
    <div className="pagina">
      <header className="cabecera">
        <Link to="/" className="boton">Inicio</Link>
        <h2>Diseño</h2>
        <Link to="/guardar" className="boton">Guardar</Link>
      </header>

      <div className="barra">
        <div className="fila">
          {MODOS.map((m) => (
            <button
              key={m.modo}
              className={modo === m.modo ? "boton activo" : "boton"}
              onClick={() => cambiarModo(m.modo)}
            >
              {m.texto}
            </button>
          ))}
        </div>
        <div className="fila">
          <button className="boton" onClick={() => aplicar(() => anadirProceso(escenario))}>+ Proceso</button>
          <button className="boton" onClick={quitarUltimoProceso}>− Proceso</button>
          <button className="boton" onClick={() => { setEscenario(null); setSeleccionado(null); setError(null); }}>
            Nuevo
          </button>
        </div>
      </div>

      <p className="ayuda">{AYUDA[modo]}</p>
      {error !== null && <p className="error">{error}</p>}

      <div className="area-diseno">
        {mostrarPanel && eventoSel !== undefined && (
          <PanelEvento
            escenario={escenario}
            evento={eventoSel}
            reloj={relojSel}
            onEliminarEvento={() => {
              if (aplicar(() => eliminarEvento(escenario, eventoSel.id))) {
                setSeleccionado(null);
              }
            }}            
            onCambiarProceso={(procesoId) =>
              aplicar(() => MoverEventoAproceso(escenario, eventoSel.id, eventoSel.tiempo, procesoId))
            }
            onCambiarTiempo={(tiempo) =>
              aplicar(() => MoverEventoAproceso(escenario, eventoSel.id, tiempo, eventoSel.procesoId))
            }
            onEliminarMensaje={(mensajeId) => aplicar(() => eliminarMensaje(escenario, mensajeId))}
            onCerrar={() => setSeleccionado(null)}
          />
        )}
        <div className="zona-lienzo">
          <Lienzo
            escenario={escenario}
            modo={modo}
            seleccionado={seleccionado}
            onClickLinea={clickLinea}
            onClickEvento={clickEvento}
            onClickMensaje={clickMensaje}
          />
        </div>
      </div>
    </div>
  );
}