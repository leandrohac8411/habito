# Hábito Novo — Firebase MVP 0.2.0

Aplicativo web mobile-first (PWA), com as telas da versão inicial: feed sequencial, explorar, pesquisa, Bíblia convencional, notas e marcações, salvos, perfil e ajustes.

## Testar no computador (Windows/macOS/Linux)

Requer Node.js 20 ou superior. Extraia o ZIP e entre na pasta `habito-novo-firebase` pelo terminal.

```sh
npm start
```

Abra http://localhost:3000 (ou a URL impressa no terminal). O modo visitante funciona sem conta Firebase, sem PostgreSQL e sem instalar dependências. `npm test` valida o corpus e operações centrais.

## Publicar no Firebase

1. Crie um projeto em https://console.firebase.google.com/ e registre um aplicativo Web.
2. Copie o objeto público de configuração Web para `public/firebase-config.js`. Não insira chaves privadas ou credenciais de serviço.
3. Em Authentication, habilite Google e confira os domínios autorizados (inclua localhost para testes, se necessário). Apple é opcional: exige configuração no provedor Apple e Firebase; só então altere `enableApple` para true.
4. Crie Cloud Firestore em modo de produção. Não use regras abertas.
5. Instale o Firebase CLI e publique apontando explicitamente para o ID do seu projeto:

```sh
npm install -g firebase-tools
firebase login
firebase deploy --project SEU_PROJECT_ID --only hosting,firestore
```

As regras e índices incluídos serão implantados junto com o Hosting. Use um projeto dedicado ao aplicativo para não substituir regras de outro sistema. Teste login, logout, sincronização em dois navegadores, exclusão e isolamento entre contas antes da publicação pública. Não houve teste em projeto Firebase real.

Documentação: https://firebase.google.com/docs/hosting/quickstart | https://firebase.google.com/docs/auth/web/google-signin | https://firebase.google.com/docs/firestore/security/get-started

## Arquitetura

- Bíblia completa em cinco traduções (162.469 registros), servida por arquivos JSON estáticos, um por livro. Créditos e licenças preservados; consulte docs/ e o catálogo em public/bible/v1/translations.json. Nenhum acesso à API SQL é necessário.
- Leitura normal e feed usam o mesmo corpus. Pesquisa usa referência e palavras, não IA semântica. O texto bíblico fica fora do Firestore para evitar uma leitura de banco por versículo.
- O IndexedDB guarda os livros acessados (o service worker não duplica o corpus bíblico; ele só guarda o shell do app e translations.json); em Ajustes, a opção de baixar tradução tenta persistir todos os livros daquela edição. O navegador pode apagar o cache; não é garantia permanente.
- Visitantes têm dados pessoais locais. Conta Google (Apple opcional) usa Firebase Auth e Firestore em users/{uid}/sync. Regras limitam acesso ao próprio UID.
- Alterações locais formam uma fila persistente separada por usuário, enviadas em lotes. A conta é sincronizada ao entrar, reconectar ou solicitar sincronização. Não há listener em tempo real entre dispositivos; alterações concorrentes de uma mesma nota ou preferências usam a escrita mais recente. Em modo offline o acesso à conta após recarregar depende da sessão e do SDK; o leitor visitante permanece disponível.
- O visitante não é automaticamente mesclado a uma conta; a importação é explícita em Minha conta. Anotações existentes na conta prevalecem nos campos conflitantes. Não há migração automática de navegadores/origens diferentes.
- Firebase Hosting e Firestore têm limites e custos dependentes do plano e do consumo. Monitore tráfego e operações. O corpus publicado é acessível publicamente, conforme suas licenças.
- O diretório público não contém credenciais privadas. Não use a chave de configuração como mecanismo de autorização; as regras do Firestore são essenciais.
- Para mudar a edição dos dados bíblicos, use um novo caminho de versão e atualize ROOT/cache. Os arquivos v1 recebem cache imutável.

## Escopo e validação

MVP: não inclui pagamento, push, IA de contexto, backend editorial ou integração Apple pronta. As preferências, marcações, notas e progresso são locais até preencher a configuração do Firebase. A autenticação/sincronização está implementada em código, mas requer um projeto real e testes antes de produção. Não é uma versão publicada.
