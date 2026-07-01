"use client";

import dynamic from "next/dynamic";

// Cesium touches `window`, so it must only ever run on the client.
const Globe = dynamic(() => import("@/components/Globe"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <p className="text-sm tracking-widest text-zinc-500 uppercase">
        Loading globe…
      </p>
    </div>
  ),
});

export default function GlobeView() {
  return <Globe />;
}
