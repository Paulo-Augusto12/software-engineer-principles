import type { Locale } from "./config";

export const DICTIONARIES = {
  pt: {
    brand: "Engenharia Viva",
    skipToContent: "Ir para o conteúdo principal",
    nav: {
      overview: "Início",
      hub3d: "Mapa 3D",
      labs: "Laboratórios",
      searchShortcut: "Buscar",
      menuOpen: "Abrir menu",
      menuClose: "Fechar menu",
    },
    dbStatus: {
      neon: "NeonDB ativo",
      "postgres-local": "Postgres local",
      fallback: "Modo local",
    },
    executionBadge: {
      "live-postgres": "Postgres real",
      "live-api": "API real",
      "live-react-ssr": "React e SSR",
      "engine-3d": "Simulação 3D",
    },
    landing: {
      heroLines: [
        "Veja como engenharia de verdade",
        "segura um sistema sob pressão",
      ],
      heroSubtitle:
        "Um laboratório aberto com 10 princípios que sustentam aplicações em produção. Quebre o banco, sature a API, derrube servidores em 3D e confira onde apliquei cada decisão no meu portfólio.",
      primaryCta: "Abrir laboratórios",
      proofLine:
        "10 laboratórios interativos · 50.000 linhas em PostgreSQL · 9 testes Vitest passando · roda sem cadastro",
      problemEyebrow: "Por que este laboratório existe",
      problemTitle: "Currículo lista ferramentas. Produção cobra decisões.",
      problemBody:
        "Qualquer projeto de portfólio funciona com dez registros e um usuário clicando devagar. O problema aparece quando a tabela passa de cinquenta mil linhas, a rede móvel falha no meio do checkout ou um bot dispara quarenta requisições por segundo. Em vez de escrever mais um artigo teórico, construí o ambiente onde você liga e desliga cada técnica e mede o estrago na hora.",
      problemWithoutTitle: "Sem os fundamentos",
      problemWithoutPoints: [
        "Busca por e-mail percorre a tabela inteira e trava o banco.",
        "Clique duplo em rede instável grava duas cobranças no ledger.",
        "Um estado irrelevante no topo reprocessa a árvore inteira de componentes.",
        "Deploy direto derruba o serviço e obriga correção manual às pressas.",
      ],
      problemWithTitle: "Com arquitetura aplicada",
      problemWithPoints: [
        "Índice B Tree corta o trabalho de 50.000 linhas para poucos saltos.",
        "Chave de idempotência devolve o recibo original sem duplicar cobrança.",
        "Memoização e Streaming SSR mantêm a interface responsiva mesmo sob carga.",
        "Canary e Blue Green detectam erro na sonda e voltam a versão em segundos.",
      ],
      benefitsTitle: "O que você avalia aqui em cinco minutos",
      benefitsSubtitle:
        "Sem slides, sem promessa vaga. Cada seção executa código real que você pode inspecionar no repositório.",
      benefits: [
        {
          title: "Comparação direta com e sem a técnica",
          detail:
            "Todos os dez laboratórios têm chave de alternância para rodar o cenário ingênuo contra o otimizado lado a lado.",
        },
        {
          title: "Telemetria saída do servidor e do navegador",
          detail:
            "Leia o plano EXPLAIN ANALYZE real do PostgreSQL, cabeçalhos HTTP 429, contagem de renders e taxa de acerto em cache.",
        },
        {
          title: "Visualização 3D ligada aos eventos reais",
          detail:
            "A cena em Three.js não é decoração: pacotes desviam no rate limit, nós caem quando você clica neles e a fila acumula sob pico.",
        },
        {
          title: "Ligação direta com projetos do portfólio",
          detail:
            "Cada laboratório abre um painel dedicado mostrando contexto, problema, decisão técnica e resultado obtido em projetos reais.",
        },
      ],
      taglineReveal:
        "Código bom não aparece no print bonito. Aparece quando o tráfego triplica, o banco aguenta e o usuário nem percebe o pico.",
      howItWorksTitle: "Como explorar o projeto",
      howItWorksSteps: [
        {
          step: "01",
          title: "Escolha um gargalo real",
          detail:
            "Entre direto por um dos 10 laboratórios abaixo ou navegue pelos 5 setores no Mapa 3D.",
        },
        {
          step: "02",
          title: "Force a falha e compare",
          detail:
            "Dispare rajadas, consultas sem índice, mutações de bug ou derrube servidores clicando nas torres.",
        },
        {
          step: "03",
          title: "Abra o código e o case real",
          detail:
            "Alterne para a aba Raio X do código, confira os trade offs e abra o painel No meu portfólio.",
        },
      ],
      catalogTitle: "Os 5 setores e 10 laboratórios",
      catalogSubtitle:
        "Filtre por camada da arquitetura ou abra qualquer experimento direto no navegador.",
      filterAll: "Todos os setores",
      openLab: "Abrir lab",
      proofTitle: "Teste online agora ou rode localmente em um comando",
      proofSubtitle:
        "O repositório sobe sem Docker usando o motor em memória, ou conecta em PostgreSQL local e NeonDB para consultas reais em 50.000 linhas.",
      zeroConfigTitle: "Rodar sem configuração",
      zeroConfigDesc:
        "Funciona logo após clonar, com todas as rotas de API, simulações e a suíte Vitest rodando localmente.",
      dockerTitle: "Rodar com PostgreSQL real ou NeonDB",
      dockerDesc:
        "Sobe o container local ou conecta na URL do NeonDB (ajustado para caber com folga nos limites gratuitos de 1 GB e 100 CU horas).",
      faqTitle: "Perguntas frequentes",
      faqs: [
        {
          q: "Preciso criar conta ou configurar banco para testar?",
          a: "Não. Tudo roda direto no navegador sem login. Quem clona o repositório também executa npm run dev sem variáveis de ambiente, porque a camada de dados ativa automaticamente o modo local determinístico.",
        },
        {
          q: "As consultas de índice e idempotência são reais ou simuladas?",
          a: "Quando a variável DATABASE_URL aponta para NeonDB ou Postgres via Docker, as rotas executam EXPLAIN ANALYZE real em 50.000 registros e persistem chaves de idempotência com constraint UNIQUE. Sem banco configurado, o mesmo endpoint roda o algoritmo real em memória.",
        },
        {
          q: "Como o projeto respeita os limites gratuitos do NeonDB?",
          a: "A tabela de benchmark foi desenhada com colunas compactas que ocupam cerca de 12 MB dos 1 GB disponíveis. O driver HTTP serverless não mantém conexões ociosas e não existe polling em background, deixando o compute hibernar entre visitas.",
        },
        {
          q: "As animações 3D funcionam bem em notebook comum ou celular?",
          a: "Sim. Cada cena carrega sob demanda por rota com DPR limitado e existe alternância para esquema 2D no mapa principal, além de respeito automático à preferência de movimento reduzido do sistema.",
        },
        {
          q: "Onde encontro os casos reais em que você usou cada princípio?",
          a: "Dentro de qualquer laboratório, clique no botão No meu portfólio no topo direito. Todo o conteúdo fica centralizado no arquivo src/content/portfolio-cases.ts em português e inglês.",
        },
        {
          q: "Que testes automatizados acompanham o repositório?",
          a: "O diretório tests/unit cobre os motores de Token Bucket, Sliding Window, Cache LRU com TTL, Load Balancer, fila com DLQ, mutação de testes, pipeline CI e deduplicação de idempotência, executados também no GitHub Actions.",
        },
      ],
      finalCtaTitle: "Pronto para testar o sistema de verdade?",
      finalCtaSubtitle:
        "Sem cadastro, sem instalação obrigatória e com todo o código aberto para auditoria técnica.",
      finalCtaNote: "Roda no navegador agora ou localmente em menos de um minuto.",
    },
    hub: {
      title: "Mapa 3D da arquitetura",
      subtitle:
        "Selecione um dos cinco setores na cena para aproximar a câmera e abrir seus laboratórios.",
      mode3d: "Cena 3D",
      mode2d: "Esquema 2D",
      resetCamera: "Resetar câmera",
      selectedSector: "Setor selecionado",
      dragHint: "Arraste para girar · Scroll para aproximar · Clique em um setor",
    },
    lab: {
      backToHub: "Mapa 3D",
      backToOverview: "Início",
      portfolioBtn: "No meu portfólio",
      tabSimulator: "Laboratório interativo",
      tabCode: "Raio X do código e trade offs",
      whenToUse: "Quando aplicar",
      tradeOffs: "Trade offs e cuidados",
      codeLocation: "Arquivo real no repositório",
      prevLab: "Anterior",
      nextLab: "Próximo",
      portfolioDrawerTitle: "Onde apliquei no portfólio",
      portfolioDrawerSub:
        "Exemplos reais de uso deste princípio, editáveis em src/content/portfolio-cases.ts.",
      placeholderNote:
        "Modelo inicial pronto para preencher com seus projetos em src/content/portfolio-cases.ts",
      context: "Contexto",
      problem: "Problema",
      solution: "Decisão técnica",
      impact: "Resultado medido",
    },
    footer: {
      tagline: "Engenharia Viva · Laboratório interativo de arquitetura",
      privacy: "Privacidade",
      terms: "Termos",
      hub: "Mapa 3D",
      labs: "Laboratórios",
    },
  },
  en: {
    brand: "Living Engineering",
    skipToContent: "Skip to main content",
    nav: {
      overview: "Overview",
      hub3d: "3D Map",
      labs: "Labs",
      searchShortcut: "Search",
      menuOpen: "Open menu",
      menuClose: "Close menu",
    },
    dbStatus: {
      neon: "Live NeonDB",
      "postgres-local": "Local Postgres",
      fallback: "Local mode",
    },
    executionBadge: {
      "live-postgres": "Live Postgres",
      "live-api": "Live API",
      "live-react-ssr": "React & SSR",
      "engine-3d": "3D Engine",
    },
    landing: {
      heroLines: [
        "See how sound engineering",
        "holds a system under pressure",
      ],
      heroSubtitle:
        "An open lab covering 10 principles that keep production software upright. Stress the database, flood the API, knock 3D servers offline, and inspect where I applied each pattern in my portfolio.",
      primaryCta: "Open interactive labs",
      proofLine:
        "10 interactive labs · 50,000 PostgreSQL rows · 9 passing Vitest suites · runs with no account",
      problemEyebrow: "Why this lab exists",
      problemTitle: "Resumes list tools. Production tests judgment.",
      problemBody:
        "Any portfolio demo looks snappy with ten rows and one careful clicker. Trouble starts once a table crosses fifty thousand rows, a mobile connection drops midway through checkout, or a scraper hits forty requests per second. Rather than writing another theory post, I built a workspace where you toggle each safeguard off and measure the breakage yourself.",
      problemWithoutTitle: "Without the fundamentals",
      problemWithoutPoints: [
        "Email lookups scan every single row and peg database CPU.",
        "Double clicks over flaky mobile networks record duplicate charges.",
        "Unrelated parent updates reprocess the entire component subtree.",
        "Direct deploys drop active connections and force rushed manual fixes.",
      ],
      problemWithTitle: "With engineering discipline",
      problemWithPoints: [
        "A B Tree index turns a 50,000 row scan into a handful of page hops.",
        "An idempotency key replays the original receipt with zero double billing.",
        "Memoization and Streaming SSR keep interaction crisp under heavy lists.",
        "Canary and Blue Green probes catch error spikes and roll back in seconds.",
      ],
      benefitsTitle: "What you can inspect in five minutes",
      benefitsSubtitle:
        "No slide decks, no vague claims. Every lab executes real code you can read inside the repository.",
      benefits: [
        {
          title: "Direct comparison with and without each safeguard",
          detail:
            "Every single lab includes a toggle so you can race the naive implementation against the hardened path.",
        },
        {
          title: "Real telemetry from server and browser",
          detail:
            "Read raw PostgreSQL EXPLAIN ANALYZE output, HTTP 429 headers, React render counts, and cache hit ratios.",
        },
        {
          title: "3D visuals tied to actual state changes",
          detail:
            "The Three.js stage isn't ornament: throttled traffic ricochets off the gate, servers drop when clicked, and queues back up under spikes.",
        },
        {
          title: "Mapped directly to portfolio projects",
          detail:
            "Each lab opens a drawer showing the context, bottleneck, technical decision, and measured outcome from real work.",
        },
      ],
      taglineReveal:
        "Good engineering rarely shows up in a static screenshot. It shows up when traffic triples, the database holds steady, and users never feel the spike.",
      howItWorksTitle: "How to explore the lab",
      howItWorksSteps: [
        {
          step: "01",
          title: "Pick a real failure mode",
          detail:
            "Jump straight into any of the 10 labs below or inspect the 5 layers inside the 3D Map.",
        },
        {
          step: "02",
          title: "Break it and measure",
          detail:
            "Send traffic bursts, run unindexed scans, inject domain bugs, or knock server towers offline.",
        },
        {
          step: "03",
          title: "Audit the code and case study",
          detail:
            "Switch to the Code X Ray tab to check trade offs, then open the In my portfolio drawer.",
        },
      ],
      catalogTitle: "5 architecture layers and 10 labs",
      catalogSubtitle:
        "Filter by layer or launch any interactive experiment right in your browser.",
      filterAll: "All sectors",
      openLab: "Open lab",
      proofTitle: "Test online now or run locally in one command",
      proofSubtitle:
        "The repo boots with zero Docker setup via an in memory engine, or connects to local PostgreSQL and NeonDB for live 50,000 row queries.",
      zeroConfigTitle: "Run with zero configuration",
      zeroConfigDesc:
        "Works immediately after cloning, including every API route, 3D stage, and the full Vitest unit suite.",
      dockerTitle: "Run with live PostgreSQL or NeonDB",
      dockerDesc:
        "Spins up local Postgres 16 or connects to NeonDB (sized cleanly inside the free 1 GB storage and 100 CU hour limits).",
      faqTitle: "Frequently asked questions",
      faqs: [
        {
          q: "Do I need an account or database setup to test it?",
          a: "No. Everything runs directly in the browser with no login. If you clone the repo, npm run dev starts with no environment variables because the data layer falls back to a deterministic local engine.",
        },
        {
          q: "Are the indexing and idempotency demos real or mocked?",
          a: "When DATABASE_URL points to NeonDB or local Docker Postgres, the routes execute real EXPLAIN ANALYZE queries on 50,000 rows and persist idempotency keys under a UNIQUE primary key. Without a database URL, the same routes run the algorithm in memory.",
        },
        {
          q: "How does the app stay inside NeonDB free tier limits?",
          a: "The benchmark table stays compact at roughly 12 MB out of the 1 GB storage cap. Using the serverless HTTP driver with zero background polling lets Neon auto suspend between visits.",
        },
        {
          q: "Do the 3D scenes work smoothly on laptops and phones?",
          a: "Yes. Every WebGL scene lazy loads per route with clamped pixel ratios, the main map includes a 2D schematic toggle, and animations respect reduced motion preferences.",
        },
        {
          q: "Where do I see how each principle connects to real portfolio work?",
          a: "Inside any lab, select the In my portfolio button in the top right header. All entries live in src/content/portfolio-cases.ts in both Portuguese and English.",
        },
        {
          q: "What automated tests come with the repository?",
          a: "tests/unit verifies the Token Bucket, Sliding Window, TTL LRU cache, Load Balancer failover, message broker DLQ, mutation test runner, CI pipeline simulator, and idempotency deduplication, backed by GitHub Actions CI.",
        },
      ],
      finalCtaTitle: "Ready to put the architecture through its paces?",
      finalCtaSubtitle:
        "No signup, no setup required, and every line of source code is open to inspect.",
      finalCtaNote: "Runs in your browser right now or locally in under a minute.",
    },
    hub: {
      title: "3D architecture map",
      subtitle:
        "Select any of the five infrastructure layers to focus the camera and launch its labs.",
      mode3d: "3D scene",
      mode2d: "2D schematic",
      resetCamera: "Reset camera",
      selectedSector: "Selected sector",
      dragHint: "Drag to orbit · Scroll to zoom · Click a sector",
    },
    lab: {
      backToHub: "3D Map",
      backToOverview: "Overview",
      portfolioBtn: "In my portfolio",
      tabSimulator: "Interactive lab",
      tabCode: "Code X Ray and trade offs",
      whenToUse: "When to apply",
      tradeOffs: "Trade offs and pitfalls",
      codeLocation: "Source file in repository",
      prevLab: "Previous",
      nextLab: "Next",
      portfolioDrawerTitle: "Where I applied this in my portfolio",
      portfolioDrawerSub:
        "Real world examples for this principle, editable inside src/content/portfolio-cases.ts.",
      placeholderNote:
        "Starter template ready to fill with your projects inside src/content/portfolio-cases.ts",
      context: "Context",
      problem: "Problem",
      solution: "Technical decision",
      impact: "Measured outcome",
    },
    footer: {
      tagline: "Living Engineering · Interactive software architecture lab",
      privacy: "Privacy",
      terms: "Terms",
      hub: "3D Map",
      labs: "Labs",
    },
  },
} as const;

export type Dictionary = (typeof DICTIONARIES)[Locale];

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale];
}
