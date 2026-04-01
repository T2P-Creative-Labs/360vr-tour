import type { PanoramaNode } from "@/features/tour/types";

export function logPrefix(nodeId: string) {
  return `[PanoramaViewer:${nodeId}]`;
}

export function stringifyError(error: unknown) {
  if (error instanceof Error) {
    return `${error.name}: ${error.message}`;
  }

  return String(error);
}

async function probeUrl(url: string) {
  try {
    const headResponse = await fetch(url, {
      method: "HEAD",
      cache: "no-store",
    });

    if (headResponse.ok) {
      return {
        ok: true,
        status: headResponse.status,
        contentType: headResponse.headers.get("content-type"),
        contentLength: headResponse.headers.get("content-length"),
        method: "HEAD",
      };
    }
  } catch {
    // Some static servers do not respond to HEAD reliably. Fall back to GET.
  }

  const getResponse = await fetch(url, {
    method: "GET",
    cache: "no-store",
  });

  return {
    ok: getResponse.ok,
    status: getResponse.status,
    contentType: getResponse.headers.get("content-type"),
    contentLength: getResponse.headers.get("content-length"),
    method: "GET",
  };
}

export async function preflightPanoramaAssets(node: PanoramaNode) {
  const highestLevel = node.panorama.levels?.at(-1);
  const samples = [
    { label: "base", url: node.panorama.baseUrl },
    {
      label: "tile(0,0)",
      url: node.panorama.tilePathTemplate
        .replace("{level}", String(highestLevel?.width ?? node.panorama.width))
        .replace("{col}", "0")
        .replace("{row}", "0"),
    },
    {
      label: `tile(${(highestLevel?.cols ?? node.panorama.cols) - 1},${(highestLevel?.rows ?? node.panorama.rows) - 1})`,
      url: node.panorama.tilePathTemplate
        .replace("{level}", String(highestLevel?.width ?? node.panorama.width))
        .replace("{col}", String((highestLevel?.cols ?? node.panorama.cols) - 1))
        .replace("{row}", String((highestLevel?.rows ?? node.panorama.rows) - 1)),
    },
  ];

  const results = await Promise.all(
    samples.map(async (sample) => ({
      ...sample,
      result: await probeUrl(sample.url),
    })),
  );

  console.info(logPrefix(node.id), "preflight", {
    width: node.panorama.width,
    cols: node.panorama.cols,
    rows: node.panorama.rows,
    baseUrl: node.panorama.baseUrl,
    tilePathTemplate: node.panorama.tilePathTemplate,
    levels: node.panorama.levels,
    results,
  });

  const failedProbe = results.find((entry) => !entry.result.ok);

  if (failedProbe) {
    throw new Error(
      `Asset probe failed for ${failedProbe.label}: ${failedProbe.url} returned HTTP ${failedProbe.result.status}`,
    );
  }

  return results;
}
