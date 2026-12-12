import type { LocalizedText } from "@/i18n/config";
import type { PrincipleSlug } from "./catalog";

export interface AnimationCue {
  dotHex: string;
  label: LocalizedText;
  meaning: LocalizedText;
}

export interface RealWorldScenario {
  title: LocalizedText;
  detail: LocalizedText;
}

export interface LabGuide {
  slug: PrincipleSlug;
  tryThis: LocalizedText;
  whatItDoes: LocalizedText;
  animationSummary: LocalizedText;
  animationCues: AnimationCue[];
  realWorldScenarios: RealWorldScenario[];
}

export const LAB_GUIDES: Record<PrincipleSlug, LabGuide> = {
  indexing: {
    slug: "indexing",
    tryThis: {
      pt: "Clique em Comparar Ambos para medir o mesmo filtro em 50.000 linhas com Seq Scan contra B Tree.",
      en: "Click Race Both to measure the exact same filter over 50,000 rows using Seq Scan versus B Tree.",
    },
    whatItDoes: {
      pt: "Um índice B Tree mantém uma cópia ordenada dos valores da coluna com ponteiros para a página exata do disco onde cada registro mora. Sem ele, o PostgreSQL precisa abrir página por página do começo ao fim (Sequential Scan) testando cada linha. Com o índice, o banco desce apenas 3 ou 4 níveis da árvore em tempo logarítmico O(log N) e vai direto ao dado.",
      en: "A B Tree index keeps a sorted map of column values with pointers to the exact disk page storing each row. Without it, PostgreSQL reads every page from start to finish (Sequential Scan), checking each row one by one. With the index, the engine traverses just 3 or 4 tree levels in O(log N) time and jumps straight to the match.",
    },
    animationSummary: {
      pt: "A cena compara fisicamente como o banco localiza um único registro no disco.",
      en: "The scene physically contrasts how the database locates a single record on disk.",
    },
    animationCues: [
      {
        dotHex: "#f59e0b",
        label: { pt: "Grade de blocos + feixe vermelho", en: "Disk block grid + red scanner" },
        meaning: {
          pt: "Representa o Sequential Scan: o banco lê dezenas de páginas de disco em sequência até o fim da tabela.",
          en: "Represents a Sequential Scan: the engine reads disk pages sequentially across the entire table.",
        },
      },
      {
        dotHex: "#10b981",
        label: { pt: "Árvore superior + esfera verde", en: "Upper tree + green orb" },
        meaning: {
          pt: "Representa o B Tree Index Scan: a busca salta da raiz para o ramo certo e alcança a folha em 3 passos.",
          en: "Represents a B Tree Index Scan: lookup hops from root to branch to leaf in 3 direct steps.",
        },
      },
      {
        dotHex: "#71717a",
        label: { pt: "Nós apagados na árvore", en: "Dimmed tree branches" },
        meaning: {
          pt: "Páginas completamente ignoradas pelo banco graças à ordenação da árvore, poupando CPU e leitura em disco.",
          en: "Pages completely skipped thanks to sorted tree keys, saving CPU and disk I/O.",
        },
      },
    ],
    realWorldScenarios: [
      {
        title: { pt: "Login e busca por e-mail ou CPF", en: "Login and email or document lookups" },
        detail: {
          pt: "Em uma base com 2 milhões de usuários, autenticar sem índice único trava o banco em segundos durante horários de pico.",
          en: "Across 2 million users, authenticating without a unique index saturates database CPU during peak traffic.",
        },
      },
      {
        title: { pt: "Histórico de pedidos filtrado por cliente e data", en: "Order history filtered by customer and date" },
        detail: {
          pt: "Um índice composto em (customer_id, created_at DESC) entrega a listagem paginada em poucos milissegundos sem ordenar a tabela inteira.",
          en: "A composite index on (customer_id, created_at DESC) serves paginated timelines in milliseconds without full table sorts.",
        },
      },
      {
        title: { pt: "Chaves estrangeiras em telas com JOIN", en: "Foreign keys behind JOIN queries" },
        detail: {
          pt: "O PostgreSQL não cria índice automático em foreign keys; indexar essas colunas evita gargalos silenciosos em deleções e consultas relacionais.",
          en: "PostgreSQL does not auto index foreign keys; indexing them prevents silent bottlenecks on joins and cascading deletes.",
        },
      },
    ],
  },

  caching: {
    slug: "caching",
    tryThis: {
      pt: "Dispare Rajada 4x com Cache ligado: a primeira requisição vai ao banco (MISS) e as 3 seguintes voltam da memória em menos de 1 ms (HIT).",
      en: "Trigger Burst 4x with Cache enabled: the first request hits Origin DB (MISS) while the next 3 return from memory under 1 ms (HIT).",
    },
    whatItDoes: {
      pt: "No padrão Cache Aside, a API consulta primeiro uma camada rápida em memória antes de acionar o banco relacional. Se a chave existir e ainda estiver dentro do prazo de validade (TTL), o resultado retorna imediatamente. Quando expira ou ocorre uma escrita importante, a chave é invalidada e o próximo pedido recompõe o dado.",
      en: "In the Cache Aside pattern, the API checks a fast memory store before touching the relational database. If the key exists within its Time To Live (TTL), the cached payload returns right away. Once expired or invalidated after a write, the next request refreshes the entry.",
    },
    animationSummary: {
      pt: "A trajetória da esfera mostra a distância real entre responder da memória e percorrer até o banco.",
      en: "The sphere path shows the real trip difference between serving from memory versus hitting the database.",
    },
    animationCues: [
      {
        dotHex: "#10b981",
        label: { pt: "Esfera verde batendo no centro", en: "Green orb bouncing at center" },
        meaning: {
          pt: "CACHE HIT: a requisição nem chega ao banco de dados, voltando direto da camada de cache em milissegundos.",
          en: "CACHE HIT: the request never reaches the database, bouncing straight back from memory.",
        },
      },
      {
        dotHex: "#f59e0b",
        label: { pt: "Esfera amarela indo até os cilindros", en: "Amber orb traveling to cylinders" },
        meaning: {
          pt: "CACHE MISS ou BYPASS: o servidor precisa executar a agregação completa no banco antes de responder.",
          en: "CACHE MISS or BYPASS: the server must run the full aggregation on Origin DB before replying.",
        },
      },
      {
        dotHex: "#a1a1aa",
        label: { pt: "Anel circular encolhendo", en: "Shrinking circular ring" },
        meaning: {
          pt: "Mostra o TTL restante em tempo real: quando o anel zera, o dado expira para evitar informação obsoleta.",
          en: "Displays live remaining TTL: once the ring closes, the entry expires to prevent stale data.",
        },
      },
    ],
    realWorldScenarios: [
      {
        title: { pt: "Catálogo de produtos e preços em e-commerce", en: "E commerce product catalogs and pricing" },
        detail: {
          pt: "Milhares de visitantes leem os mesmos produtos por minuto, enquanto o preço muda poucas vezes ao dia.",
          en: "Thousands of shoppers read the same items per minute while catalog records change only a few times a day.",
        },
      },
      {
        title: { pt: "Dashboards analíticos com SUM e GROUP BY", en: "Analytical dashboards running SUM and GROUP BY" },
        detail: {
          pt: "Armazenar agregações por 30 segundos ou 5 minutos impede que cada F5 de um gestor dispare queries pesadas repetidas.",
          en: "Caching aggregations for 30 seconds or 5 minutes keeps repeated dashboard refreshes from hammering Postgres.",
        },
      },
      {
        title: { pt: "Respostas de APIs externas tarifadas", en: "Metered third party API responses" },
        detail: {
          pt: "Cotações de frete, câmbio ou CEP mudam pouco em janelas curtas; cache reduz latência e corta gastos por chamada.",
          en: "Shipping quotes, exchange rates, and postal lookups rarely shift minute to minute; caching lowers both latency and API bills.",
        },
      },
    ],
  },

  idempotency: {
    slug: "idempotency",
    tryThis: {
      pt: "Desligue KEY OFF, clique em Retry Storm (5x) e observe $745 cobrados. Limpe o ledger, ligue KEY ON e repita: apenas $149 serão gravados.",
      en: "Switch to KEY OFF, click Retry Storm (5x), and watch $745 get charged. Reset, switch KEY ON, and repeat: only $149 is persisted.",
    },
    whatItDoes: {
      pt: "Uma operação idempotente produz exatamente o mesmo efeito quer seja executada uma vez ou repetida cinco vezes. O cliente envia um identificador único no cabeçalho Idempotency Key; o servidor grava essa chave sob uma constraint UNIQUE junto à transação. Se o mesmo pedido voltar por clique duplo ou retry de timeout, a API devolve o recibo salvo em vez de cobrar novamente.",
      en: "An idempotent operation produces the exact same outcome whether executed once or retried five times. The client sends a unique Idempotency Key header; the server persists it under a UNIQUE constraint alongside the transaction. When retries arrive after timeouts or double clicks, the API replays the saved receipt instead of charging twice.",
    },
    animationSummary: {
      pt: "Observe o escudo no centro protegendo o cofre de cobranças contra rajadas repetidas.",
      en: "Watch the center shield protect the ledger vault from duplicate incoming requests.",
    },
    animationCues: [
      {
        dotHex: "#10b981",
        label: { pt: "Anel verde girando + 1 disco no cofre", en: "Spinning green shield + 1 vault disc" },
        meaning: {
          pt: "Proteção ativa: a primeira cobrança passa e cria exatamente um registro legítimo no banco.",
          en: "Protection active: the first charge succeeds and creates one legitimate ledger record.",
        },
      },
      {
        dotHex: "#ffffff",
        label: { pt: "Esferas brancas barradas antes do cofre", en: "White orbs deflected before vault" },
        meaning: {
          pt: "Retries deduplicados: o servidor reconhece a chave já processada e devolve HTTP 200 com o recibo original.",
          en: "Deduplicated retries: the server recognizes the stored key and replays HTTP 200 with the original receipt.",
        },
      },
      {
        dotHex: "#f43f5e",
        label: { pt: "Pilha de discos vermelhos no cofre", en: "Stack of red discs in vault" },
        meaning: {
          pt: "Falha crítica sem idempotência: cada reenvio da rede gerou uma nova cobrança duplicada para o mesmo cliente.",
          en: "Critical failure without idempotency: each network retry created a duplicate charge for the same customer.",
        },
      },
    ],
    realWorldScenarios: [
      {
        title: { pt: "Checkout de cartão e Pix em redes móveis", en: "Card and instant payment checkouts on mobile" },
        detail: {
          pt: "Quando o cliente entra no túnel logo após clicar em Pagar, o app não recebe o 201 e tenta de novo. Sem chave de idempotência, o cliente é cobrado duas vezes.",
          en: "When a buyer loses signal right after tapping Pay, the app retries automatically. Without idempotency keys, they get billed twice.",
        },
      },
      {
        title: { pt: "Webhooks de gateways financeiros (Stripe, Mercado Pago)", en: "Payment gateway webhooks" },
        detail: {
          pt: "Provedores garantem entrega pelo menos uma vez e reenviam o mesmo evento se seu servidor demorar; deduplicar pelo event_id evita liberar pedidos duplicados.",
          en: "Gateways guarantee at least once delivery and resend events on slow responses; deduplicating by event_id prevents double fulfillment.",
        },
      },
      {
        title: { pt: "Consumidores de filas assíncronas", en: "Async queue consumers" },
        detail: {
          pt: "Se um worker cair antes de confirmar o processamento, a mensagem volta para a fila; handlers idempotentes evitam enviar o mesmo e-mail ou nota fiscal repetidamente.",
          en: "If a worker crashes before acknowledging a message, it gets redelivered; idempotent handlers avoid sending duplicate invoices or emails.",
        },
      },
    ],
  },

  "rate-limit": {
    slug: "rate-limit",
    tryThis: {
      pt: "Clique em Rajada 10x com capacidade 8 e veja as 8 primeiras passarem (200) enquanto as extras ricocheteiam na barreira vermelha (429).",
      en: "Click Fire 10x Burst with capacity 8 and watch the first 8 pass (200) while excess requests bounce off the red gate (429).",
    },
    whatItDoes: {
      pt: "Rate Limiting controla quantas requisições um cliente pode fazer em uma janela de tempo antes de receber HTTP 429 Too Many Requests. O Token Bucket permite pequenas rajadas legítimas enquanto houver fichas no balde e recarrega continuamente; já a Sliding Window impõe um teto estrito na janela móvel recente.",
      en: "Rate Limiting caps how many requests a client can send within a time window before receiving HTTP 429 Too Many Requests. Token Bucket absorbs short bursts while tokens remain and refills steadily; Sliding Window enforces a strict cap over the rolling time window.",
    },
    animationSummary: {
      pt: "O cilindro central representa as fichas disponíveis e a parede translúcida funciona como a comporta da API.",
      en: "The central cylinder tracks available tokens while the translucent wall acts as the API gateway.",
    },
    animationCues: [
      {
        dotHex: "#f59e0b",
        label: { pt: "Nível do cilindro central", en: "Central cylinder fluid level" },
        meaning: {
          pt: "Indica quantos tokens ainda restam para aquele cliente; cada chamada aceita consome uma fatia.",
          en: "Shows remaining quota for that client; each accepted request consumes one token.",
        },
      },
      {
        dotHex: "#10b981",
        label: { pt: "Partícula verde cruzando até a API", en: "Green particle crossing to API" },
        meaning: {
          pt: "HTTP 200 OK: requisição autorizada com cabeçalhos X RateLimit Remaining atualizados.",
          en: "HTTP 200 OK: request allowed through with updated X RateLimit Remaining headers.",
        },
      },
      {
        dotHex: "#f43f5e",
        label: { pt: "Barreira vermelha + ricochete", en: "Red barrier + deflected particle" },
        meaning: {
          pt: "HTTP 429 Too Many Requests: excesso bloqueado na borda com Retry After antes de consumir recursos da origem.",
          en: "HTTP 429 Too Many Requests: excess stopped at the edge with Retry After before touching origin resources.",
        },
      },
    ],
    realWorldScenarios: [
      {
        title: { pt: "Proteção contra força bruta em login e envio de SMS/OTP", en: "Brute force protection on login and OTP endpoints" },
        detail: {
          pt: "Sem limite por IP e conta, scripts testam milhares de senhas ou disparam centenas de códigos SMS pagos em minutos.",
          en: "Without per IP and per account limits, bots try thousands of passwords or burn SMS OTP budgets within minutes.",
        },
      },
      {
        title: { pt: "Bloqueio de scrapers e bots em buscas públicas", en: "Stopping scrapers on public search APIs" },
        detail: {
          pt: "Um único coletor automatizado pode consumir a cota inteira do seu banco de dados se não for contido na borda.",
          en: "A single aggressive scraper can exhaust your database compute quota unless throttled at the edge.",
        },
      },
      {
        title: { pt: "Planos SaaS com cotas por tier", en: "Tiered SaaS API quotas" },
        detail: {
          pt: "Garante justiça entre clientes no mesmo cluster (evitando o vizinho barulhento) e sustenta limites diferenciados entre plano gratuito e pago.",
          en: "Enforces fairness across multi tenant clusters (stopping noisy neighbors) and backs free versus paid plan quotas.",
        },
      },
    ],
  },

  memoization: {
    slug: "memoization",
    tryThis: {
      pt: "Com memo ON, clique 5 vezes em Atualizar Estado do Pai e veja HeavyList permanecer em 1 render. Depois desligue para UNOPTIMIZED e repita.",
      en: "With memo ON, click Update Unrelated Parent State 5 times and see HeavyList stay at 1 render. Toggle to UNOPTIMIZED and repeat.",
    },
    whatItDoes: {
      pt: "No React, atualizar o estado de um componente pai reexecuta toda a subárvore filha por padrão. Quando um filho faz cálculos pesados ou renderiza centenas de itens, combinamos useMemo (para reaproveitar o resultado calculado enquanto as dependências não mudarem), useCallback (para manter referências de função estáveis) e React.memo (para pular o render do filho quando as props são idênticas).",
      en: "In React, updating parent state reruns every child component by default. When a child performs heavy calculations or renders large lists, pairing useMemo (caching derived values), useCallback (preserving function references), and React.memo (skipping child renders on equal props) stops wasted work.",
    },
    animationSummary: {
      pt: "A árvore 3D espelha em tempo real quais componentes React foram reprocessados após cada clique.",
      en: "The 3D tree mirrors which React components actually reprocessed after each state update.",
    },
    animationCues: [
      {
        dotHex: "#ffffff",
        label: { pt: "App e Counter pulsando em branco", en: "App and Counter pulsing white" },
        meaning: {
          pt: "Apenas os nós que realmente dependem do contador foram atualizados pelo React.",
          en: "Only the nodes actually depending on the changed counter updated.",
        },
      },
      {
        dotHex: "#10b981",
        label: { pt: "Subárvore HeavyList parada em verde", en: "HeavyList subtree calm in green" },
        meaning: {
          pt: "Renders evitados: React.memo e useMemo pularam o recálculo caro e mantiveram 0 ms de custo extra.",
          en: "Avoided renders: React.memo and useMemo skipped the costly recalculation at 0 ms extra cost.",
        },
      },
      {
        dotHex: "#f43f5e",
        label: { pt: "Árvore inteira piscando em vermelho", en: "Entire subtree flashing red" },
        meaning: {
          pt: "Cascata de renderização: sem memoização, um clique irrelevante recalculou todos os itens pesados da lista.",
          en: "Render cascade: without memoization, an unrelated click recomputed every heavy item in the list.",
        },
      },
    ],
    realWorldScenarios: [
      {
        title: { pt: "Tabelas financeiras e planilhas filtráveis", en: "Filterable financial grids and data tables" },
        detail: {
          pt: "Evita que abrir um modal, tooltip ou cronômetro na tela trave a digitação ao recalcular 5.000 linhas filtradas.",
          en: "Prevents opening a tooltip, timer, or modal from freezing typing by recomputing 5,000 filtered rows.",
        },
      },
      {
        title: { pt: "Editores visuais, mapas e gráficos em tempo real", en: "Visual editors, maps, and live charts" },
        detail: {
          pt: "Manter props estáveis impede que gráficos complexos ou telas WebGL desmontem e recomecem animações a cada atualização da sidebar.",
          en: "Keeping props referentially stable prevents charts or WebGL scenes from recalculating whenever sidebar UI state changes.",
        },
      },
      {
        title: { pt: "Formulários longos com validação instantânea", en: "Large forms with live validation" },
        detail: {
          pt: "Isolar campos e listas derivadas mantém o tempo de resposta por tecla (INP) abaixo de 50 ms mesmo em celulares modestos.",
          en: "Isolating heavy derived sections keeps per keystroke interaction latency (INP) under 50 ms even on mid range phones.",
        },
      },
    ],
  },

  "ux-architecture": {
    slug: "ux-architecture",
    tryThis: {
      pt: "Ative Injetar Falha no Servidor, clique no coração com Optimistic UI ligada e observe a resposta imediata seguida do rollback limpo quando o erro volta.",
      en: "Turn on Inject Server Error, tap the heart with Optimistic UI enabled, and watch instant feedback followed by a clean automatic rollback.",
    },
    whatItDoes: {
      pt: "Arquitetura de UX une engenharia de carregamento e percepção humana. Streaming SSR com Suspense envia o esqueleto útil imediatamente em vez de segurar uma tela branca até a última API responder; skeletons com altura reservada zeram saltos de layout (CLS); e Optimistic UI reflete a ação do usuário no primeiro frame, revertendo com transparência apenas se o servidor falhar.",
      en: "UX Architecture combines loading engineering with human perception. Streaming SSR with Suspense sends usable UI immediately instead of blocking on a blank screen; fixed height skeletons eliminate Cumulative Layout Shift (CLS); and Optimistic UI updates on the first frame, rolling back cleanly only if the server rejects the mutation.",
    },
    animationSummary: {
      pt: "As três placas empilhadas ilustram a chegada progressiva da página versus o bloqueio total em cascata.",
      en: "The three stacked plates visualize progressive streaming layers versus a full blocking waterfall.",
    },
    animationCues: [
      {
        dotHex: "#a1a1aa",
        label: { pt: "Base: 0 ms SSR Shell", en: "Bottom plate: 0 ms SSR Shell" },
        meaning: {
          pt: "Com Streaming SSR, a estrutura navegável chega imediatamente sem esperar consultas lentas.",
          en: "With Streaming SSR, the navigable shell paints right away without waiting on slow data queries.",
        },
      },
      {
        dotHex: "#e4e4e7",
        label: { pt: "Camada do meio: Streamed Hero", en: "Middle plate: Streamed Hero" },
        meaning: {
          pt: "Blocos prioritários aparecem assim que ficam prontos dentro do espaço já reservado (CLS 0.00).",
          en: "Priority content streams in as soon as ready inside reserved geometry (0.00 CLS).",
        },
      },
      {
        dotHex: "#10b981",
        label: { pt: "Topo verde vs. bloco único atrasado", en: "Green top layer vs. delayed block" },
        meaning: {
          pt: "No modo moderno a interface responde em menos de 16 ms; no modo bloqueante tudo trava até o fim do waterfall.",
          en: "In modern mode interactions respond under 16 ms; in blocking mode everything stalls until the waterfall completes.",
        },
      },
    ],
    realWorldScenarios: [
      {
        title: { pt: "Feeds sociais, curtidas, favoritos e quadros Kanban", en: "Social feeds, likes, bookmarks, and Kanban boards" },
        detail: {
          pt: "Esperar 700 ms de rede em 4G para marcar uma tarefa ou curtir um post passa sensação de app lento; Optimistic UI faz parecer nativo.",
          en: "Waiting 700 ms on 4G just to check a task or favorite an item feels sluggish; Optimistic UI makes it feel instant.",
        },
      },
      {
        title: { pt: "Páginas de produto com recomendações lentas", en: "Product pages with slow recommendation engines" },
        detail: {
          pt: "Com Suspense, foto, preço e botão de compra carregam primeiro (melhorando LCP e conversão) enquanto recomendações chegam em seguida.",
          en: "With Suspense, images, price, and buy button render immediately (improving LCP and conversion) while recommendations stream after.",
        },
      },
      {
        title: { pt: "Uso alternado entre desktop e celular", en: "Cross device desktop and mobile usage" },
        detail: {
          pt: "Reservar dimensões de mídia e testar larguras reais (390 px até desktop) impede cliques acidentais causados por salto de layout.",
          en: "Reserving media dimensions and validating real widths (390 px to desktop) prevents misclicks caused by layout jumps.",
        },
      },
    ],
  },

  "load-balancing": {
    slug: "load-balancing",
    tryThis: {
      pt: "Clique diretamente na torre API 01 em 3D para derrubá la. Compare o comportamento com LOAD BALANCER ON (failover imediato) vs. SINGLE SERVER (erro 503 total).",
      en: "Click directly on the 3D API 01 tower to knock it offline. Compare LOAD BALANCER ON (instant failover) versus SINGLE SERVER (full 503 outage).",
    },
    whatItDoes: {
      pt: "Um Load Balancer recebe o tráfego de entrada e distribui cada requisição entre várias instâncias stateless do servidor usando algoritmos como Round Robin, Least Connections ou Weighted. Health Checks contínuos monitoram cada nó e removem automaticamente servidores com falha antes que usuários recebam erro 503.",
      en: "A Load Balancer distributes incoming requests across multiple stateless server instances using strategies like Round Robin, Least Connections, or Weighted routing. Continuous Health Checks monitor each node and stop routing traffic to failed servers before users hit 503 errors.",
    },
    animationSummary: {
      pt: "Cada torre 3D é um servidor vivo: altura e cor refletem a carga ativa e você pode clicar nela para simular queda.",
      en: "Each 3D tower is a live server: height and color reflect active load, and clicking a tower simulates an outage.",
    },
    animationCues: [
      {
        dotHex: "#10b981",
        label: { pt: "Linha e torre verdes", en: "Green route line and tower" },
        meaning: {
          pt: "Servidor saudável escolhido pelo algoritmo naquela requisição; a altura sobe conforme conexões simultâneas.",
          en: "Healthy server selected for the current request; tower height grows with active connections.",
        },
      },
      {
        dotHex: "#f59e0b",
        label: { pt: "Torre alta em âmbar", en: "Tall amber tower" },
        meaning: {
          pt: "Nó sob alta carga: o algoritmo Least Connections prioriza servidores mais livres para equilibrar latência.",
          en: "Node under heavy load: Least Connections shifts traffic toward quieter servers to stabilize latency.",
        },
      },
      {
        dotHex: "#f43f5e",
        label: { pt: "Torre baixa em vermelho (DOWN)", en: "Collapsed red tower (DOWN)" },
        meaning: {
          pt: "Servidor fora do ar: o health check corta a rota para esse nó e redireciona o tráfego sem indisponibilidade.",
          en: "Offline server: health checks pull this node out of rotation and reroute traffic with zero downtime.",
        },
      },
    ],
    realWorldScenarios: [
      {
        title: { pt: "Escala horizontal em picos sazonais (Black Friday, lançamentos)", en: "Horizontal scaling during seasonal spikes" },
        detail: {
          pt: "Em vez de pagar por uma máquina gigante o mês inteiro, você adiciona réplicas durante o pico e o balanceador divide a carga automaticamente.",
          en: "Instead of overprovisioning one giant box all month, you add replicas during peaks and the balancer spreads load automatically.",
        },
      },
      {
        title: { pt: "Manutenção e reinicialização sem tirar o site do ar", en: "Rolling maintenance without downtime" },
        detail: {
          pt: "Um servidor pode ser drenado, atualizado e reiniciado enquanto as outras instâncias continuam atendendo 100% dos usuários.",
          en: "One node can be drained, patched, and restarted while peer instances keep serving 100% of users.",
        },
      },
      {
        title: { pt: "Sobrevivência a falhas de hardware ou zona de nuvem", en: "Surviving hardware or availability zone outages" },
        detail: {
          pt: "Se uma instância travar por vazamento de memória ou queda de zona, o failover mantém o serviço respondendo sem intervenção manual.",
          en: "If one instance crashes from memory pressure or a zone blip, automatic failover preserves availability without manual paging.",
        },
      },
    ],
  },

  messaging: {
    slug: "messaging",
    tryThis: {
      pt: "Dispare Pico de 15 Jobs no modo ASYNC QUEUE (API responde em 24 ms) e depois alterne para SYNC HTTP BLOCKING para ver latência explodir e gerar 504.",
      en: "Fire Spike 15 Jobs in ASYNC QUEUE mode (API replies in 24 ms), then switch to SYNC HTTP BLOCKING to see latency spike and trigger 504s.",
    },
    whatItDoes: {
      pt: "Mensageria desacopla quem recebe o pedido (Producer API) de quem executa o trabalho pesado (Workers). Em vez de prender a conexão do usuário por vários segundos, a API grava a tarefa na fila e devolve HTTP 202 Accepted em milissegundos. Workers escaláveis consomem no ritmo sustentável, reprocessam falhas transitórias e isolam mensagens venenosas na Dead Letter Queue (DLQ).",
      en: "Messaging decouples the request receiver (Producer API) from heavy background execution (Workers). Rather than holding a user's HTTP thread for seconds, the API enqueues a job and replies HTTP 202 Accepted in milliseconds. Scalable workers drain the queue at a steady pace, retry transient failures, and isolate poison payloads inside a Dead Letter Queue (DLQ).",
    },
    animationSummary: {
      pt: "A esteira central mostra o acúmulo de tarefas (backpressure), os cilindros à direita são os workers e a bandeja vermelha é a DLQ.",
      en: "The central belt visualizes queue depth (backpressure), cylinders on the right are workers, and the red tray is the DLQ.",
    },
    animationCues: [
      {
        dotHex: "#10b981",
        label: { pt: "Cubos verdes na esteira + cilindros", en: "Green cubes on belt + worker cylinders" },
        meaning: {
          pt: "Tarefas aguardando processamento em paralelo: aumentar o slider de workers esvazia a fila proporcionalmente mais rápido.",
          en: "Jobs waiting for parallel consumption: scaling the worker slider drains queued backpressure faster.",
        },
      },
      {
        dotHex: "#f43f5e",
        label: { pt: "Cubos vermelhos na bandeja DLQ", en: "Red cubes in DLQ tray" },
        meaning: {
          pt: "Dead Letter Queue: mensagens corrompidas que falharam 3 vezes foram isoladas para análise sem travar o restante da fila.",
          en: "Dead Letter Queue: poison messages that failed 3 retries were quarantined for inspection without blocking healthy jobs.",
        },
      },
      {
        dotHex: "#71717a",
        label: { pt: "Esteira cinza (Modo Síncrono)", en: "Gray belt (Synchronous Mode)" },
        meaning: {
          pt: "Sem fila intermediária, o pico de carga recai direto na API HTTP causando lentidão severa e timeouts 504.",
          en: "With no buffer queue, bursts hit the HTTP API directly, causing severe stalls and 504 timeouts.",
        },
      },
    ],
    realWorldScenarios: [
      {
        title: { pt: "Geração de PDFs, planilhas grandes e processamento de vídeo", en: "PDF exports, large spreadsheets, and video transcoding" },
        detail: {
          pt: "Processos que levam 10 a 60 segundos nunca devem prender uma rota HTTP; o usuário recebe confirmação imediata e baixa quando finalizar.",
          en: "Work taking 10 to 60 seconds should never hold an HTTP route; users get instant confirmation and download upon completion.",
        },
      },
      {
        title: { pt: "Disparo de e-mails transacionais e notificações em lote", en: "Transactional emails and bulk notifications" },
        detail: {
          pt: "Se o provedor SMTP oscilar por 2 minutos, a fila segura as mensagens e reenvia com backoff sem perder nenhum recibo.",
          en: "If an SMTP provider hiccups for 2 minutes, the queue buffers deliveries and retries cleanly without losing receipts.",
        },
      },
      {
        title: { pt: "Integração com ERPs e sistemas legados lentos", en: "Integrating slow ERPs and legacy systems" },
        detail: {
          pt: "A fila absorve picos de vendas do seu site e entrega ao ERP no ritmo máximo que o sistema legado aguenta (load leveling).",
          en: "Queues absorb storefront order bursts and feed a slow ERP at its sustainable throughput (load leveling).",
        },
      },
    ],
  },

  testing: {
    slug: "testing",
    tryThis: {
      pt: "Escolha Bug 4 (contrato JSON) e desative Integration e E2E para ver a esfera atravessar a pirâmide e escapar para produção.",
      en: "Pick Bug 4 (API JSON contract) and turn off Integration and E2E to watch the mutant orb climb past Unit tests into production.",
    },
    whatItDoes: {
      pt: "A pirâmide de testes equilibra velocidade e abrangência. Testes unitários na base validam regras de negócio puras em milissegundos; testes de integração no meio checam contratos de API, bancos e validações; e testes E2E no topo simulam o fluxo crítico no navegador. Cada camada captura uma classe diferente de regressão antes do merge.",
      en: "The testing pyramid balances feedback speed with realism. Unit tests at the base check pure business rules in milliseconds; Integration tests verify API contracts, schemas, and DB interactions; and E2E tests validate critical browser flows. Each tier catches a distinct class of regressions before merge.",
    },
    animationSummary: {
      pt: "A pirâmide em 3 blocos mostra em qual camada cada bug injetado é interceptado (ou se escapa para produção).",
      en: "The 3 tier pyramid shows which layer intercepts each injected bug (or whether it escapes into production).",
    },
    animationCues: [
      {
        dotHex: "#10b981",
        label: { pt: "Bloco verde (CAUGHT)", en: "Green tier (CAUGHT)" },
        meaning: {
          pt: "Camada que detectou e bloqueou a mutação antes de subir; quanto mais baixa a camada, mais rápido o feedback no CI.",
          en: "The tier that caught and blocked the bug before release; lower layers deliver faster CI feedback.",
        },
      },
      {
        dotHex: "#f59e0b",
        label: { pt: "Esfera âmbar parada na pirâmide", en: "Amber mutant stopped on pyramid" },
        meaning: {
          pt: "Bug real injetado na função calculateOrderTotal que foi neutralizado pela suíte automatizada.",
          en: "Real bug injected into calculateOrderTotal neutralized by the automated test suite.",
        },
      },
      {
        dotHex: "#f43f5e",
        label: { pt: "Esfera vermelha no topo (ESCAPED)", en: "Red orb at apex (ESCAPED)" },
        meaning: {
          pt: "Falha silenciosa chegando em produção porque as camadas capazes de detectá la estavam desligadas ou ausentes.",
          en: "Silent regression reaching production because the layers able to detect it were missing or disabled.",
        },
      },
    ],
    realWorldScenarios: [
      {
        title: { pt: "Regras de preço, impostos, frete e cupons", en: "Pricing, tax, shipping, and discount rules" },
        detail: {
          pt: "Uma única condição invertida em um cálculo financeiro gera prejuízo imediato; testes unitários rodam em 2 ms a cada commit.",
          en: "One flipped condition in billing math causes immediate revenue loss; unit tests catch it in 2 ms on every commit.",
        },
      },
      {
        title: { pt: "Refatoração de código legado sem medo", en: "Refactoring legacy code safely" },
        detail: {
          pt: "Sem testes automatizados, ninguém ousa melhorar código crítico; com boa cobertura comportamental, mudanças viram rotina segura.",
          en: "Without automated tests, teams avoid touching critical modules; with strong behavioral coverage, refactoring stays safe.",
        },
      },
      {
        title: { pt: "Mudanças de contrato entre backend e frontend", en: "Backend to frontend contract changes" },
        detail: {
          pt: "Testes de integração com validação de schema (Zod) impedem que um campo renomeado na API quebre a tela de checkout em produção.",
          en: "Integration tests validating schemas (Zod) stop a renamed API field from crashing the checkout screen in production.",
        },
      },
    ],
  },

  devops: {
    slug: "devops",
    tryThis: {
      pt: "Marque Injetar anomalia na v1.5.0 e dispare primeiro com recreate (48s fora do ar) e depois com canary (0s de downtime e rollback em 4s).",
      en: "Check Inject prod anomaly in v1.5.0 and run first with recreate (48s outage), then switch to canary (0s downtime and 4s rollback).",
    },
    whatItDoes: {
      pt: "DevOps e CI/CD transformam entrega de software em um fluxo repetível e seguro. Todo commit passa automaticamente por lint, checagem de tipos, testes e build antes de tocar produção. Estratégias como Blue Green (dois ambientes paralelos) e Canary (liberação gradual para uma fração do tráfego com monitoramento) permitem reverter uma versão defeituosa em segundos sem indisponibilidade.",
      en: "DevOps and CI/CD turn software releases into a repeatable, safe pipeline. Every commit runs lint, typecheck, automated tests, and build before touching production. Strategies like Blue Green (parallel environments) and Canary (gradual traffic shift with health probes) roll back defective releases in seconds with zero downtime.",
    },
    animationSummary: {
      pt: "A linha frontal representa os 5 estágios do pipeline CI/CD e os dois cilindros atrás são os clusters Blue (v1.4.2) e Green (v1.5.0).",
      en: "The front rail represents the 5 CI/CD pipeline stages while the two rear cylinders are the Blue (v1.4.2) and Green (v1.5.0) clusters.",
    },
    animationCues: [
      {
        dotHex: "#10b981",
        label: { pt: "Blocos verdes no trilho frontal", en: "Green blocks on front rail" },
        meaning: {
          pt: "Estágios de CI aprovados em sequência (Lint, Vitest, Build, Rollout e Sondas de Saúde).",
          en: "CI stages passed sequentially (Lint, Vitest, Build, Rollout, and Health Probes).",
        },
      },
      {
        dotHex: "#f43f5e",
        label: { pt: "Bloco vermelho parando a esteira", en: "Red block halting the pipeline" },
        meaning: {
          pt: "Falha capturada: se quebrar no Vitest o deploy nem inicia; no modo Recreate um bug em produção causa downtime.",
          en: "Failure caught: a failing test stops deploy early; in Recreate mode a prod bug causes full downtime.",
        },
      },
      {
        dotHex: "#f59e0b",
        label: { pt: "Sonda âmbar + cilindro Blue ativo", en: "Amber probe + Blue cylinder active" },
        meaning: {
          pt: "Rollback automático: o cluster volta imediatamente para a v1.4.2 estável reduzindo MTTR para segundos.",
          en: "Automatic rollback: traffic switches right back to stable v1.4.2, cutting MTTR down to seconds.",
        },
      },
    ],
    realWorldScenarios: [
      {
        title: { pt: "Deploys diários em produtos com usuários ativos 24/7", en: "Daily deploys on 24/7 live products" },
        detail: {
          pt: "Com Blue Green ou Canary, a equipe publica várias vezes ao dia em horário comercial sem precisar de janelas de manutenção de madrugada.",
          en: "With Blue Green or Canary, teams ship multiple times a day during business hours without midnight maintenance windows.",
        },
      },
      {
        title: { pt: "Onboarding rápido de novos devs com Docker Compose", en: "Fast developer onboarding with Docker Compose" },
        detail: {
          pt: "Subir banco e serviços em um comando elimina horas perdidas configurando versões divergentes na máquina local.",
          en: "Spinning up databases and services in one command eliminates hours lost to local environment drift.",
        },
      },
      {
        title: { pt: "Redução de MTTR durante incidentes reais", en: "Slashing MTTR during real incidents" },
        detail: {
          pt: "Quando uma release degrada a taxa de erro, reverter o ponteiro de tráfego em 5 segundos estanca o impacto antes mesmo de depurar a causa raiz.",
          en: "When a release spikes errors, flipping traffic back in 5 seconds stops user impact before root cause debugging even starts.",
        },
      },
    ],
  },
};
