'use client';

import { useEffect, useState } from "react";

type CopyIframeButtonProps = {
  nodeId: string;
  variant?: "dark" | "light";
};

const RESET_STATUS_DELAY_MS = 2400;

async function copyText(text: string) {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "true");
  textarea.style.position = "absolute";
  textarea.style.left = "-9999px";
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  document.body.removeChild(textarea);
}

function createIframeMarkup(nodeId: string) {
  const url = new URL(window.location.pathname, window.location.origin);
  url.searchParams.set("embed", "1");
  url.searchParams.set("node", nodeId);

  return `<iframe src="${url.toString()}" title="VR360 ${nodeId}" width="100%" height="640" style="border:0;" loading="lazy" allowfullscreen></iframe>`;
}

export function CopyIframeButton({
  nodeId,
  variant = "dark",
}: CopyIframeButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");

  const isLight = variant === "light";
  const containerClassName = isLight
    ? "flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
    : "mt-4 flex flex-col gap-2";
  const buttonClassName = isLight
    ? "inline-flex min-h-12 items-center justify-center self-start rounded-2xl border border-sky-400 bg-[linear-gradient(135deg,#38bdf8_0%,#0284c7_100%)] px-5 py-3 text-sm font-semibold text-white shadow-[0_14px_30px_rgba(14,165,233,0.24)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_36px_rgba(14,165,233,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white sm:min-w-44"
    : "inline-flex items-center justify-center rounded-xl border border-sky-300 bg-sky-400 px-3 py-2 text-sm font-semibold text-slate-950 transition hover:bg-sky-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950";
  const hintClassName = isLight
    ? "text-sm leading-6 text-slate-600"
    : "text-xs leading-5 text-sky-100";
  const successClassName = isLight
    ? "text-xs font-semibold uppercase tracking-[0.18em] text-emerald-600"
    : "text-xs font-medium text-emerald-300";
  const errorClassName = isLight
    ? "text-xs font-semibold uppercase tracking-[0.18em] text-rose-600"
    : "text-xs font-medium text-rose-300";

  useEffect(() => {
    if (status === "idle") {
      return;
    }

    const timer = window.setTimeout(() => {
      setStatus("idle");
    }, RESET_STATUS_DELAY_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [status]);

  async function handleCopy() {
    try {
      await copyText(createIframeMarkup(nodeId));
      setStatus("copied");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className={containerClassName}>
      <div className="flex min-w-0 flex-col gap-1.5">
        {isLight ? (
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-sky-700">
            Embed Snippet
          </p>
        ) : null}
        <p className={hintClassName}>
          Copies a viewer-only embed for <span className="font-semibold text-slate-900">{nodeId}</span>.
        </p>
        {status === "copied" ? (
          <p className={successClassName}>Iframe copied.</p>
        ) : null}
        {status === "error" ? (
          <p className={errorClassName}>Could not copy the iframe snippet.</p>
        ) : null}
      </div>

      <button
        type="button"
        onClick={handleCopy}
        className={buttonClassName}
      >
        Copy iframe
      </button>
    </div>
  );
}
