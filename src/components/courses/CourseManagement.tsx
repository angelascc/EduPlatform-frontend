"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { authClient } from "@/services/auth-client";
import { managementRole, type Category } from "@/lib/courses";
import { useCollection } from "@/hooks/useCollection";
import { CollectionState } from "@/components/ui/CollectionState";
import { EditCourseForm } from "@/components/form/EditCourseForm";

export function CourseManagement() {
  const { data, isPending, error } = authClient.useSession();
  const user = data?.user;
  const role = managementRole(user);
  const back = role === "teacher" ? "/teaching/courses" : "/admin?view=courses";
  return (
    <main className="mx-auto w-[88%] max-w-4xl flex-1 py-10">
      <Link className="font-semibold text-brand hover:underline" href={back}>
        <ArrowLeft
          aria-hidden="true"
          className="inline size-4 align-text-bottom"
        />{" "}
        Volver a cursos
      </Link>
      <h1 className="mt-5 mb-7 text-3xl font-bold">Crear curso</h1>
      {isPending ? (
        <p role="status">Comprobando sesión…</p>
      ) : error ? (
        <p role="alert">No pudimos comprobar tu sesión.</p>
      ) : !user ? (
        <Link href="/login" className="text-brand hover:underline">
          Inicia sesión para gestionar cursos
        </Link>
      ) : !role ? (
        <p role="alert">No tienes permiso para editar cursos.</p>
      ) : (
        <NewCourse key={user.id} back={back} />
      )}
    </main>
  );
}

function NewCourse({ back }: { back: string }) {
  const categories = useCollection<Category>("categories");
  if (!categories.items) return <CollectionState state={categories} />;
  return (
    <EditCourseForm back={back} initial={null} categories={categories.items} />
  );
}
