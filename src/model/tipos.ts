export interface Proceso {
  id: number;
  nombre: string;
}

export interface Evento {
  id: number;
  procesoId: number;
  tiempo: number;
}

export interface Mensaje {
  id: number;
  eventoEnvioId: number;
  eventoRecepcionId: number;
}

export interface Escenario {
  procesos: Proceso[];
  eventos: Evento[];
  mensajes: Mensaje[];
  siguienteId: number;
}

export interface RelojEvento{
  eventoId: number;
  reloj: number;
}