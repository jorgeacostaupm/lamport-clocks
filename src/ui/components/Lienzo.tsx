import { useRef } from "react";
import type { Escenario, RelojEvento } from "../../model/tipos";
import { TIEMPO_MINIMO, TIEMPO_MAXIMO } from "../../model/constantes";
import { eventoPorId } from "../../logic/consultas";
import { calcularRelojes, relojDe } from "../../logic/relojes";
import { errorMoverEventoAproceso } from "../../logic/validaciones";

export type Modo = "evento" | "mensaje" | "modificar" | "eliminar";

const MARGEN_IZQ = 90;
const MARGEN_DER = 40;
const MARGEN_SUP = 50;
const SEPARACION = 90;
const PX_POR_TIEMPO = 10;
const RADIO = 15;

const COLOR_VALIDO = "#4ade80";
const COLOR_INVALIDO = "#f87171";

interface Props {
  escenario: Escenario;
  modo: Modo;
  seleccionado: number | null; // id del evento seleccionado
  onClickLinea: (procesoId: number, tiempo: number) => void;
  onClickEvento: (eventoId: number) => void;
  onClickMensaje: (mensajeId: number) => void;
}

interface Tramo {
  desde: number;
  hasta: number;
  valido: boolean;
}

function xDe(tiempo: number): number {
  return MARGEN_IZQ + (tiempo - TIEMPO_MINIMO) * PX_POR_TIEMPO;
}

// Agrupa tiempos consecutivos con el mismo estado (válido / no válido) en tramos
function agruparTramos(validos: boolean[]): Tramo[] {
  const tramos: Tramo[] = [];
  for (let i = 0; i < validos.length; i++) {
    const ultimo = tramos[tramos.length - 1];
    if (ultimo !== undefined && ultimo.valido === validos[i]) {
      ultimo.hasta = TIEMPO_MINIMO + i;
    } else {
      tramos.push({ desde: TIEMPO_MINIMO + i, hasta: TIEMPO_MINIMO + i, valido: validos[i] });
    }
  }
  return tramos;
}

