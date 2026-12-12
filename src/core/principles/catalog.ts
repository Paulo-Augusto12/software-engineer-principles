import type { LocalizedText } from "@/i18n/config";

export type SectorId =
  | "frontend"
  | "edge"
  | "application"
  | "data"
  | "delivery";

export type PrincipleSlug =
  | "indexing"
  | "caching"
  | "idempotency"
  | "rate-limit"
  | "memoization"
  | "ux-architecture"
  | "load-balancing"
  | "messaging"
  | "testing"
  | "devops";

export type ExecutionMode =
  | "live-postgres"
  | "live-api"
  | "live-react-ssr"
  | "engine-3d";

export interface SectorDefinition {
  id: SectorId;
  order: number;
  name: LocalizedText;
  shortName: LocalizedText;
  description: LocalizedText;
  accentHex: string;
  hubPosition: [number, number, number];
  principleSlugs: PrincipleSlug[];
}

export interface PrincipleDefinition {
  slug: PrincipleSlug;
  sectorId: SectorId;
  order: number;
  executionMode: ExecutionMode;
  accentHex: string;
  name: LocalizedText;
  tagline: LocalizedText;
  summary: LocalizedText;
  whyItMatters: LocalizedText;
  impactHeadline: LocalizedText;
  whenToUse: LocalizedText[];
  tradeOffs: LocalizedText[];
  codeReference: {
    filePath: string;
    symbol: string;
    snippet: string;
  };
}

export const SECTORS: SectorDefinition[] = [
  {
    id: "frontend",
    order: 1,
    name: { pt: "Frontend & Experiência", en: "Frontend & Experience" },
    shortName: { pt: "Frontend", en: "Frontend" },
    description: {
      pt: "Renderização eficiente, percepção instantânea e interfaces resilientes.",
      en: "Efficient rendering, instant perceived speed, and resilient interfaces.",
    },
    accentHex: "#38bdf8",
    hubPosition: [-5.2, 0, 2.4],
    principleSlugs: ["ux-architecture", "memoization"],
  },
  {
    id: "edge",
    order: 2,
    name: { pt: "Borda & Tráfego", en: "Edge & Traffic" },
    shortName: { pt: "Edge / Gateway", en: "Edge / Gateway" },
    description: {
      pt: "Proteção contra abuso e distribuição inteligente de carga sob picos.",
      en: "Abuse protection and smart traffic distribution under heavy spikes.",
    },
    accentHex: "#f59e0b",
    hubPosition: [-2.2, 0, -2.4],
    principleSlugs: ["rate-limit", "load-balancing"],
  },
  {
    id: "application",
    order: 3,
    name: { pt: "Aplicação & Confiabilidade", en: "Application & Reliability" },
    shortName: { pt: "API / Core", en: "API / Core" },
    description: {
      pt: "Respostas em milissegundos e transações seguras mesmo sob falhas de rede.",
      en: "Millisecond responses and safe transactions even across network failures.",
    },
    accentHex: "#a855f7",
    hubPosition: [1.2, 0, 2.2],
    principleSlugs: ["caching", "idempotency"],
  },
  {
    id: "data",
    order: 4,
    name: { pt: "Dados & Assincronismo", en: "Data & Async Processing" },
    shortName: { pt: "Dados / Filas", en: "Data / Queues" },
    description: {
      pt: "Consultas em escala logarítmica e desacoplamento via filas e workers.",
      en: "Logarithmic-time queries and decoupled workloads via queues and workers.",
    },
    accentHex: "#10b981",
    hubPosition: [4.8, 0, -1.6],
    principleSlugs: ["indexing", "messaging"],
  },
  {
    id: "delivery",
    order: 5,
    name: { pt: "Qualidade & Entrega", en: "Quality & Delivery" },
    shortName: { pt: "QA / DevOps", en: "QA / DevOps" },
    description: {
      pt: "Prevenção de regressões e deploys contínuos com downtime zero.",
      en: "Regression prevention and continuous zero-downtime deployments.",
    },
    accentHex: "#f43f5e",
    hubPosition: [0.2, 0, -5.0],
    principleSlugs: ["testing", "devops"],
  },
];

