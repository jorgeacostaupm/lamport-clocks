import { Link } from "react-router-dom";

export default function Guardar() {
  return (
    <div className="pagina centrado">
      <h1>Guardar</h1>
      <p className="subtitulo">Aquí podrás guardar y cargar tus diseños (próximamente).</p>
      <div className="fila">
        <Link to="/" className="boton">Inicio</Link>
        <Link to="/diseno" className="boton">Diseño</Link>
      </div>
    </div>
  );
}