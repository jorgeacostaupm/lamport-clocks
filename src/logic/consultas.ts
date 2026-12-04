import type {Escenario, Evento, Proceso, Mensaje} from "../model/tipos"
import { ID_NULO } from "../model/constantes";

export function compararTiempo(a: Evento, b: Evento): number{
    return a.tiempo - b.tiempo;
}


export function procesoPorId(escenario: Escenario, procesoId: number): Proceso | undefined{
    for(let i = 0; i < escenario.procesos.length; i++){
        const proceso = escenario.procesos[i];
            if(proceso.id === procesoId){
                return proceso;
            }
    }
    return undefined;
}

export function eventoPorId(escenario: Escenario, eventoId: number): Evento | undefined{
    for(let i = 0; i < escenario.eventos.length; i++){
        const evento = escenario.eventos[i];
            if(evento.id === eventoId){
                return evento;
            }
    }
    return undefined;
}

export function mensajePorId(escenario: Escenario, mensajeId: number): Mensaje | undefined{
    for(let i = 0; i < escenario.mensajes.length; i++){
        const mensaje = escenario.mensajes[i];
            if(mensaje.id === mensajeId){
                return mensaje;
            }
    }
    return undefined;
}

export function eventosDeProceso(escenario: Escenario, procesoId: number): Evento[]{
    const eventos: Evento[] = [];
        for(let i = 0; i < escenario.eventos.length; i++){
            const evento = escenario.eventos[i];
                if(evento.procesoId === procesoId){
                    eventos.push(evento);
                }
        }
    return eventos.sort(compararTiempo);
}

export function hayEvento(escenario: Escenario, procesoId: number, tiempo: number): boolean{
    return hayEventoSalvo(escenario, procesoId, tiempo, ID_NULO);
}

//Comprueba si hay un evento en un proceso en un determinado tiempo sin contar el que se le pasa
export function hayEventoSalvo(escenario: Escenario, procesoId: number, tiempo: number, ignorarEventoId: number): boolean{
    for(let i = 0; i < escenario.eventos.length; i++){
        const evento = escenario.eventos[i];
            if(evento.id != ignorarEventoId && evento.procesoId === procesoId && evento.tiempo === tiempo){
                return true;
            }
    }
    return false;
}

//Comprueba si ya existe un mensaje de este eveto de envío a este de recepción
export function existeMensaje(escenario: Escenario, eventoEnvioId: number, eventoRecepcionId: number): boolean{
    for(let i = 0; i < escenario.mensajes.length; i++){
        const mensaje = escenario.mensajes[i];
            if(mensaje.eventoEnvioId === eventoEnvioId && mensaje.eventoRecepcionId === eventoRecepcionId){
                return true;
            }
    }
    return false;
}
