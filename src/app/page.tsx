import { PanoramaViewer } from "@/components/viewer/PanoramaViewer";
import { panoramaNodesById, startNodeId } from "@/features/tour/data";

export default function Home() {
  const initialNode = panoramaNodesById[startNodeId];

  return (
    <main className="flex flex-1 flex-col bg-[linear-gradient(180deg,#f8fafc_0%,#dbeafe_48%,#eff6ff_100%)] text-slate-950">
      <section className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-6 py-8 lg:px-10 lg:py-10">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:items-start">
          <div className="rounded-[2rem] bg-white/80 p-6 shadow-[0_30px_90px_rgba(15,23,42,0.12)] backdrop-blur">
            <p className="text-sm font-medium uppercase tracking-[0.28em] text-sky-700">
              VR360 Tour Seed
            </p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-950">
              Photo Sphere Viewer playground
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
                <dd className="mt-2 text-2xl font-semibold">3</dd>
              </div>
            </dl>
          </div>

          <div className="min-h-[32rem] rounded-[2rem] border border-white/60 bg-white/50 p-3 shadow-[0_30px_90px_rgba(15,23,42,0.12)] backdrop-blur">
            {initialNode ? (
              <PanoramaViewer
                node={initialNode}
                className="min-h-[30rem]"
                style={{ height: "min(72vh, 52rem)" }}
              />
            ) : (
              <div className="flex h-full min-h-[30rem] items-center justify-center rounded-[1.4rem] bg-slate-950 text-slate-50">
                Initial panorama node is missing.
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
