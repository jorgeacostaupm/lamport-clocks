import type { Escenario, Evento, RelojEvento } from "../model/tipos";
import { compararTiempo } from "./consultas";

function indiceDe(eventos: Evento[], eventoId: number): number {
  for (let i = 0; i < eventos.length; i++) {
    if (eventos[i].id === eventoId) {
      return i;
    }
  }
  return -1;
}

function relojDelAnterior(ordenados: Evento[], valores: number[], i: number): number{
  
  const procesoId = ordenados[i].procesoId;

    for(let j = i - 1; j >= 0; j--){
      if(ordenados[j].procesoId === procesoId){
        return valores[j];
      }
    }
    return 0;
}


function mayorRelojRecibido(escenario: Escenario, ordenados: Evento[], valores: number[], i:number): number{
  let mayor = 0;
    for(let m = 0; m < escenario.mensajes.length; m++){
      const mensaje = escenario.mensajes[m];
        if(mensaje.eventoRecepcionId === ordenados[i].id){
          const posicionEmisor = indiceDe(ordenados, mensaje.eventoEnvioId);
          if(posicionEmisor < 0 || posicionEmisor >= i){
            throw new Error("El escenario no es coherente: el mensaje " + mensaje.id + " no va hacia delante en el tiempo.");
          }
          if(valores[posicionEmisor] > mayor){
            mayor = valores[posicionEmisor];
          }
        }
    }
    return mayor;
}

export function calcularRelojes(escenario: Escenario): RelojEvento[]{

  const ordenados = escenario.eventos.slice();
  ordenados.sort(compararTiempo);

  const valores: number[] = [];
  for(let i = 0; i < ordenados.length; i++){
    let mayor = relojDelAnterior(ordenados, valores, i);
    const recibido = mayorRelojRecibido(escenario, ordenados, valores, i);
      if(recibido > mayor){
        mayor = recibido;
      }
      valores.push(mayor + 1);
  }

  const resultado: RelojEvento[] = [];
    for(let i = 0; i < ordenados.length; i++){
      resultado.push({eventoId: ordenados[i].id, reloj: valores[i]});
    }
    return resultado;
}

export function relojDe(relojes: RelojEvento[], eventoId: number): number | undefined{

  for(let i = 0; i < relojes.length; i++){
    if(relojes[i].eventoId === eventoId){
      return relojes[i].reloj;
    }
  }
  return undefined;
}