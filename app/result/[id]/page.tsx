import { ResultPageClient } from "@/components/ResultPageClient";

export default async function ResultPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ResultPageClient id={id} />;
}
