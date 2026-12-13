"use client";

import AtlasFrame from "./AtlasFrame";

const PREFIX = process.env.NEXT_PUBLIC_BASE_PATH || "";

/**
 * Atlas do Brasil em iframe, com links diretos por capítulo e passo (#c1-2)
 * e roteamento automático para a versão celular em telas estreitas (≤ 700 px).
 */
export default function BrasilFrame() {
  return (
    <AtlasFrame
      slug="brasil"
      title="Atlas Geopolítico do Brasil"
      desktopBase={`${PREFIX}/atlas-brasil/index.html`}
      mobileBase={`${PREFIX}/atlas-brasil-mobile/index.html`}
    />
  );
}
