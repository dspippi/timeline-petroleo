"use client";

import AtlasFrame from "./AtlasFrame";

const PREFIX = process.env.NEXT_PUBLIC_BASE_PATH || "";

/**
 * Atlas Geopolítico Mundial Integrado (modo Explorar) em iframe.
 */
export default function MundoFrame() {
  return (
    <AtlasFrame
      slug="mundo"
      title="Atlas Geopolítico Mundial"
      desktopBase={`${PREFIX}/atlas-mundo/index.html`}
      forwardQuery
    />
  );
}
