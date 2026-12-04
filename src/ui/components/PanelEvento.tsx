import { useState } from "react";
import type { Escenario, Evento } from "../../model/tipos";
import { TIEMPO_MINIMO, TIEMPO_MAXIMO } from "../../model/constantes";
import { eventoPorId, procesoPorId } from "../../logic/consultas";

interface Props {
  escenario: Escenario;
  evento: Evento;
  reloj: number | undefined; // reloj de Lamport del evento (no editable)
  onCambiarProceso: (procesoId: number) => void;
  onCambiarTiempo: (tiempo: number) => boolean; // true si se aplicó
  onEliminarMensaje: (mensajeId: number) => void;
  onEliminarEvento: () => void;
  onCerrar: () => void;
}

// Campo numérico que solo aplica el cambio al pulsar Enter o al salir del campo
function CampoTiempo({ tiempo, onCambiar }: { tiempo: number; onCambiar: (t: number) => boolean }) {
  const [borrador, setBorrador] = useState(String(tiempo));

  function confirmar() {
    if (borrador.trim() === "" || Number(borrador) === tiempo) {
      setBorrador(String(tiempo));
      return;
    }
    if (!onCambiar(Number(borrador))) {
      setBorrador(String(tiempo)); // si hay error, se restaura el valor anterior
    }
  }

  return (
    <input
      type="number"
      value={borrador}
      min={TIEMPO_MINIMO}
      max={TIEMPO_MAXIMO}
      onChange={(e) => setBorrador(e.target.value)}
      onBlur={confirmar}
      onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }}
    />
  );
}

function etiquetaEvento(escenario: Escenario, eventoId: number): string {
  const ev = eventoPorId(escenario, eventoId);
  if (ev === undefined) return "evento " + eventoId;
  const proceso = procesoPorId(escenario, ev.procesoId);
  return "evento " + eventoId + (proceso !== undefined ? " (" + proceso.nombre + ")" : "");
}

export function PanelEvento({ escenario, evento, reloj, onCambiarProceso, onCambiarTiempo, onEliminarMensaje, onEliminarEvento, onCerrar }: Props) {
  const recibidos = escenario.mensajes.filter((m) => m.eventoRecepcionId === evento.id);
  const enviados = escenario.mensajes.filter((m) => m.eventoEnvioId === evento.id);

  return (
    <aside className="panel">
      <div className="panel-cabecera">
        <h3>Evento {evento.id}</h3>
        <button className="cerrar" onClick={onCerrar} aria-label="Cerrar panel">✕</button>
      </div>

      <label className="campo">
        <span>Proceso</span>
        <select value={evento.procesoId} onChange={(e) => onCambiarProceso(Number(e.target.value))}>
          {escenario.procesos.map((p) => (
            <option key={p.id} value={p.id}>{p.nombre}</option>
          ))}
        </select>
      </label>

      <label className="campo">
        <span>Tiempo físico</span>
        <CampoTiempo key={evento.tiempo} tiempo={evento.tiempo} onCambiar={onCambiarTiempo} />
      </label>

    <div className="campo">
        <span>Reloj lógico</span>
        <div className="valor-fijo">{reloj !== undefined ? reloj : "—"}</div>
    </div>

      {recibidos.length > 0 && (
        <div className="seccion-mensajes">
          <h4>Mensajes recibidos</h4>
          <ul>
            {recibidos.map((m) => (
              <li key={m.id}>
                <span>De {etiquetaEvento(escenario, m.eventoEnvioId)}</span>
                <button className="cerrar" onClick={() => onEliminarMensaje(m.id)} aria-label="Borrar mensaje">✕</button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {enviados.length > 0 && (
        <div className="seccion-mensajes">
          <h4>Mensajes enviados</h4>
          <ul>
            {enviados.map((m) => (
              <li key={m.id}>
                <span>A {etiquetaEvento(escenario, m.eventoRecepcionId)}</span>
                <button className="cerrar" onClick={() => onEliminarMensaje(m.id)} aria-label="Borrar mensaje">✕</button>
              </li>
            ))}
          </ul>
        </div>
      )}
    <button className="boton peligro" onClick={onEliminarEvento}>Eliminar evento</button>
    </aside>
  );
}