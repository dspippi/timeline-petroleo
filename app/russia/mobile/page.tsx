export const metadata = {
  title: "Atlas Geopolítico da Rússia (celular)",
};

export default function RussiaMobilePage() {
  return (
    <iframe
      src="/atlas-russia-mobile/index.html"
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        border: "none",
      }}
      title="Atlas geopolítico da Rússia, versão celular"
    />
  );
}
