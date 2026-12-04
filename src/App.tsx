import { Routes, Route } from "react-router-dom";
import Inicio from "./ui/pages/Inicio";
import Diseno from "./ui/pages/Diseno";
import Guardar from "./ui/pages/Guardar";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Inicio />} />
      <Route path="/diseno" element={<Diseno />} />
      <Route path="/guardar" element={<Guardar />} />
    </Routes>
  );
}
