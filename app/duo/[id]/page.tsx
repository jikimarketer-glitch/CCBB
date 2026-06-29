import { DuoCasePageClient } from "@/components/DuoCasePageClient";

export default async function DuoCasePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DuoCasePageClient id={id} />;
}
