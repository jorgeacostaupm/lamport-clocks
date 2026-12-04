import type { Escenario, Evento, Mensaje} from "../model/tipos";
import { eventoPorId} from "./consultas";
import { errorMoverEventoAproceso, errorNuevoEvento } from "./validaciones";

export function anadirEvento(escenario: Escenario, procesoId:number, tiempo:number): Escenario{

    const error = errorNuevoEvento(escenario,procesoId,tiempo);
        if(error !== null){
            throw new Error(error);
        }

    const nuevo: Evento = {
        id: escenario.siguienteId,
        procesoId: procesoId,
        tiempo: tiempo,
    };

    const eventosNuevos = escenario.eventos.slice();
    eventosNuevos.push(nuevo);

    return {
        procesos: escenario.procesos,
        eventos: eventosNuevos,
        mensajes: escenario.mensajes,
        siguienteId: escenario.siguienteId + 1,
    };
}

//Elimina el evento y los mensajes asociados
export function eliminarEvento(escenario: Escenario, eventoId: number): Escenario {

    if(eventoPorId(escenario, eventoId) === undefined){
        throw new Error("No existe el evento con id" + eventoId + ".");
    }
    
    const eventosRestantes: Evento[] = [];
    for(let i = 0; i < escenario.eventos.length; i++){
        const evento = escenario.eventos[i];
            if(evento.id !== eventoId){
                eventosRestantes.push(evento)
            }
    }

    const mensajesRestantes: Mensaje[] = [];
    for(let i = 0; i < escenario.mensajes.length; i++){
        const mensaje = escenario.mensajes[i];
            if(mensaje.eventoEnvioId !== eventoId && mensaje.eventoRecepcionId !== eventoId){
                mensajesRestantes.push(mensaje);
            }
    }

    return {
        procesos: escenario.procesos,
        eventos: eventosRestantes,
        mensajes: mensajesRestantes,
        siguienteId: escenario.siguienteId,
    };
}

export function moverEvento(escenario: Escenario, eventoId: number, nuevoTiempo: number): Escenario{

    const evento = eventoPorId(escenario, eventoId);
        if(evento === undefined){
            throw new Error("No existe el evento con id "+ eventoId + ".");
        }
        return MoverEventoAproceso(escenario, eventoId, nuevoTiempo, evento.procesoId);
}

export function MoverEventoAproceso(escenario: Escenario, eventoId: number, nuevoTiempo: number, destinoId: number): Escenario{

    const error = errorMoverEventoAproceso(escenario,eventoId,nuevoTiempo,destinoId);
        if(error !== null){
            throw new Error(error);
        }

    const eventosNuevos: Evento[] = [];
    for(let i = 0; i < escenario.eventos.length; i++){
        const evento = escenario.eventos[i];
        if(evento.id === eventoId){
            eventosNuevos.push({id: eventoId, procesoId: destinoId, tiempo: nuevoTiempo});
        }
        else{
            eventosNuevos.push(evento);
        }
    }

    return{
        procesos: escenario.procesos,
        eventos: eventosNuevos,
        mensajes: escenario.mensajes,
        siguienteId: escenario.siguienteId,
    };
}