export function Lienzo({ escenario, modo, seleccionado, onClickLinea, onClickEvento, onClickMensaje }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);

  const ancho = xDe(TIEMPO_MAXIMO) + MARGEN_DER;
  const alto = MARGEN_SUP + escenario.procesos.length * SEPARACION;

  function yDeProceso(procesoId: number): number {
    const indice = escenario.procesos.findIndex((p) => p.id === procesoId);
    return MARGEN_SUP + indice * SEPARACION;
  }

  // Si la lógica lanza error (escenario incoherente) simplemente no se muestran relojes
  let relojes: RelojEvento[] = [];
  try {
    relojes = calcularRelojes(escenario);
  } catch {
    relojes = [];
  }

  // Guía visual: solo al modificar un evento seleccionado
  // Para cada proceso, comprueba con las validaciones qué tiempos admiten el evento
  const guia = new Map<number, Tramo[]>();
  if (modo === "modificar" && seleccionado !== null && eventoPorId(escenario, seleccionado) !== undefined) {
    for (const p of escenario.procesos) {
      const validos: boolean[] = [];
      for (let t = TIEMPO_MINIMO; t <= TIEMPO_MAXIMO; t++) {
        validos.push(errorMoverEventoAproceso(escenario, seleccionado, t, p.id) === null);
      }
      guia.set(p.id, agruparTramos(validos));
    }
  }

  function clickEnLinea(e: React.MouseEvent, procesoId: number) {
    if (svgRef.current === null) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const tiempo = Math.round((x - MARGEN_IZQ) / PX_POR_TIEMPO) + TIEMPO_MINIMO;
    onClickLinea(procesoId, tiempo);
  }

  const marcas: number[] = [];
  for (let t = TIEMPO_MINIMO; t <= TIEMPO_MAXIMO; t += 10) marcas.push(t);

  return (
    <div className="lienzo-contenedor">
      <svg
        ref={svgRef}
        width={ancho}
        height={alto}
        className={"lienzo modo-" + modo}
      >
        <defs>
          <marker id="flecha" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="#f0abfc" />
          </marker>
        </defs>

        {/* Marcas de tiempo */}
        {marcas.map((t) => (
          <text key={t} x={xDe(t)} y={18} className="marca-tiempo" textAnchor="middle">{t}</text>
        ))}

        {/* Procesos */}
        {escenario.procesos.map((p) => {
          const y = yDeProceso(p.id);
          const tramos = guia.get(p.id);
          const xIni = xDe(TIEMPO_MINIMO);
          const xFin = xDe(TIEMPO_MAXIMO);
          return (
            <g key={p.id}>
              {/* Zona clicable: solo abarca el rango de tiempos válido */}
              <rect
                x={xIni - PX_POR_TIEMPO / 2}
                y={y - 28}
                width={xFin - xIni + PX_POR_TIEMPO}
                height={56}
                fill="transparent"
                className="banda"
                onClick={(e) => clickEnLinea(e, p.id)}
              />
              <text x={20} y={y + 5} className="nombre-proceso">{p.nombre}</text>

              {tramos === undefined ? (
                <line x1={xIni} y1={y} x2={xFin} y2={y} className="linea-proceso" pointerEvents="none" />
              ) : (
                // La propia línea cambia de color: verde = permitido, rojo = no permitido
                tramos.map((tr, i) => (
                  <line
                    key={i}
                    x1={Math.max(xIni, xDe(tr.desde) - PX_POR_TIEMPO / 2)}
                    y1={y}
                    x2={Math.min(xFin, xDe(tr.hasta) + PX_POR_TIEMPO / 2)}
                    y2={y}
                    stroke={tr.valido ? COLOR_VALIDO : COLOR_INVALIDO}
                    strokeWidth={2.5}
                    opacity={0.65}
                    pointerEvents="none"
                  />
                ))
              )}
            </g>
          );
        })}

        {/* Mensajes */}
        {escenario.mensajes.map((m) => {
          const envio = eventoPorId(escenario, m.eventoEnvioId);
          const recepcion = eventoPorId(escenario, m.eventoRecepcionId);
          if (envio === undefined || recepcion === undefined) return null;

          const x1 = xDe(envio.tiempo);
          const y1 = yDeProceso(envio.procesoId);
          const x2 = xDe(recepcion.tiempo);
          const y2 = yDeProceso(recepcion.procesoId);
          const dx = x2 - x1;
          const dy = y2 - y1;
          const largo = Math.sqrt(dx * dx + dy * dy);
          if (largo === 0) return null;
          const ux = dx / largo;
          const uy = dy / largo;
          const ini = { x: x1 + ux * RADIO, y: y1 + uy * RADIO };
          const fin = { x: x2 - ux * (RADIO + 2), y: y2 - uy * (RADIO + 2) };

          return (
            <g key={m.id} onClick={() => onClickMensaje(m.id)} className="mensaje">
              <line x1={ini.x} y1={ini.y} x2={fin.x} y2={fin.y} stroke="transparent" strokeWidth={12} />
              <line x1={ini.x} y1={ini.y} x2={fin.x} y2={fin.y} className="flecha" markerEnd="url(#flecha)" />
            </g>
          );
        })}

        {/* Eventos (el reloj va dentro del círculo) */}
        {escenario.eventos.map((ev) => {
          const x = xDe(ev.tiempo);
          const y = yDeProceso(ev.procesoId);
          const reloj = relojDe(relojes, ev.id);
          const esSel = seleccionado === ev.id;
          return (
            <g key={ev.id} onClick={() => onClickEvento(ev.id)} className="evento">
              <circle cx={x} cy={y} r={RADIO} className={esSel ? "circulo seleccionado" : "circulo"} />
              {reloj !== undefined && (
                <text x={x} y={y} textAnchor="middle" dominantBaseline="central" className="reloj">{reloj}</text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}