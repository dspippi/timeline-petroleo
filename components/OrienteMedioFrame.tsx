"use client";

import AtlasFrame from "./AtlasFrame";

const PREFIX = process.env.NEXT_PUBLIC_BASE_PATH || "";

/**
 * Atlas do Oriente Médio em iframe; repassa o país em foco e o ano (?pais=ir&ano=1979),
 * sincroniza hash e roteia para a versão celular em telas estreitas (≤ 700 px).
 */
export default function OrienteMedioFrame() {
  return (
    <AtlasFrame
      slug="oriente-medio"
      title="Atlas Geopolítico do Oriente Médio"
      desktopBase={`${PREFIX}/atlas-oriente-medio/index.html`}
      mobileBase={`${PREFIX}/atlas-oriente-medio-mobile/index.html`}
      forwardQuery={true}
    />
  );
}
