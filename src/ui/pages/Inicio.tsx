import { Link } from "react-router-dom";

export default function Inicio() {
  return (
    <div className="pagina centrado">
      <h1>Relojes lógicos de Lamport</h1>
      <p className="subtitulo">Diseña y simula escenarios</p>
      <div className="fila">
        <Link to="/diseno" className="boton grande">Diseño</Link>
        <Link to="/guardar" className="boton grande">Guardar</Link>
      </div>
    </div>
  );
}