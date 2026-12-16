export type KitItem = {
  id: string;
  nombre: string;
  cantidad: number;
  unidad?: string;
  fechaVencimiento?: string; // ISO
  notas?: string;
  avisado?: string; // fechaVencimiento para la que ya se mostró el aviso inmediato
};

export type Contacto = { id: string; nombre: string; telefono: string; relacion?: string };

// Rol: uno de los predefinidos (ROLES_PREDEFINIDOS) o texto libre.
export type Persona = { id: string; nombre: string; rol: string };

export type Plan = {
  id: string;
  nombreLugar: string;
  puntoEncuentro: string;
  rutaEvacuacion: string;
  numeroEmergencias: string;
  contactos: Contacto[];
  personas: Persona[];
  codigoGrupo?: string; // código compartido de «Cerca de mí»; los planes antiguos no lo tienen
};
