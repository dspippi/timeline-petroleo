"use client";

import AtlasFrame from "./AtlasFrame";

const PREFIX = process.env.NEXT_PUBLIC_BASE_PATH || "";

/**
 * Atlas dos Estados Unidos em iframe, com links diretos por capítulo e passo (#c1-2)
 * e roteamento automático para a versão celular em telas estreitas (≤ 700 px).
 */
export default function EuaFrame() {
  return (
    <AtlasFrame
      slug="eua"
      title="Atlas Geopolítico dos Estados Unidos"
      desktopBase={`${PREFIX}/atlas-eua/index.html`}
      mobileBase={`${PREFIX}/atlas-eua-mobile/index.html`}
    />
  );
}
