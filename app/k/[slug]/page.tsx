import { Suspense } from "react";
import { ViewerClient } from "@/components/ViewerClient";

async function ViewerRouteLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ViewerClient slug={slug} />;
}

export default function PublicKeepsakePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-dvh bg-[#1F1B18] flex items-center justify-center p-6">
          <div className="w-full max-w-[320px] rounded-xl bg-[#EAE2D6] text-ink p-8 text-center">
            <p className="font-typewriter text-sm">Mengembangkan foto...</p>
          </div>
        </div>
      }
    >
      <ViewerRouteLoader params={params} />
    </Suspense>
  );
}
