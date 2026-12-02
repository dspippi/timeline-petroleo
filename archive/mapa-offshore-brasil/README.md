# Mapa Offshore Brasil (arquivado)

Os arquivos do Mapa Offshore Brasil (`app/mapaplataformas`, `public/world-oil-map` e `public/data`) foram movidos para esta pasta de arquivo fora das rotas públicas (`app/`) e fora dos arquivos estáticos servidos (`public/`).

Como resultado, a rota `/mapaplataformas` e seus ativos estáticos retornam `404` e não ficam acessíveis na aplicação publicada.
