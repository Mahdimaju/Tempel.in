import { Suspense } from "react";
import { ContributorForm } from "@/components/ContributorForm";

async function ContributorRouteLoader({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return <ContributorForm token={token} />;
}

export default function ContributePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-desk flex items-center justify-center p-6 text-sm text-ink-secondary">
          Membuka kartu pos kolaborasi...
        </div>
      }
    >
      <ContributorRouteLoader params={params} />
    </Suspense>
  );
}
