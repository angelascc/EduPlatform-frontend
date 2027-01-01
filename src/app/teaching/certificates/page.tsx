import { TeacherCertificates } from "@/components/teaching/TeacherCertificates";

export const metadata = {
  title: "Certificados | Panel docente",
  robots: { index: false },
};

export default function Page() {
  return <TeacherCertificates />;
}
