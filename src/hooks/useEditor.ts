import { createContext, useContext } from "react";
import type { Course } from "@/lib/courses";
type Editor = {
  course: Course;
  setCourse: (course: Course) => void;
  back: string;
};
export const EditorContext = createContext<Editor | null>(null);

export function useEditor() {
  const editor = useContext(EditorContext);
  if (!editor) throw new Error("Se requiere el editor del curso.");
  return editor;
}
