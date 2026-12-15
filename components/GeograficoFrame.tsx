"use client";

import AtlasFrame from "./AtlasFrame";

const PREFIX = process.env.NEXT_PUBLIC_BASE_PATH || "";

/**
 * Atlas Geográfico Mundial (Relevo, Topologia e Fronteiras Históricas) em iframe.
 */
export default function GeograficoFrame() {
  return (
    <AtlasFrame
      slug="geografico"
      title="Atlas Geográfico Mundial"
      desktopBase={`${PREFIX}/atlas-geografico/index.html`}
      forwardQuery
    />
  );
}
