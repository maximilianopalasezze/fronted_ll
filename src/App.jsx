import { Navigate, Route, Routes } from 'react-router-dom';
import { PlanProvider } from './fitness/PlanContext.jsx';
import { Layout } from './fitness/components.jsx';
import { Catalogo, Detalle, Inicio, MiPlan, NoEncontrado } from './fitness/pages.jsx';
export default function App(){
  return <PlanProvider><Routes><Route element={<Layout/>}>
    <Route index element={<Inicio/>}/>
    <Route path="/entrenamientos" element={<Catalogo/>}/>
    <Route path="/entrenamientos/:id" element={<Detalle/>}/>
    <Route path="/mi-plan" element={<MiPlan/>}/>
    <Route path="/404" element={<NoEncontrado/>}/>
    <Route path="*" element={<Navigate to="/404" replace/>}/>
  </Route></Routes></PlanProvider>;
}
