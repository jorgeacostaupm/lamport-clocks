import {MIN_PROCESOS, MAX_PROCESOS, TIEMPO_MINIMO, TIEMPO_MAXIMO} from "../model/constantes";
import {procesoPorId, eventoPorId, existeMensaje, hayEvento, hayEventoSalvo} from "./consultas"
import type { Escenario } from "../model/tipos"

export function errorNumProcesos(numero:number): string | null {
    if(!Number.isInteger(numero)){
        return "El número de procesos debe ser un entero.";
    }
    if(numero < MIN_PROCESOS || numero > MAX_PROCESOS){
        return ("El número de procesos debe estar entre " + MIN_PROCESOS + " y " + MAX_PROCESOS + ".");
    }
    return null;
}

export function errorTiempo(tiempo: number): string | null{
    if(!Number.isInteger(tiempo)){
        return "El tiempo debe ser un entero.";
    }
    if(tiempo < TIEMPO_MINIMO || tiempo > TIEMPO_MAXIMO){
        return("El tiempo debe estar entre " + TIEMPO_MINIMO + " y " + TIEMPO_MAXIMO + ".");
    }
    return null;
}

export function errorNuevoEvento(escenario: Escenario, procesoId: number, tiempo: number): string | null {
    if(procesoPorId(escenario,procesoId) === undefined){
        return "No existe el proceso con id" + procesoId + ".";
    }
    const errorDeTiempo = errorTiempo(tiempo);
    if(errorDeTiempo != null){
        return errorDeTiempo;
    }
    if(hayEvento(escenario,procesoId,tiempo)){
        return "Ya hay un evento de ese proceso en el tiempo " + tiempo + ".";
    }
    return null;
}

export function errorMoverEvento(escenario: Escenario, eventoId: number, nuevoTiempo: number): string | null {
    const evento = eventoPorId(escenario, eventoId);
        if(evento === undefined){
            return ("No existe el evento con id " + eventoId + ".");
        }
        return errorMoverEventoAproceso(escenario, eventoId, nuevoTiempo, evento.procesoId);
}

export function errorMoverEventoAproceso(escenario: Escenario, eventoId: number, nuevoTiempo: number, destinoId: number): string | null {
    if(eventoPorId(escenario, eventoId) === undefined){
        return "No existe el evento con id" + eventoId + ".";
    }

    if(procesoPorId(escenario, destinoId) === undefined){
        return "No existe el proceso con id" + destinoId + ".";
    }

    const errorDeTiempo = errorTiempo(nuevoTiempo);
        if(errorDeTiempo != null){
            return errorDeTiempo;
        }

    if(hayEventoSalvo(escenario, destinoId, nuevoTiempo, eventoId)){
        return "Ya hay un evento de ese proceso en el tiempo " +  nuevoTiempo + ".";
    }

    for(let i = 0; i < escenario.mensajes.length; i++){
        const mensaje = escenario.mensajes[i];
            if(mensaje.eventoEnvioId === eventoId){
                const receptor = eventoPorId(escenario, mensaje.eventoRecepcionId);
                    if(receptor != undefined){
                        if(receptor.procesoId === destinoId){
                            return "El evento tiene un mensaje con otro evento del proceso de destino.";
                        }
                        if(nuevoTiempo >= receptor.tiempo){
                            return "El evento no puede quedar en o después de la recepción de un mensaje que envía.";
                        }
                    }
            }
            else if(mensaje.eventoRecepcionId === eventoId){
                const emisor = eventoPorId(escenario, mensaje.eventoEnvioId);
                    if(emisor != undefined){
                        if(emisor.procesoId === destinoId){
                            return "El evento tiene un mensaje con otro evento del proceso de destino.";
                        }
                        if(nuevoTiempo <= emisor.tiempo){
                            return "El evento no puede quedar en o antes del envío de un mensaje que recibe.";
                        }
                    }
            }
    }
    return null;
}

export function errorMensaje(escenario: Escenario, eventoEnvioId: number, eventoRecepcionId: number): string | null{
    const envio = eventoPorId(escenario, eventoEnvioId);
    if(envio === undefined){
        return "No existe el evento de envío con id " + eventoEnvioId + ".";
    }

    const recepcion = eventoPorId(escenario, eventoRecepcionId);
    if(recepcion === undefined){
        return "No existe el evento de recepción con id" + eventoRecepcionId + ".";
    }

    if(eventoEnvioId === eventoRecepcionId){
        return "Un evento no puede enviarse un mensaje a sí mismo.";
    }
    if(envio.procesoId === recepcion.procesoId){
        return "El envío y la recepción deben estar en procesos distintos.";
    }
    if(envio.tiempo >= recepcion.tiempo){
        return "El mensaje debe ir hacia delante en el tiempo, el envío debe ocurrir antes de la recepción.";
    }
    if(existeMensaje(escenario, eventoEnvioId, eventoRecepcionId)){
        return "Ya existe un mensaje entre estos 2 eventos.";
    }
    return null;
}
