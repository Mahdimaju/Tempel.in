import { Suspense } from "react";
import { EditorWorkspace } from "@/components/EditorWorkspace";

async function EditorRouteLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EditorWorkspace keepsakeId={id} />;
}

export default function EditorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-desk flex items-center justify-center p-6 text-sm text-ink-secondary">
          Menyiapkan meja kerja editor...
        </div>
      }
    >
      <EditorRouteLoader params={params} />
    </Suspense>
  );
}