export const PRINCIPLES: PrincipleDefinition[] = [
  {
    slug: "indexing",
    sectorId: "data",
    order: 1,
    executionMode: "live-postgres",
    accentHex: "#10b981",
    name: { pt: "Uso de Índices", en: "Database Indexing" },
    tagline: {
      pt: "Seq Scan O(N) contra B Tree Index Scan O(log N)",
      en: "O(N) Seq Scan versus O(log N) B Tree Index Scan",
    },
    summary: {
      pt: "Compare buscas reais em 50.000 registros no PostgreSQL e Neon e inspecione o EXPLAIN ANALYZE junto da árvore B Tree em 3D.",
      en: "Compare live queries across 50,000 PostgreSQL and Neon rows with real EXPLAIN ANALYZE output and a 3D B Tree.",
    },
    whyItMatters: {
      pt: "Sem índices adequados, cada consulta percorre a tabela inteira, saturando CPU e I/O conforme a base cresce.",
      en: "Without proper indexes, every query scans the entire table, saturating CPU and disk I/O as data scales.",
    },
    impactHeadline: {
      pt: "Até 100x menos latência em leituras",
      en: "Up to 100x faster read latency",
    },
    whenToUse: [
      {
        pt: "Colunas usadas frequentemente em WHERE, JOIN, ORDER BY e filtros compostos.",
        en: "Columns frequently used in WHERE, JOIN, ORDER BY, and composite filters.",
      },
      {
        pt: "Tabelas que crescem continuamente e exigem buscas seletivas de baixa latência.",
        en: "Continuously growing tables requiring low-latency selective lookups.",
      },
    ],
    tradeOffs: [
      {
        pt: "Aumenta custo de escrita (INSERT/UPDATE/DELETE) pois o índice precisa ser mantido.",
        en: "Adds write overhead (INSERT/UPDATE/DELETE) to keep index pages updated.",
      },
      {
        pt: "Consome armazenamento e memória RAM extra (evite indexar colunas de baixa seletividade isoladas).",
        en: "Consumes extra disk and memory (avoid indexing low-cardinality columns alone).",
      },
    ],
    codeReference: {
      filePath: "src/infra/db/schema.ts",
      symbol: "benchmarkRecords",
      snippet: `// B-Tree index on email_indexed vs unindexed email_unindexed
export const benchmarkRecords = pgTable("benchmark_records", {
  id: serial("id").primaryKey(),
  emailIndexed: text("email_indexed").notNull(),
  emailUnindexed: text("email_unindexed").notNull(),
  categoryIndexed: text("category_indexed").notNull(),
  categoryUnindexed: text("category_unindexed").notNull(),
  amountCents: integer("amount_cents").notNull(),
}, (t) => [
  index("idx_benchmark_email").on(t.emailIndexed),
  index("idx_benchmark_category").on(t.categoryIndexed),
]);`,
    },
  },
  {
    slug: "caching",
    sectorId: "application",
    order: 2,
    executionMode: "live-api",
    accentHex: "#a855f7",
    name: { pt: "Cacheamento", en: "Caching" },
    tagline: {
      pt: "Cache aside, TTL e invalidação sob demanda",
      en: "Cache aside, TTL and on demand invalidation",
    },
    summary: {
      pt: "Observe agregações pesadas sendo servidas direto da memória em milissegundos, controlando TTL e invalidação.",
      en: "Watch expensive aggregations served from memory in milliseconds while tuning TTL and invalidation.",
    },
    whyItMatters: {
      pt: "Evita recomputações e consultas repetidas ao banco, reduzindo custos de infra e p95 sob alta concorrência.",
      en: "Avoids repeated DB hits and heavy recomputation, lowering infrastructure cost and p95 latency.",
    },
    impactHeadline: {
      pt: "90%+ de redução de carga no banco",
      en: "90%+ reduction in database load",
    },
    whenToUse: [
      {
        pt: "Dados muito lidos e pouco alterados (catálogos, dashboards, agregações, configurações).",
        en: "Read-heavy, infrequently mutated data (catalogs, dashboards, aggregations, configs).",
      },
      {
        pt: "Endpoints de agregação caros ou chamadas externas com limites de cota.",
        en: "Expensive analytical queries or rate-limited external API calls.",
      },
    ],
    tradeOffs: [
      {
        pt: "Risco de dados desatualizados (stale data) se a estratégia de invalidação ou TTL falhar.",
        en: "Risk of stale data if invalidation or TTL strategy is poorly designed.",
      },
      {
        pt: "Cache Stampede / Thundering Herd quando chaves populares expiram simultaneamente.",
        en: "Cache stampede / thundering herd when hot keys expire simultaneously.",
      },
    ],
    codeReference: {
      filePath: "src/core/engines/cache-engine.ts",
      symbol: "TtlLruCache",
      snippet: `// Cache-Aside pattern with TTL + LRU eviction
const hit = cache.get(key);
if (hit) return { data: hit.value, source: "CACHE_HIT" };

const fresh = await computeExpensiveQuery();
cache.set(key, fresh, ttlMs);
return { data: fresh, source: "CACHE_MISS" };`,
    },
  },
  {
    slug: "idempotency",
    sectorId: "application",
    order: 3,
    executionMode: "live-postgres",
    accentHex: "#8b5cf6",
    name: { pt: "Idempotência", en: "Idempotency" },
    tagline: {
      pt: "Retries seguros sem cobranças duplicadas",
      en: "Safe retries without duplicate charges",
    },
    summary: {
      pt: "Dispare cliques duplos e tempestades de retry em um checkout real com e sem chave de idempotência persistida.",
      en: "Trigger double clicks and retry storms on a real checkout API with and without persisted idempotency keys.",
    },
    whyItMatters: {
      pt: "Em redes reais, timeouts acontecem depois do servidor processar o pedido; sem idempotência, retries duplicam cobranças e pedidos.",
      en: "On real networks, timeouts occur after server processing; without idempotency, retries cause duplicate charges.",
    },
    impactHeadline: {
      pt: "Zero cobranças duplicadas em retries",
      en: "Zero duplicate charges under retries",
    },
    whenToUse: [
      {
        pt: "Pagamentos, criação de pedidos, webhooks, envio de notificações e transferências.",
        en: "Payments, order creation, webhooks, notifications, and ledger transfers.",
      },
      {
        pt: "Qualquer operação POST mutável sujeita a retry automático de clientes ou filas.",
        en: "Any mutable POST operation subject to automatic client or queue retries.",
      },
    ],
    tradeOffs: [
      {
        pt: "Exige armazenamento dedicado para chaves e respostas com política de expiração (TTL).",
        en: "Requires persistent storage for keys and cached responses with an expiration policy.",
      },
      {
        pt: "Precisa lidar com concorrência simultânea (locks / UNIQUE constraints no banco).",
        en: "Must handle concurrent in-flight requests via locks or database UNIQUE constraints.",
      },
    ],
    codeReference: {
      filePath: "src/app/api/labs/idempotency/route.ts",
      symbol: "POST",
      snippet: `// Persist idempotency key atomically alongside the ledger write
const existing = await findIdempotencyKey(key);
if (existing) {
  return Response.json({ ...existing.response, replayed: true });
}
const payment = await createPaymentWithKey(key, payload);
return Response.json({ ...payment, replayed: false }, { status: 201 });`,
    },
  },
  {
    slug: "rate-limit",
    sectorId: "edge",
    order: 4,
    executionMode: "live-api",
    accentHex: "#f59e0b",
    name: { pt: "Rate Limit", en: "Rate Limiting" },
    tagline: {
      pt: "Token Bucket & Sliding Window na borda",
      en: "Token Bucket & Sliding Window at the edge",
    },
    summary: {
      pt: "Dispare rajadas reais de requisições contra a API e veja comportas 3D aceitando (200) e contendo excessos (429).",
      en: "Fire real request bursts at the API and watch 3D gates accept (200) and throttle excess traffic (429).",
    },
    whyItMatters: {
      pt: "Protege APIs contra ataques DDoS, scraping abusivo, bots e vizinhos barulhentos que derrubariam o sistema.",
      en: "Protects APIs from DDoS, scraping, bots, and noisy neighbors that would otherwise degrade the system.",
    },
    impactHeadline: {
      pt: "Estabilidade garantida sob rajadas",
      en: "Guaranteed stability under burst load",
    },
    whenToUse: [
      {
        pt: "Endpoints públicos, login/autenticação, geração de OTP e APIs com custos por chamada.",
        en: "Public endpoints, auth/login flows, OTP generation, and metered APIs.",
      },
      {
        pt: "Sistemas multi-tenant que precisam garantir fairness por cliente ou plano.",
        en: "Multi-tenant platforms enforcing per-client or per-plan fairness.",
      },
    ],
    tradeOffs: [
      {
        pt: "Limites rígidos demais podem gerar falsos positivos em usuários atrás de NAT corporativo.",
        en: "Overly strict limits can cause false positives for users sharing corporate NAT IPs.",
      },
      {
        pt: "Em clusters distribuídos exige estado compartilhado (ex: Redis) com latência adicional mínima.",
        en: "Distributed deployments require shared state (e.g., Redis) with minor latency overhead.",
      },
    ],
    codeReference: {
      filePath: "src/core/engines/rate-limiter.ts",
      symbol: "TokenBucketLimiter",
      snippet: `// Refill tokens proportionally to elapsed time and consume 1
const elapsedSec = (now - bucket.lastRefill) / 1000;
bucket.tokens = Math.min(capacity, bucket.tokens + elapsedSec * refillRate);
if (bucket.tokens < 1) {
  return { allowed: false, status: 429, retryAfterMs };
}
bucket.tokens -= 1;
return { allowed: true, status: 200, remaining: Math.floor(bucket.tokens) };`,
    },
  },
  {
    slug: "memoization",
    sectorId: "frontend",
    order: 5,
    executionMode: "live-react-ssr",
    accentHex: "#38bdf8",
    name: { pt: "Memoização", en: "Memoization" },
    tagline: {
      pt: "Eliminando cascatas de render e recálculos caros",
      en: "Eliminating render cascades and expensive recomputations",
    },
    summary: {
      pt: "Interaja com uma árvore React ao vivo e observe pulsos 3D mostrando renders evitados e ganho de fluidez.",
      en: "Interact with a live React component tree and watch 3D pulses expose avoided renders and FPS gains.",
    },
    whyItMatters: {
      pt: "Re-renders desnecessários e computações O(N) por tecla travam a main thread, degradando INP e fluidez visual.",
      en: "Unnecessary re-renders and per-keystroke O(N) computations block the main thread, hurting INP and fluidity.",
    },
    impactHeadline: {
      pt: "60 FPS estáveis e até 85% menos renders",
      en: "Smooth 60 FPS and up to 85% fewer renders",
    },
    whenToUse: [
      {
        pt: "Listas densas, gráficos, tabelas filtráveis e transformações custosas derivadas de estado.",
        en: "Dense lists, charts, filterable tables, and costly derived computations.",
      },
      {
        pt: "Componentes filhos puros recebendo props estáveis dentro de pais que atualizam com frequência.",
        en: "Pure child components with stable props inside frequently updating parents.",
      },
    ],
    tradeOffs: [
      {
        pt: "Memoização prematura em componentes triviais adiciona complexidade e overhead de comparação.",
        en: "Premature memoization on trivial components adds complexity and comparison overhead.",
      },
      {
        pt: "Referências instáveis (objetos/funções inline) quebram React.memo silenciosamente se não forem cuidadas.",
        en: "Unstable inline object/function references silently defeat React.memo.",
      },
    ],
    codeReference: {
      filePath: "src/features/labs/memoization/MemoizationLab.tsx",
      symbol: "MemoizedRow",
      snippet: `// Stable derived list + memoized leaf nodes prevent cascade re-renders
const filtered = useMemo(
  () => computeExpensiveRanking(items, query),
  [items, query]
);
const MemoizedRow = memo(function Row({ item, onSelect }: RowProps) {
  return <RowCard item={item} onSelect={onSelect} />;
});`,
    },
  },
  {
    slug: "ux-architecture",
    sectorId: "frontend",
    order: 6,
    executionMode: "live-react-ssr",
    accentHex: "#0ea5e9",
    name: { pt: "Arquitetura de UX", en: "UX Architecture" },
    tagline: {
      pt: "Streaming SSR, Optimistic UI, Skeletons & Responsividade",
      en: "Streaming SSR, Optimistic UI, Skeletons & Responsiveness",
    },
    summary: {
      pt: "Compare uma UX bloqueante (waterfall, CLS e spinner travado) contra Streaming SSR, Optimistic UI com rollback e adaptação entre telas.",
      en: "Contrast a blocking UX (waterfall, CLS, and frozen spinner) against Streaming SSR, Optimistic UI with rollback, and responsive layouts.",
    },
    whyItMatters: {
      pt: "Engenharia de frontend não é só estética: performance percebida e feedback imediato impactam diretamente conversão e retenção.",
      en: "Frontend engineering is more than visuals: perceived performance and immediate feedback directly drive conversion and retention.",
    },
    impactHeadline: {
      pt: "Feedback < 50ms e Zero Layout Shift (CLS)",
      en: "< 50ms perceived feedback & Zero CLS",
    },
    whenToUse: [
      {
        pt: "Dashboards com múltiplas fontes lentas (use Streaming/Suspense para renderizar por prioridade).",
        en: "Dashboards with multiple slow sources (use Streaming/Suspense to render by priority).",
      },
      {
        pt: "Interações frequentes (curtidas, favoritos, status, kanban) onde Optimistic UI elimina espera.",
        en: "Frequent actions (likes, toggles, status updates) where Optimistic UI removes wait time.",
      },
    ],
    tradeOffs: [
      {
        pt: "Optimistic UI exige lógica confiável de rollback e retorno claro quando o servidor rejeita a ação.",
        en: "Optimistic UI requires solid rollback logic and clear error feedback on server rejection.",
      },
      {
        pt: "Skeletons mal dimensionados causam layout shift em vez de preveni-lo.",
        en: "Poorly sized skeletons cause layout shifts instead of preventing them.",
      },
    ],
    codeReference: {
      filePath: "src/features/labs/ux-architecture/UxArchitectureLab.tsx",
      symbol: "optimisticToggle",
      snippet: `// Optimistic UI with automatic rollback on simulated failure
const previous = items;
setItems(applyOptimisticUpdate(previous, id));
try {
  await persistAction(id);
} catch {
  setItems(previous); // Rollback cleanly
  notifyRollback();
}`,
    },
  },
  {
    slug: "load-balancing",
    sectorId: "edge",
    order: 7,
    executionMode: "engine-3d",
    accentHex: "#f97316",
    name: { pt: "Load Balancing", en: "Load Balancing" },
    tagline: {
      pt: "Round Robin, Least Connections & Failover em 3D",
      en: "Round Robin, Least Connections & 3D Failover",
    },
    summary: {
      pt: "Controle o tráfego, alterne algoritmos e clique em servidores 3D para derrubá-los testando Health Checks e failover automático.",
      en: "Adjust traffic load, switch algorithms, and click 3D server nodes to knock them offline and verify automatic failover.",
    },
    whyItMatters: {
      pt: "Um único servidor é um ponto único de falha; balanceamento permite escalar horizontalmente e manter disponibilidade mesmo com quedas.",
      en: "A single server is a single point of failure; load balancing enables horizontal scaling and high availability.",
    },
    impactHeadline: {
      pt: "Alta disponibilidade com failover automático",
      en: "High availability with automatic failover",
    },
    whenToUse: [
      {
        pt: "Serviços stateless que precisam escalar horizontalmente ou suportar janelas de manutenção sem queda.",
        en: "Stateless services scaling horizontally or needing zero-downtime maintenance.",
      },
      {
        pt: "Cargas heterogêneas onde Least Connections ou Weighted distribuem melhor que Round Robin puro.",
        en: "Heterogeneous workloads where Least Connections or Weighted outperform plain Round Robin.",
      },
    ],
    tradeOffs: [
      {
        pt: "Exige que a aplicação seja stateless (sessões e uploads devem ficar em storage externo).",
        en: "Requires stateless application instances (sessions/uploads must live in external stores).",
      },
      {
        pt: "Health checks mal calibrados podem remover nós saudáveis ou demorar para detectar falhas.",
        en: "Misconfigured health checks can evict healthy nodes or react too slowly to outages.",
      },
    ],
    codeReference: {
      filePath: "src/core/engines/load-balancer.ts",
      symbol: "routeRequest",
      snippet: `// Select healthiest node via Round Robin, Least Connections, or Weighted
const healthy = nodes.filter((n) => n.healthy);
if (healthy.length === 0) return { ok: false, status: 503 };
const target = strategy === "least-connections"
  ? healthy.reduce((a, b) => (a.activeConnections <= b.activeConnections ? a : b))
  : healthy[cursor % healthy.length];`,
    },
  },
  {
    slug: "messaging",
    sectorId: "data",
    order: 8,
    executionMode: "engine-3d",
    accentHex: "#14b8a6",
    name: { pt: "Mensageria", en: "Messaging & Queues" },
    tagline: {
      pt: "Produtores, Filas, Workers, Backpressure & DLQ",
      en: "Producers, Queues, Workers, Backpressure & DLQ",
    },
    summary: {
      pt: "Compare processamento síncrono travando a API vs. filas assíncronas com workers escaláveis, retries e Dead Letter Queue em 3D.",
      en: "Compare synchronous API bottlenecks vs. async queues with scalable workers, retries, and a 3D Dead Letter Queue.",
    },
    whyItMatters: {
      pt: "Desacopla serviços, absorve picos abruptos (load leveling) e impede que tarefas lentas bloqueiem o usuário final.",
      en: "Decouples services, absorbs sudden traffic spikes (load leveling), and keeps slow work off the request path.",
    },
    impactHeadline: {
      pt: "Respostas imediatas (202 Accepted) sob picos",
      en: "Instant 202 Accepted responses under spikes",
    },
    whenToUse: [
      {
        pt: "Envio de e-mails, geração de PDFs/relatórios, processamento de mídia, webhooks e integrações externas.",
        en: "Emails, PDF/report generation, media processing, webhooks, and third-party syncs.",
      },
      {
        pt: "Sistemas orientados a eventos que precisam de resiliência a falhas temporárias.",
        en: "Event-driven architectures requiring resilience against transient downstream failures.",
      },
    ],
    tradeOffs: [
      {
        pt: "Introduz consistência eventual e maior complexidade operacional (observabilidade, ordenação, DLQ).",
        en: "Introduces eventual consistency and operational complexity (observability, ordering, DLQ).",
      },
      {
        pt: "Consumidores devem ser idempotentes devido à entrega at-least-once.",
        en: "Consumers must be idempotent due to at-least-once delivery semantics.",
      },
    ],
    codeReference: {
      filePath: "src/core/engines/messaging-engine.ts",
      symbol: "MessagingBroker",
      snippet: `// Retry with bounded attempts before routing poison messages to DLQ
if (failed) {
  if (msg.attempts >= maxRetries) {
    dlq.push({ ...msg, status: "dead-letter" });
  } else {
    queue.push({ ...msg, attempts: msg.attempts + 1 });
  }
}`,
    },
  },
  {
    slug: "testing",
    sectorId: "delivery",
    order: 9,
    executionMode: "engine-3d",
    accentHex: "#f43f5e",
    name: { pt: "Testes", en: "Automated Testing" },
    tagline: {
      pt: "Pirâmide de Testes & Injeção de Mutações ao vivo",
      en: "Testing Pyramid & Live Mutation Injection",
    },
    summary: {
      pt: "Injete bugs propositais em uma regra de negócio real e veja em 3D qual camada (Unit, Integration, E2E) intercepta a regressão.",
      en: "Inject intentional bugs into real business logic and watch in 3D which layer (Unit, Integration, E2E) catches the regression.",
    },
    whyItMatters: {
      pt: "Permite refatorar e fazer deploy com confiança, reduzindo bugs em produção e o custo exponencial de correção tardia.",
      en: "Enables fearless refactoring and deployments while slashing production bugs and late-stage fix costs.",
    },
    impactHeadline: {
      pt: "Feedback em milissegundos antes do merge",
      en: "Millisecond feedback before code merges",
    },
    whenToUse: [
      {
        pt: "Unitários para regras de negócio puras e algoritmos; Integração para contratos/APIs/DB; E2E para fluxos críticos.",
        en: "Unit tests for pure domain logic; Integration for API/DB contracts; E2E for critical user journeys.",
      },
      {
        pt: "Sempre que corrigir um bug em produção, adicione um teste de regressão que reproduza a falha.",
        en: "Whenever fixing a production bug, add a regression test reproducing the failure first.",
      },
    ],
    tradeOffs: [
      {
        pt: "Excesso de testes E2E deixa o CI lento e frágil (flaky tests); equilibre o formato de pirâmide/troféu.",
        en: "Over-relying on E2E creates slow, flaky CI pipelines; keep a balanced testing pyramid/trophy.",
      },
      {
        pt: "Cobertura de 100% de linhas não garante qualidade; o peso real está nas asserções e nas mutações bloqueadas.",
        en: "100% line coverage alone does not prove safety; assertion quality and caught mutations matter more.",
      },
    ],
    codeReference: {
      filePath: "src/core/engines/test-mutation-engine.ts",
      symbol: "runMutationSuite",
      snippet: `// Evaluate real pricing logic with optional injected mutant bugs
export function calculateOrderTotal(input: OrderInput, mutant?: MutantId) {
  const subtotal = input.items.reduce((acc, i) => acc + i.price * i.qty, 0);
  const discount = mutant === "skip-discount" ? 0 : subtotal * input.discountRate;
  return Math.max(0, subtotal - discount + input.shipping);
}`,
    },
  },
  {
    slug: "devops",
    sectorId: "delivery",
    order: 10,
    executionMode: "engine-3d",
    accentHex: "#ec4899",
    name: { pt: "DevOps", en: "DevOps & CI/CD" },
    tagline: {
      pt: "Pipeline CI/CD, Canary, Blue Green e rollback instantâneo",
      en: "CI/CD Pipeline, Canary, Blue Green and instant rollback",
    },
    summary: {
      pt: "Dispare deploys por um pipeline 3D (Lint → Test → Build → Deploy), injete erro em produção e acione rollback com downtime zero.",
      en: "Trigger deployments through a 3D pipeline (Lint → Test → Build → Deploy), inject a prod anomaly, and execute instant rollback.",
    },
    whyItMatters: {
      pt: "Automatiza entregas repetíveis, reduz erro humano e transforma incidentes graves em rollbacks de segundos.",
      en: "Automates repeatable releases, eliminates manual drift, and turns outages into sub-second rollbacks.",
    },
    impactHeadline: {
      pt: "Downtime zero e MTTR em segundos",
      en: "Zero downtime & sub-second MTTR",
    },
    whenToUse: [
      {
        pt: "CI automatizado em todo Pull Request (lint, typecheck, testes e build), já configurado neste repositório.",
        en: "Automated CI on every Pull Request (lint, typecheck, tests, and build), already wired in this repo.",
      },
      {
        pt: "Blue-Green ou Canary para releases críticos onde validar tráfego real antes de 100% reduz risco.",
        en: "Blue-Green or Canary for critical releases where validating live traffic before 100% rollout minimizes blast radius.",
      },
    ],
    tradeOffs: [
      {
        pt: "Estratégias Blue-Green/Canary exigem migrations de banco retrocompatíveis (expand-and-contract).",
        en: "Blue-Green/Canary requires backward-compatible DB migrations (expand-and-contract pattern).",
      },
      {
        pt: "Custo temporário de infraestrutura duplicada durante a janela de transição.",
        en: "Temporary duplicate infrastructure cost during the traffic switchover window.",
      },
    ],
    codeReference: {
      filePath: ".github/workflows/ci.yml",
      symbol: "CI Pipeline",
      snippet: `# Real GitHub Actions CI running on every push & PR in this repo
jobs:
  quality:
    steps:
      - run: npm ci
      - run: npm run lint
      - run: npx tsc --noEmit
      - run: npm run test
      - run: npm run build`,
    },
  },
];

export function getPrincipleBySlug(slug: string): PrincipleDefinition | undefined {
  return PRINCIPLES.find((p) => p.slug === slug);
}

export function getSectorById(id: SectorId): SectorDefinition {
  const found = SECTORS.find((s) => s.id === id);
  if (!found) {
    throw new Error(`Unknown sector id: ${id}`);
  }
  return found;
}
