import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";
import type { Escenario } from "../model/tipos";

interface ValorContexto {
  escenario: Escenario | null;
  setEscenario: (escenario: Escenario | null) => void;
}

const Contexto = createContext<ValorContexto | null>(null);

// Guarda el escenario actual para que no se pierda al cambiar de pantalla
export function EscenarioProvider({ children }: { children: ReactNode }) {
  const [escenario, setEscenario] = useState<Escenario | null>(null);
  return (
    <Contexto.Provider value={{ escenario, setEscenario }}>
      {children}
    </Contexto.Provider>
  );
}

export function useEscenario(): ValorContexto {
  const valor = useContext(Contexto);
  if (valor === null) {
    throw new Error("useEscenario debe usarse dentro de EscenarioProvider");
  }
  return valor;
}