# Integração bíblica — PostgreSQL e JSON
Pesquisa e coleta: 25/12/2026. Projeto: feed de leitura integral, leitor, busca, marcações e anotações.

## Instalação
1. Descompacte o pacote. Requer PostgreSQL 14+ e `psql` (UTF-8). Não requer extensão, token ou conexão externa para importar.
2. Em um banco de desenvolvimento vazio (evite executar como superusuário):
   ```sh
   psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f schema.sql -f importar.sql
   ```
3. Veja `data/manifesto.json`, `catalogos/` e `licencas/`. JSON contém metadados, livros e os versículos; SQL contém os mesmos registros em COPY CSV e não depende dos JSONs. O SQL aborta se houver edição de hash diferente com o mesmo código; uma atualização de edição deve ter novo identificador e mapeamento revisado.
4. Para regenerar: `python -m pip install pysword==0.2.8` e `python gerar.py` (downloads de fontes autorizadas). O gerador valida contagem de capítulos, referências e hash publicado de ALM1911. Os arquivos VPL dos três primeiros vêm do eBible.org, não de uma API protegida. O arquivo NVA é módulo CrossWire oficial. Não use a chave API.Bible no frontend.

## Fontes e licenças
- **BL** — Bíblia Livre. Arquivo VPL 2026-11-28 declara CC BY 3.0 Brasil; a página histórica e a Midvash declaram BY 4.0. Para este arquivo, use a licença contida no próprio download (3.0 BR), inclua autor e data, e anote a discrepância. Atribuição obrigatória em ambos os casos. Não é domínio público só porque a base de Almeida é de 1819.
- **BPM** — Bíblia Portuguesa Mundial, domínio público; a fonte a identifica como rascunho ainda revisado. Preservados 66 livros canônicos e 15 adicionais. Não confundir com uma edição católica específica. Crédito de procedência recomendado.
- **ONBV** — Biblica® Open Nova Bíblia Viva™, copyright 2007/2010 Biblica, Inc. CC BY-SA 4.0. Use o título e crédito do manifesto e da página original, sem mudar o texto, preserve a licença e declare quaisquer adaptações. A marca registrada não licencia logotipo nem endosso.
- **ALM1911** — edição de 1911 de Almeida Revista e Corrigida, publicada como domínio público; conferido SHA-256 do release v1.0.0. Crédito da digitalização recomendado. A data 1911-01-01 no banco é convenção para uma edição de ano conhecido, não dia de publicação verificado; não é a ARC atual.
- **NVA** — Nova Versão de Acesso Livre, CC BY-SA 4.0 (CrossWire PorNVA 1.0, 2024-06-10); baseada na Unlocked Literal Bible. Preserve atribuição e licença. O módulo vem de CrossWire, não de um download direto da página do projeto. O arquivo de configuração é incluído.

Para todos: apresente a sigla no feed e na leitura e o crédito completo ao lado ou ao fim da passagem (também em uma página de créditos e no export/offline). Aplique a licença aos dados derivados da tradução, sem impor DRM ou restrições adicionais sobre o conteúdo CC BY-SA. A separação do código do app e do corpus mantém as licenças identificáveis; o copyleft da tradução não implica automaticamente abrir o código independente do aplicativo. Não altere textos por IA: explicações devem ter identificação e armazenamento independentes. Não reutilize imagens/áudios/notas sem verificar licenças próprias.

## 4 APIs: levantamento e decisão

### AO Lab — https://bible.helloao.org/docs/pt/
Catálogo JSON com filtro `language == 'por'`: cinco edições, confirmado em 25/12: `por_blj` (BL, 66 livros), `por_bsl` (BPM, 66 + 15 extras), `por_onbv` (ONBV, 66), `por_blt` (BLT/BLPT, 27), `por_tft` (TFT, 27). O MIT refere-se ao código, não aos direitos individuais. A API permite downloads, cache e uso comercial conforme licença de cada texto. Exemplo: `GET /api/por_onbv/books.json` (200, 66 livros). `GET /api/por_onbv/complete.simple.json` entrega uma edição inteira, exemplo documentado, não usado para importar neste pacote. `GET /api/{id}/{book}/{chapter}.json` entrega capítulo; IDs SIL/UBS. Sem chave e sem limite publicado. Referências: https://bible.helloao.org/docs/terms.html e https://bible.helloao.org/docs/pt/reference/translations/simplified/.

### Midvash — https://api.midvash.com/docs
Catálogo completo consultado e filtro `language` começando por pt: sete traduções, sendo cinco integrais (BL, BPM, ONBV, NVA, ALM1911) e duas NT (BLPT, TFT). A documentação distingue site de leitura (com versões comerciais) da API pública aberta. `GET /v1/versions?language=pt-br` retornou 200 e sete versões. `GET /v1/nva/john/3` retornou 200, versão nva, 36 versos. `GET /v1/nvi/john/3` devolveu 200 **mas versão onbv** com `meta.versionNotice`; nunca rotular o retorno como NVI. Verifique `data.version === slug` e crédito da resposta. `GET /v1/passages` para lotes; ETag e cache imutável. Os termos pedem contato para uso pesado, por isso não foi realizado download de milhares de capítulos. Fonte: https://midvash.com/pt-br/termos e https://api.midvash.com/pt-br.

