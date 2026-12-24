const learning = {
  title: "Aprendizaje",
  items: ["Mis cursos", "Mi progreso", "Certificados", "Mis valoraciones"],
};

const teaching = {
  title: "Docencia",
  items: [
    "Cursos que imparto",
    "Módulos y lecciones",
    "Recursos",
    "Valoraciones",
  ],
};

const purchases = {
  title: "Facturación",
  items: ["Mis compras", "Mis suscripciones", "Historial comercial"],
};

const panels = {
  user: { label: "Estudiante", groups: [learning, purchases] },
  teacher: { label: "Docente", groups: [teaching, purchases] },
  admin: {
    label: "Administrador",
    groups: [
      {
        title: "Administración",
        items: ["Panel general", "Usuarios", "Cursos", "Categorías"],
      },
      {
        title: "Ventas",
        items: ["Planes", "Suscripciones", "Compras y pagos", "Reportes"],
      },
      { title: "Control", items: ["Auditoría"] },
    ],
  },
};

export function getPanel(role?: string | null) {
  if (role === "admin" || role === "teacher") return panels[role];
  return panels.user;
}
