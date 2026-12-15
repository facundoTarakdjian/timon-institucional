import { ALUMNOS } from "@/lib/data";
import RespuestasView from "@/components/RespuestasView";

export function generateStaticParams() { return ALUMNOS.map((a) => ({ id: a.id })); }

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <RespuestasView id={id} />;
}
