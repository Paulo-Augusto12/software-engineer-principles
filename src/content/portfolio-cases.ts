import type { LocalizedText } from "@/i18n/config";
import type { PrincipleSlug } from "@/core/principles/catalog";

/**
 * Portfolio case studies shown inside each lab's "In my portfolio" drawer.
 * Replace the starter entries below with your own projects, metrics, and
 * GitHub or live URLs without changing any UI component.
 */
export interface PortfolioCase {
  id: string;
  principleSlug: PrincipleSlug;
  projectName: string;
  isTemplatePlaceholder?: boolean;
  role: LocalizedText;
  context: LocalizedText;
  problem: LocalizedText;
  solution: LocalizedText;
  impactMetrics: LocalizedText[];
  stack: string[];
  repoUrl?: string;
  liveUrl?: string;
}

export const PORTFOLIO_CASES: PortfolioCase[] = [
  {
    id: "case-indexing-1",
    principleSlug: "indexing",
    projectName: "Analytics & Order Search Engine",
    isTemplatePlaceholder: true,
    role: { pt: "Engenheiro Fullstack", en: "Fullstack Engineer" },
    context: {
      pt: "Plataforma com alto volume de registros transacionais filtrados por e-mail, status e período.",
      en: "High-volume transactional platform filtered by email, status, and date range.",
    },
    problem: {
      pt: "Consultas de listagem e busca faziam Sequential Scan completo, ultrapassando 1.2s em p95.",
      en: "Listing and search queries triggered full Sequential Scans, exceeding 1.2s at p95.",
    },
    solution: {
      pt: "Auditoria via EXPLAIN ANALYZE e criação de índices B-Tree compostos alinhados à ordem dos filtros mais seletivos.",
      en: "EXPLAIN ANALYZE profiling followed by composite B-Tree indexes aligned with the most selective filter order.",
    },
    impactMetrics: [
      { pt: "p95 reduzido de 1.240ms para 14ms", en: "p95 reduced from 1,240ms to 14ms" },
      { pt: "CPU do banco caiu 68% em horário de pico", en: "Database CPU dropped 68% at peak load" },
    ],
    stack: ["PostgreSQL", "Drizzle ORM", "Next.js", "EXPLAIN ANALYZE"],
  },
  {
    id: "case-caching-1",
    principleSlug: "caching",
    projectName: "Multi-Tenant Metrics Dashboard",
    isTemplatePlaceholder: true,
    role: { pt: "Engenheiro Fullstack", en: "Fullstack Engineer" },
    context: {
      pt: "Painel gerencial acessado simultaneamente por centenas de usuários consultando agregações pesadas.",
      en: "Executive dashboard accessed concurrently by hundreds of users querying heavy aggregations.",
    },
    problem: {
      pt: "Cada carregamento disparava 6 queries agregadas idênticas no banco relacional.",
      en: "Every page load fired 6 identical analytical aggregation queries against the primary DB.",
    },
    solution: {
      pt: "Camada Cache-Aside com TTL inteligente e invalidação orientada a eventos após mutações críticas.",
      en: "Cache-Aside layer with tuned TTL and event-driven invalidation on critical writes.",
    },
    impactMetrics: [
      { pt: "Cache Hit Ratio de 94%", en: "94% Cache Hit Ratio" },
      { pt: "Tempo de resposta médio < 25ms", en: "Average response time < 25ms" },
    ],
    stack: ["Next.js Cache", "Redis / LRU", "PostgreSQL"],
  },
  {
    id: "case-idempotency-1",
    principleSlug: "idempotency",
    projectName: "Checkout & Billing API",
    isTemplatePlaceholder: true,
    role: { pt: "Backend / Fullstack Engineer", en: "Backend / Fullstack Engineer" },
    context: {
      pt: "Fluxo de pagamento em redes móveis instáveis com retry automático no cliente e webhooks assíncronos.",
      en: "Payment checkout over unstable mobile networks with automatic client retries and webhooks.",
    },
    problem: {
      pt: "Timeouts parciais levavam clientes a reenviar o POST /checkout, gerando cobranças duplicadas.",
      en: "Partial timeouts caused clients to retry POST /checkout, resulting in duplicate charges.",
    },
    solution: {
      pt: "Obrigatoriedade de header Idempotency-Key com constraint UNIQUE transacional persistindo o recibo original.",
      en: "Required Idempotency-Key header backed by a transactional UNIQUE constraint storing the original receipt.",
    },
    impactMetrics: [
      { pt: "0 cobranças duplicadas após rollout", en: "0 duplicate charges after rollout" },
      { pt: "Retries seguros sem impacto na tela do cliente", en: "Safe retries with zero UX impact" },
    ],
    stack: ["TypeScript", "PostgreSQL", "REST API", "Stripe-style Keys"],
  },
  {
    id: "case-rate-limit-1",
    principleSlug: "rate-limit",
    projectName: "Public API Gateway & Auth Protection",
    isTemplatePlaceholder: true,
    role: { pt: "Engenheiro Fullstack", en: "Fullstack Engineer" },
    context: {
      pt: "Endpoints públicos de busca e autenticação expostos a bots e tentativas de brute-force.",
      en: "Public search and authentication endpoints exposed to scraping bots and brute-force attempts.",
    },
    problem: {
      pt: "Rajadas automatizadas consumiam cota de banco e degradavam o tempo de resposta para usuários legítimos.",
      en: "Automated bursts exhausted database quotas and degraded latency for real users.",
    },
    solution: {
      pt: "Middleware com Token Bucket + headers padrão X-RateLimit-Remaining e Retry-After (HTTP 429).",
      en: "Token Bucket middleware emitting standard X-RateLimit-Remaining and Retry-After (HTTP 429) headers.",
    },
    impactMetrics: [
      { pt: "99.8% de uptime durante picos de scraping", en: "99.8% uptime during scraping spikes" },
      { pt: "Redução de 75% em tráfego abusivo na origem", en: "75% drop in abusive origin traffic" },
    ],
    stack: ["Next.js", "Edge / API Route", "Token Bucket", "HTTP 429"],
  },
  {
    id: "case-memoization-1",
    principleSlug: "memoization",
    projectName: "Interactive Financial Grid & Filters",
    isTemplatePlaceholder: true,
    role: { pt: "Frontend / Fullstack Engineer", en: "Frontend / Fullstack Engineer" },
    context: {
      pt: "Interface interativa com milhares de itens filtráveis e gráficos sincronizados em tempo real.",
      en: "Interactive workspace with thousands of filterable rows and synchronized real-time charts.",
    },
    problem: {
      pt: "Cada tecla digitada re-renderizava toda a árvore, causando travamentos visíveis (~180ms/frame).",
      en: "Each keystroke re-rendered the entire component tree, causing visible jank (~180ms/frame).",
    },
    solution: {
      pt: "Profiling com React DevTools, decomposição de estado, useMemo para ordenação/filtro e React.memo + useCallback nos nós folha.",
      en: "React DevTools profiling, state colocation, useMemo for sorting/filtering, and React.memo + useCallback on leaf rows.",
    },
    impactMetrics: [
      { pt: "FPS estável em 60fps durante digitação", en: "Steady 60fps while typing" },
      { pt: "88% menos commits de renderização", en: "88% fewer render commits" },
    ],
    stack: ["React 19", "TypeScript", "React Profiler"],
  },
  {
    id: "case-ux-architecture-1",
    principleSlug: "ux-architecture",
    projectName: "SSR Product Catalog & Instant Actions",
    isTemplatePlaceholder: true,
    role: { pt: "Engenheiro Fullstack", en: "Fullstack Engineer" },
    context: {
      pt: "Aplicação web responsiva utilizada em desktop e mobile 4G com múltiplas chamadas de dados.",
      en: "Responsive web application accessed on desktop and 4G mobile with multiple data dependencies.",
    },
    problem: {
      pt: "Client-side waterfall gerava tela branca prolongada (LCP > 3.8s) e saltos de layout (CLS).",
      en: "Client-side request waterfalls produced blank screens (LCP > 3.8s) and layout shifts (CLS).",
    },
    solution: {
      pt: "Migração para Next.js App Router com Streaming SSR/Suspense, skeletons com dimensões fixas e Optimistic UI com rollback.",
      en: "Migrated to Next.js App Router with Streaming SSR/Suspense, fixed-size skeletons, and Optimistic UI with rollback.",
    },
    impactMetrics: [
      { pt: "LCP caiu de 3.8s para 1.1s", en: "LCP improved from 3.8s to 1.1s" },
      { pt: "CLS praticamente zerado (0.01)", en: "Near-zero CLS (0.01)" },
    ],
    stack: ["Next.js App Router", "React Suspense", "Tailwind CSS", "Web Vitals"],
  },
  {
    id: "case-load-balancing-1",
    principleSlug: "load-balancing",
    projectName: "High-Availability API Cluster",
    isTemplatePlaceholder: true,
    role: { pt: "Engenheiro Fullstack / Cloud", en: "Fullstack / Cloud Engineer" },
    context: {
      pt: "Serviço web crítico com picos previsíveis de acesso em horários comerciais.",
      en: "High traffic web service with predictable business hour peaks.",
    },
    problem: {
      pt: "Instância única saturava memória durante picos e gerava indisponibilidade em reinicializações.",
      en: "A single instance saturated memory under peaks and caused downtime during restarts.",
    },
    solution: {
      pt: "Tornamos a API stateless e distribuímos tráfego com Least Connections + Health Checks ativos.",
      en: "Made the API stateless and routed traffic via Least Connections with active Health Checks.",
    },
    impactMetrics: [
      { pt: "Zero downtime durante upgrades de versão", en: "Zero downtime during version upgrades" },
      { pt: "Escala horizontal linear sob carga 3x", en: "Linear horizontal scaling under 3x load" },
    ],
    stack: ["Reverse Proxy", "Health Checks", "Stateless API", "Docker"],
  },
  {
    id: "case-messaging-1",
    principleSlug: "messaging",
    projectName: "Async Document & Notification Pipeline",
    isTemplatePlaceholder: true,
    role: { pt: "Backend / Fullstack Engineer", en: "Backend / Fullstack Engineer" },
    context: {
      pt: "Fluxo de exportação de relatórios pesados e disparo de e-mails transacionais.",
      en: "Heavy report export pipeline and transactional email dispatch.",
    },
    problem: {
      pt: "Execução síncrona na rota HTTP causava timeouts (504) e falhas em cascata quando o provedor SMTP oscilava.",
      en: "Synchronous execution inside HTTP routes caused 504 timeouts and cascading failures on SMTP hiccups.",
    },
    solution: {
      pt: "Desacoplamento com fila de mensagens, workers paralelos com retry exponencial e Dead Letter Queue para inspeção.",
      en: "Decoupled via message queue, parallel workers with exponential backoff retries, and a Dead Letter Queue.",
    },
    impactMetrics: [
      { pt: "API passou a responder em < 60ms (202 Accepted)", en: "API response dropped to < 60ms (202 Accepted)" },
      { pt: "100% de rastreabilidade de falhas via DLQ", en: "100% failure traceability via DLQ" },
    ],
    stack: ["Message Queue", "Async Workers", "Retry & DLQ", "TypeScript"],
  },
  {
    id: "case-testing-1",
    principleSlug: "testing",
    projectName: "Core Pricing & Software Principles Lab",
    isTemplatePlaceholder: true,
    role: { pt: "Engenheiro Fullstack", en: "Fullstack Engineer" },
    context: {
      pt: "Regras de negócio críticas com alto risco financeiro em caso de regressão silenciosa.",
      en: "Critical business logic carrying high financial risk if a silent regression ships.",
    },
    problem: {
      pt: "Validação manual antes de cada release era lenta e deixava passar casos de borda.",
      en: "Manual pre-release QA was slow and missed subtle edge cases.",
    },
    solution: {
      pt: "Pirâmide de testes automatizados (Vitest unitários + testes de integração + smoke E2E) integrados ao CI.",
      en: "Automated testing pyramid (Vitest unit + integration + E2E smoke tests) enforced in CI.",
    },
    impactMetrics: [
      { pt: "Suíte unitária rodando em < 2 segundos", en: "Unit test suite completing in < 2 seconds" },
      { pt: "Regressões bloqueadas antes do merge", en: "Regressions caught prior to merge" },
    ],
    stack: ["Vitest", "Testing Library", "GitHub Actions", "TypeScript"],
  },
  {
    id: "case-devops-1",
    principleSlug: "devops",
    projectName: "Automated CI/CD & Containerized Environments",
    isTemplatePlaceholder: true,
    role: { pt: "Engenheiro Fullstack / DevOps", en: "Fullstack / DevOps Engineer" },
    context: {
      pt: "Equipe precisava de paridade entre ambiente local, staging e produção com entregas frequentes.",
      en: "Team needed parity across local, staging, and production with frequent releases.",
    },
    problem: {
      pt: "Deploys manuais causavam divergências de ambiente ('na minha máquina funciona') e rollbacks demorados.",
      en: "Manual deploys caused environment drift ('works on my machine') and slow rollbacks.",
    },
    solution: {
      pt: "Docker Compose padronizado, GitHub Actions validando lint/types/tests/build e estratégia de deploy com rollback rápido.",
      en: "Standardized Docker Compose, GitHub Actions enforcing lint/types/tests/build, and fast-rollback deployment flow.",
    },
    impactMetrics: [
      { pt: "Onboarding local reduzido para 1 comando", en: "Local onboarding cut down to 1 command" },
      { pt: "Deploys previsíveis com MTTR em segundos", en: "Predictable releases with sub-second MTTR" },
    ],
    stack: ["GitHub Actions", "Docker Compose", "Vercel", "NeonDB"],
  },
];

export function getCasesForPrinciple(slug: PrincipleSlug): PortfolioCase[] {
  return PORTFOLIO_CASES.filter((c) => c.principleSlug === slug);
}
