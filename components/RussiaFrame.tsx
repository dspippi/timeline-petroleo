"use client";

import AtlasFrame from "./AtlasFrame";

const PREFIX = process.env.NEXT_PUBLIC_BASE_PATH || "";

/**
 * Atlas da Rússia em iframe, com links diretos por capítulo e passo (#c3-2)
 * e roteamento automático para a versão celular em telas estreitas (≤ 700 px).
 */
export default function RussiaFrame() {
  return (
    <AtlasFrame
      slug="russia"
      title="Atlas Geopolítico da Rússia"
      desktopBase={`${PREFIX}/atlas-russia/index.html`}
      mobileBase={`${PREFIX}/atlas-russia-mobile/index.html`}
    />
  );
}
