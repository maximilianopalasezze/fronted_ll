/** Datos ficticios de entrenamientos. Únicamente MSW importa este catálogo. */
export const entrenamientos = [
  {id:'fuerza-total',titulo:'Fuerza total',categoria:'Fuerza',duracion:55,nivel:'Intermedio',emoji:'🏋️',color:'esmeralda',descripcion:'Una rutina completa para trabajar tren superior e inferior.',objetivo:'Desarrollar fuerza y técnica.'},
  {id:'cardio-activo',titulo:'Cardio activo',categoria:'Cardio',duracion:30,nivel:'Inicial',emoji:'🏃',color:'azul',descripcion:'Sesión de bajo impacto para mejorar tu resistencia.',objetivo:'Mejorar tu salud cardiovascular.'},
  {id:'piernas-gluteos',titulo:'Piernas y glúteos',categoria:'Fuerza',duracion:50,nivel:'Intermedio',emoji:'🦵',color:'violeta',descripcion:'Fortalece piernas y glúteos con movimientos controlados.',objetivo:'Fortalecer el tren inferior.'},
  {id:'movilidad',titulo:'Movilidad consciente',categoria:'Movilidad',duracion:20,nivel:'Inicial',emoji:'🧘',color:'arena',descripcion:'Estiramientos dinámicos y movilidad para sentirte mejor.',objetivo:'Mejorar la amplitud de movimiento.'},
  {id:'hiit-energia',titulo:'HIIT energía',categoria:'HIIT',duracion:25,nivel:'Avanzado',emoji:'⚡',color:'coral',descripcion:'Intervalos intensos con pausas de recuperación.',objetivo:'Potenciar tu condición física.'},
  {id:'core-estable',titulo:'Core estable',categoria:'Fuerza',duracion:35,nivel:'Inicial',emoji:'🎯',color:'cyan',descripcion:'Entrena abdomen y estabilidad con ejercicios progresivos.',objetivo:'Desarrollar control corporal.'}
];
const detalles={
  'fuerza-total':{calorias:340,ejercicios:[['Sentadilla con mancuerna','3 × 12','60 segundos'],['Remo con mancuerna','3 × 10','60 segundos'],['Press de hombros','3 × 12','45 segundos'],['Plancha frontal','3 × 30 segundos','30 segundos']]},
  'cardio-activo':{calorias:220,ejercicios:[['Marcha rápida','5 minutos','30 segundos'],['Step lateral','3 × 45 segundos','30 segundos'],['Caminata activa','15 minutos','60 segundos'],['Vuelta a la calma','5 minutos','Sin pausa']]},
  'piernas-gluteos':{calorias:310,ejercicios:[['Sentadilla goblet','4 × 10','75 segundos'],['Puente de glúteos','4 × 12','60 segundos'],['Zancadas alternas','3 × 10 por lado','60 segundos'],['Elevación de talones','3 × 15','45 segundos']]},
  'movilidad':{calorias:90,ejercicios:[['Círculos de hombros','2 × 12','15 segundos'],['Gato-vaca','3 × 8','20 segundos'],['Rotación de cadera','2 × 10 por lado','20 segundos'],['Movilidad de tobillos','2 × 12','15 segundos']]},
  'hiit-energia':{calorias:290,ejercicios:[['Jumping jacks','4 × 40 segundos','20 segundos'],['Sentadilla rápida','4 × 30 segundos','20 segundos'],['Escaladores','4 × 30 segundos','30 segundos'],['Pausa activa','3 × 60 segundos','30 segundos']]},
  'core-estable':{calorias:160,ejercicios:[['Dead bug','3 × 10 por lado','30 segundos'],['Bird dog','3 × 10 por lado','30 segundos'],['Plancha lateral','3 × 25 segundos','30 segundos'],['Puente abdominal','3 × 12','30 segundos']]}
};
/** Devuelve los ejercicios del entrenamiento solicitado para GraphQL. */
export function detalleEntrenamiento(id){
  const entrada=detalles[id];
  if(!entrada)return null;
  return {entrenamientoId:id,calorias:entrada.calorias,ejercicios:entrada.ejercicios.map(([nombre,repeticiones,descanso],i)=>({id:id+'-'+(i+1),nombre,repeticiones,descanso}))};
}
