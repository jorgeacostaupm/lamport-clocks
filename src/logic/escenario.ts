import type {Escenario, Evento, Mensaje, Proceso} from "../model/tipos";
import {MIN_PROCESOS, MAX_PROCESOS, PRIMER_ID} from "../model/constantes";
import {errorNumProcesos} from "./validaciones";
import {procesoPorId} from "./consultas";


function contiene(ids: number[], id: number): boolean{
    for(let i = 0; i < ids.length; i++){
        if(ids[i] === id){
            return true;
        }
    }
    return false;
}

function renombrarProcesos(procesos: Proceso[]): Proceso[]{
    const resultado: Proceso[] = [];
        for(let i = 0; i < procesos.length; i++){
            resultado.push({ id: procesos[i].id, nombre: "P" + (i + 1)});
        }
        return resultado;
}

export function crearEscenario(numeroProcesos: number): Escenario{

    const error = errorNumProcesos(numeroProcesos);
    if(error != null){
        throw new Error(error);
    }

    const procesos: Proceso[] = [];
        for(let i = 0; i < numeroProcesos; i++){
            procesos.push({id: (PRIMER_ID + i), nombre: "P" + (i+1)});
        }

    return{
        procesos: procesos,
        eventos: [],
        mensajes: [],
        siguienteId: PRIMER_ID + numeroProcesos,
    };
}

export function anadirProceso(escenario: Escenario): Escenario{

    if(escenario.procesos.length >= MAX_PROCESOS){
        throw new Error("No se pueden tener más de " + MAX_PROCESOS + " procesos");
    }

    const nuevo: Proceso = {
        id: escenario.siguienteId,
        nombre: "P" + (escenario.procesos.length + 1),
    };

    //copia de la lista
    const procesosNuevos = escenario.procesos.slice(); 
    procesosNuevos.push(nuevo);

    return{
        procesos: procesosNuevos,
        eventos: escenario.eventos,
        mensajes: escenario.mensajes,
        siguienteId: escenario.siguienteId + 1,
    };
}

export function eliminarProceso(escenario: Escenario, procesoId: number): Escenario{
    
    if(procesoPorId(escenario, procesoId) === undefined){
        throw new Error("No existe el proceso con id " + procesoId + ".");
    }

    if(escenario.procesos.length <= MIN_PROCESOS){
        throw new Error("Se necesitan al menos " + MIN_PROCESOS + " procesos.");
    }

    const procesosRestantes: Proceso[] = [];
    for (let i = 0; i < escenario.procesos.length; i++){
        const proceso = escenario.procesos[i];
            if(proceso.id !== procesoId){
                procesosRestantes.push(proceso);
            }
    }

    const idsEventosEliminados: number[] = [];
    const eventosRestantes: Evento[] = [];
    for(let i = 0; i < escenario.eventos.length; i++){
        const evento = escenario.eventos[i];
            if(evento.procesoId === procesoId){
                idsEventosEliminados.push(evento.id);
            }
            else{
                eventosRestantes.push(evento);
            }
    }

    const mensajesRestantes: Mensaje[] = [];
    for(let i = 0; i < escenario.mensajes.length; i++){
        const mensaje = escenario.mensajes[i];
        const tocaEliminado = (contiene(idsEventosEliminados, mensaje.eventoEnvioId) || contiene(idsEventosEliminados, mensaje.eventoRecepcionId));
            if(!tocaEliminado){
                mensajesRestantes.push(mensaje);
            }
    }

    return {
        procesos: renombrarProcesos(procesosRestantes),
        eventos: eventosRestantes,
        mensajes: mensajesRestantes,
        siguienteId: escenario.siguienteId,
    };
}
