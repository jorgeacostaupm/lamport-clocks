import type {Escenario, Mensaje} from "../model/tipos";
import {mensajePorId} from "./consultas";
import {errorMensaje} from "./validaciones";

export function anadirMensaje(escenario: Escenario, eventoEnvioId: number, eventoRecepcionId: number): Escenario{
    
    const error = errorMensaje(escenario, eventoEnvioId, eventoRecepcionId);
        if(error !== null){
            throw new Error(error);
        }

    const nuevo: Mensaje = {
        id: escenario.siguienteId,
        eventoEnvioId: eventoEnvioId,
        eventoRecepcionId: eventoRecepcionId
    };

    const mensajesNuevos = escenario.mensajes.slice();
    mensajesNuevos.push(nuevo);

    return{
        procesos: escenario.procesos,
        eventos: escenario.eventos,
        mensajes: mensajesNuevos,
        siguienteId: escenario.siguienteId + 1,
    };
}

export function eliminarMensaje(escenario: Escenario, mensajeId: number): Escenario{

    if(mensajePorId(escenario, mensajeId) === undefined){
        throw new Error("No existe el mensaje con id " + mensajeId + ".");
    }

    const mensajesRestantes: Mensajes[] = [];
    for(let i = 0; i < escenario.mensajes.length; i++){
        const mensaje = escenario.mensajes[i];
            if(mensaje.id !== mensajeId){
                mensajesRestantes.push(mensaje);
            }
    }

    return{
        procesos: escenario.procesos,
        eventos: escenario.eventos,
        mensajes: mensajesRestantes,
        siguienteId: escenario.siguienteId,
    };
}