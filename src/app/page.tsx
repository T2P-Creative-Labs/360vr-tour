import { CopyIframeButton } from "@/app/CopyIframeButton";
import { PanoramaViewer } from "@/components/viewer/PanoramaViewer";
import { panoramaNodes, panoramaNodesById, startNodeId } from "@/features/tour/data";

type HomeProps = {
  searchParams?: Promise<{
    embed?: string | string[];
    node?: string | string[];
  }>;
};

function getFirstQueryValue(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function Home({ searchParams }: HomeProps) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const requestedNodeId = getFirstQueryValue(resolvedSearchParams?.node);
  const isEmbed = getFirstQueryValue(resolvedSearchParams?.embed) === "1";
  const initialNode = requestedNodeId
    ? panoramaNodesById[requestedNodeId as keyof typeof panoramaNodesById] ??
      panoramaNodesById[startNodeId]
    : panoramaNodesById[startNodeId];

  if (isEmbed) {
    return initialNode ? (
      <main className="h-screen bg-slate-950">
        <PanoramaViewer
          node={initialNode}
          galleryNodes={panoramaNodes}
          className="h-screen min-h-screen"
          style={{ height: "100vh" }}
        />
      </main>
    ) : (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 p-6 text-slate-50">
        Initial panorama node is missing.
      </main>
    );
  }

  return (
    <main className="flex flex-1 flex-col bg-[linear-gradient(180deg,#f8fafc_0%,#dbeafe_48%,#eff6ff_100%)] text-slate-950">
      <section className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-6 py-8 lg:px-10 lg:py-10">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:items-start">
          <div className="flex flex-col gap-6">
            <div className="rounded-4xl bg-white/80 p-6 shadow-[0_30px_90px_rgba(15,23,42,0.12)] backdrop-blur">
              <p className="text-sm font-medium uppercase tracking-[0.28em] text-sky-700">
                VR360 Tour Seed
              </p>
              <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-950">
                ROX iPark Panorama Tour Demo
              </h1>
              <p className="mt-4 text-base leading-7 text-slate-600">
                The page is wired to the initial tour node and expects tiled
                panorama assets under <code>/public/tour</code> using the current
                data module path convention.
              </p>
              <dl className="mt-8 grid gap-4 text-sm text-slate-600 sm:grid-cols-2">
                <div className="rounded-2xl bg-slate-950 px-4 py-5 text-slate-50">
                  <dt className="text-xs uppercase tracking-[0.22em] text-sky-200">
                    Start node
                  </dt>
                  <dd className="mt-2 text-2xl font-semibold">{startNodeId}</dd>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-5">
                  <dt className="text-xs uppercase tracking-[0.22em] text-slate-500">
                    Available scenes
                  </dt>
                  <dd className="mt-2 text-2xl font-semibold">{panoramaNodes.length}</dd>
                </div>
              </dl>
            </div>

            <div className="rounded-[1.4rem] border border-white/70 bg-white/65 p-5 shadow-[0_18px_50px_rgba(15,23,42,0.08)] backdrop-blur">
              <CopyIframeButton nodeId={startNodeId} variant="light" />
            </div>
          </div>

          <div className="min-h-128 rounded-4xl border border-white/60 bg-white/50 p-3 shadow-[0_30px_90px_rgba(15,23,42,0.12)] backdrop-blur">
            {initialNode ? (
              <PanoramaViewer
                node={initialNode}
                galleryNodes={panoramaNodes}
                className="min-h-120"
                style={{ height: "min(72vh, 52rem)" }}
              />
            ) : (
              <div className="flex h-full min-h-120 items-center justify-center rounded-[1.4rem] bg-slate-950 text-slate-50">
                Initial panorama node is missing.
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