### A Bíblia Digital — https://abibliadigital.api.br/
`GET /api/versions` retornou 200, 26 códigos (snapshot incluído). Português: AA, ACF, ALM1911, AS21, BLIVRE, MENS, NTLH, NVI, NVT, OL. MENS tem apenas 13.055 registros, claramente não tratar como Bíblia integral sem examinar escopo. `pr` não é português: a consulta de Gênesis 1:1 (HTTP 200) retornou texto em finlandês. Excluído da lista. `GET /api/verses/alm1911/gn/1` retornou 200, 31 versos. Endpoints consultados sem autenticação, mas não se presume ausência de quotas nos demais. A disponibilidade de uma tradução não autoriza redistribuição comercial. ALM1911 e BL foram obtidas de fontes licenciadas independentes. Não importar AA, ACF, AS21, MENS, NTLH, NVI, NVT, OL sem autorização do titular para o uso pretendido.

### API.Bible — https://api.bible/bibles
O filtro público `https://api.bible/bibles?language=Portuguese` retornou HTTP 200 e 10 entradas (snapshot em JSON): ARA, ARC, RC69, NAA, NTLH, TB (Standard), PtNVI (Unique), BLT, ONBV, TfTP (Open Access). Outras páginas indexadas do próprio catálogo mencionam NVT (Standard), mzNVI (Unique), que não apareceram no filtro ao vivo; confirme com o provedor. Pode haver outras edições/áudios, variações de cânon, disponibilidade por conta e região; catálogo autenticado não consultado: `GET https://api.scripture.api.bible/v1/bibles?language=por` retornou 401 sem chave. A lista de 10 itens é o resultado do filtro público ao vivo, não um inventário integral autenticado. Não extrair texto protegido. Starter: 5.000 requisições/mês e não comercial; Pro a partir de US$29/mês, 150.000 chamadas e possíveis taxas por Bíblia protegida. Cache deve ser renovado em até 30 dias (recomendado 14), e autorização de exibição não equivale a redistribuir a Bíblia inteira como corpus. Unique License negociada com titular. Confirmar disponibilidade comercial de NVI diretamente com Biblica; o Help Center informa que uso comercial da NIV não está disponível (não presumir que a NVI em português esteja incluída nessa regra ou disponível). Fontes: https://docs.api.bible/quick-start/create-your-account/ ; https://care.api.bible/article/401-caching-content ; https://care.api.bible/article/378-comparing-api-bible-plans ; https://care.api.bible/article/382-which-bible-versions-are-available.

## Estrutura de dados e interface
- `translation`: licença, título, crédito, fonte, hash e expectativa de contagem; `book`: referência estável SIL/UBS e cânon; `edition_book`: ordem de cada edição; `verse`: posição no feed, intervalo do verso e corpo textual.
- A chave é edição + livro + capítulo + verso inicial. Não supor correspondência um a um de versos entre edições: compare intervalos e trate diferenças de versificação (Salmos, Joel, versos omitidos/mesclados etc.). Consulte versão e fonte de cada passagem; mantenha anotações na edição original. Campos vazios são registros da própria fonte, não completar de memória ou de outra tradução.
- `read_progress` por usuário e referência; `annotation` por referência e edição. UUID é fornecido pelo sistema de autenticação. Implemente RLS (ou somente acesso backend com filtro de usuário autenticado) e política de exportação, exclusão e sincronização. Não exponha tabelas pessoais diretamente; este pacote não configura login/RLS.
- Feed por cursor, não OFFSET; renderizar cada capítulo ou blocos de 3–8 versos, crédito sempre visível, sem alterar a ordem da edição. Filtro padrão pelos 66 livros, opção de livros adicionais para BPM. Salvar leitura quando card entrar em foco por tempo significativo.

### Exemplos SQL
```sql
-- feed por cursor; usar bind parameters no backend
SELECT v.*, t.title,t.credit FROM bible.verse v JOIN bible.translation t ON t.code=v.translation_code
JOIN bible.book b ON b.code=v.book_code
WHERE v.translation_code=$1 AND v.position>$2 AND b.section <> 'EXTRA'
ORDER BY v.position LIMIT 25;
-- capítulo
SELECT * FROM bible.verse WHERE translation_code=$1 AND book_code=$2 AND chapter=$3 ORDER BY verse_start;
-- busca por palavra em português
SELECT * FROM bible.verse WHERE translation_code=$1
AND to_tsvector('portuguese',body) @@ websearch_to_tsquery('portuguese',$2) ORDER BY position LIMIT 50;
-- comparação por intervalo; confirmar equivalência de versificação
SELECT * FROM bible.verse WHERE book_code=$1 AND chapter=$2 AND verse_start <= $3 AND verse_end >= $3;
-- progresso nos 66 livros (contagem de registros, não de versos teóricos)
SELECT round(100.0*count(p.user_id)/NULLIF(count(*),0),2) AS percent_read
FROM bible.verse v JOIN bible.book b ON b.code=v.book_code
LEFT JOIN bible.read_progress p ON p.translation_code=v.translation_code AND p.book_code=v.book_code AND p.chapter=v.chapter AND p.verse_start=v.verse_start AND p.user_id=$1
WHERE v.translation_code=$2 AND b.section <> 'EXTRA' AND v.body <> '';
```

## Validação e limites
O script de validação conferiu chaves únicas, intervalos e contagem de livros/capítulos/linhas em cada JSON. Não há servidor PostgreSQL instalado no ambiente; o SQL não foi executado em um banco real. A sintaxe foi analisada pelo pglast; os registros COPY foram comparados integralmente aos JSONs. Execute em homologação. A base entrega texto simples, não fac-símiles, notas de rodapé, áudio ou layout editorial. BL, BPM e ONBV foram importados do VPL; ALM1911 da edição digital publicada; NVA do módulo CrossWire, com marcação OSIS removida. Não existe comprovação de equivalência palavra por palavra entre os provedores; cada edição e fonte devem ser mantidas separadas. O catálogo de API.Bible permanece parcial sem credenciais.

