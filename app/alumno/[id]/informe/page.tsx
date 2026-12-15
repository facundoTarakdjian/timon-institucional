import { ALUMNOS } from "@/lib/data";
import InformeView from "@/components/InformeView";

export function generateStaticParams() { return ALUMNOS.map((a) => ({ id: a.id })); }

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <InformeView id={id} />;
}
