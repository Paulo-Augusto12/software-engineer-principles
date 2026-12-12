import type { LocalizedText } from "@/i18n/config";
import type { PrincipleSlug } from "./catalog";

export type StationIconKind =
  | "user"
  | "database"
  | "search"
  | "cache"
  | "shield"
  | "gateway"
  | "server"
  | "queue"
  | "worker"
  | "dlq"
  | "react"
  | "browser"
  | "tests"
  | "pipeline";

export interface DiagramStation {
  label: LocalizedText;
  icon: StationIconKind;
  tone?: "neutral" | "good" | "warn" | "bad";
}

export interface FlowDiagramSpec {
  slug: PrincipleSlug;
  questionTitle: LocalizedText;
  without: {
    heading: LocalizedText;
    leftStation: DiagramStation;
    rightStation: DiagramStation;
    topLeftNote: LocalizedText;
    topRightNote: LocalizedText;
    bottomReturnNote: LocalizedText;
    orbColor: string;
    orbDurationSec: number;
  };
  withPrinciple: {
    heading: LocalizedText;
    leftStation: DiagramStation;
    middleStation: DiagramStation;
    bottomStation: DiagramStation;
    rightStation: DiagramStation;
    step1: LocalizedText; // above left station
    step2: LocalizedText; // above middle station
    step3: LocalizedText; // beside bottom station
    step4: LocalizedText; // above right station
    step5: LocalizedText; // along bottom return track
    orbColor: string;
    orbDurationSec: number;
  };
}

export const FLOW_DIAGRAMS: Record<PrincipleSlug, FlowDiagramSpec> = {
  indexing: {
    slug: "indexing",
    questionTitle: {
      pt: "Como funciona um Índice no Banco?",
      en: "How does a Database Index work?",
    },
    without: {
      heading: { pt: "Consulta sem índice", en: "Query without an index" },
      leftStation: { label: { pt: "APLICAÇÃO", en: "APP" }, icon: "user" },
      rightStation: { label: { pt: "TABELA 50K", en: "50K TABLE" }, icon: "database", tone: "warn" },
      topLeftNote: { pt: "Envia WHERE email = ...", en: "Sends WHERE email = ..." },
      topRightNote: { pt: "Lê todas as 50.000 linhas", en: "Scans all 50,000 rows" },
      bottomReturnNote: { pt: "Resposta lenta (Seq Scan O(N))", en: "Slow response (Seq Scan O(N))" },
      orbColor: "#f59e0b",
      orbDurationSec: 5.2,
    },
    withPrinciple: {
      heading: { pt: "Consulta com índice B Tree", en: "Query with a B Tree index" },
      leftStation: { label: { pt: "APLICAÇÃO", en: "APP" }, icon: "user" },
      middleStation: { label: { pt: "ÍNDICE B TREE", en: "B TREE INDEX" }, icon: "search", tone: "good" },
      bottomStation: { label: { pt: "PÁGINA EXATA", en: "EXACT PAGE" }, icon: "database", tone: "good" },
      rightStation: { label: { pt: "RESULTADO", en: "RESULT" }, icon: "server", tone: "good" },
      step1: { pt: "1) Consulta chega com filtro", en: "1) Query arrives with filter" },
      step2: { pt: "2) Navega na árvore em 3 saltos", en: "2) Traverses tree in 3 hops" },
      step3: { pt: "3) Vai direto ao endereço da linha", en: "3) Jumps straight to row address" },
      step4: { pt: "4) Lê só o bloco necessário", en: "4) Reads only needed block" },
      step5: { pt: "5) Entrega em fração de ms", en: "5) Returns in sub millisecond" },
      orbColor: "#10b981",
      orbDurationSec: 2.6,
    },
  },

  caching: {
    slug: "caching",
    questionTitle: {
      pt: "Como funciona o Cacheamento?",
      en: "How does Caching work?",
    },
    without: {
      heading: { pt: "API sem cache", en: "API without caching" },
      leftStation: { label: { pt: "USUÁRIO", en: "USER" }, icon: "user" },
      rightStation: { label: { pt: "BANCO ORIGEM", en: "ORIGIN DB" }, icon: "database", tone: "warn" },
      topLeftNote: { pt: "Pede relatório repetido", en: "Requests same report" },
      topRightNote: { pt: "Recalcula SUM e GROUP BY", en: "Recomputes SUM and GROUP BY" },
      bottomReturnNote: { pt: "Toda visita espera ~185 ms", en: "Every request waits ~185 ms" },
      orbColor: "#f59e0b",
      orbDurationSec: 5.0,
    },
    withPrinciple: {
      heading: { pt: "API com Cache Aside e TTL", en: "API with Cache Aside and TTL" },
      leftStation: { label: { pt: "USUÁRIO", en: "USER" }, icon: "user" },
      middleStation: { label: { pt: "CACHE MEMÓRIA", en: "MEMORY CACHE" }, icon: "cache", tone: "good" },
      bottomStation: { label: { pt: "BANCO ORIGEM", en: "ORIGIN DB" }, icon: "database" },
      rightStation: { label: { pt: "RESPOSTA HIT", en: "HIT RESPONSE" }, icon: "server", tone: "good" },
      step1: { pt: "1) Requisição pede a chave", en: "1) Request looks up key" },
      step2: { pt: "2) Verifica se já está na RAM", en: "2) Checks memory store first" },
      step3: { pt: "3) Só vai ao banco no MISS", en: "3) Hits DB only on MISS" },
      step4: { pt: "4) Salva resultado com TTL", en: "4) Stores value with TTL" },
      step5: { pt: "5) Próximas visitas voltam em < 1 ms", en: "5) Next visits return under 1 ms" },
      orbColor: "#10b981",
      orbDurationSec: 2.5,
    },
  },

  idempotency: {
    slug: "idempotency",
    questionTitle: {
      pt: "Como funciona a Idempotência?",
      en: "How does Idempotency work?",
    },
    without: {
      heading: { pt: "Checkout sem chave única", en: "Checkout without a unique key" },
      leftStation: { label: { pt: "CHECKOUT", en: "CHECKOUT" }, icon: "user" },
      rightStation: { label: { pt: "LEDGER", en: "LEDGER" }, icon: "database", tone: "bad" },
      topLeftNote: { pt: "Rede cai e reenvia POST 5x", en: "Network drops and retries 5x" },
      topRightNote: { pt: "Trata cada retry como novo", en: "Treats each retry as brand new" },
      bottomReturnNote: { pt: "Cliente cobrado várias vezes", en: "Customer charged multiple times" },
      orbColor: "#f43f5e",
      orbDurationSec: 4.4,
    },
    withPrinciple: {
      heading: { pt: "Checkout com Idempotency Key", en: "Checkout with Idempotency Key" },
      leftStation: { label: { pt: "CHECKOUT", en: "CHECKOUT" }, icon: "user" },
      middleStation: { label: { pt: "DEDUP SHIELD", en: "DEDUP SHIELD" }, icon: "shield", tone: "good" },
      bottomStation: { label: { pt: "CHAVES UNIQUE", en: "UNIQUE KEYS" }, icon: "database", tone: "good" },
      rightStation: { label: { pt: "LEDGER 1X", en: "SINGLE LEDGER" }, icon: "server", tone: "good" },
      step1: { pt: "1) Envia chave fixa no header", en: "1) Sends fixed header key" },
      step2: { pt: "2) Checa se chave já existe", en: "2) Checks if key exists" },
      step3: { pt: "3) Trava chave UNIQUE no banco", en: "3) Locks UNIQUE key in DB" },
      step4: { pt: "4) Grava exatamente 1 cobrança", en: "4) Writes exactly 1 charge" },
      step5: { pt: "5) Retries devolvem recibo salvo", en: "5) Retries replay saved receipt" },
      orbColor: "#10b981",
      orbDurationSec: 2.8,
    },
  },

  "rate-limit": {
    slug: "rate-limit",
    questionTitle: {
      pt: "Como funciona o Rate Limit?",
      en: "How does Rate Limiting work?",
    },
    without: {
      heading: { pt: "API exposta sem limite", en: "Unprotected API without limits" },
      leftStation: { label: { pt: "BOT / RAJADA", en: "BOT / BURST" }, icon: "user", tone: "bad" },
      rightStation: { label: { pt: "API ORIGEM", en: "ORIGIN API" }, icon: "server", tone: "bad" },
      topLeftNote: { pt: "Dispara centenas de req/s", en: "Fires hundreds of req/s" },
      topRightNote: { pt: "Aceita tudo até saturar CPU", en: "Accepts all until CPU stalls" },
      bottomReturnNote: { pt: "Lentidão e queda para todos", en: "Outage for real users too" },
      orbColor: "#f43f5e",
      orbDurationSec: 2.4,
    },
    withPrinciple: {
      heading: { pt: "API protegida na borda", en: "API protected at the edge" },
      leftStation: { label: { pt: "CLIENTES", en: "CLIENTS" }, icon: "user" },
      middleStation: { label: { pt: "RATE LIMITER", en: "RATE LIMITER" }, icon: "gateway", tone: "good" },
      bottomStation: { label: { pt: "TOKEN BUCKET", en: "TOKEN BUCKET" }, icon: "cache", tone: "warn" },
      rightStation: { label: { pt: "API SAUDÁVEL", en: "HEALTHY API" }, icon: "server", tone: "good" },
      step1: { pt: "1) Rajada chega na borda", en: "1) Traffic burst hits edge" },
      step2: { pt: "2) Tenta consumir 1 ficha", en: "2) Attempts to take 1 token" },
      step3: { pt: "3) Balde recarrega em ritmo fixo", en: "3) Bucket refills at fixed rate" },
      step4: { pt: "4) Tráfego válido segue (200)", en: "4) Valid traffic passes (200)" },
      step5: { pt: "5) Excesso barra cedo (429)", en: "5) Excess blocked early (429)" },
      orbColor: "#10b981",
      orbDurationSec: 2.8,
    },
  },

  memoization: {
    slug: "memoization",
    questionTitle: {
      pt: "Como funciona a Memoização?",
      en: "How does Memoization work?",
    },
    without: {
      heading: { pt: "React sem memoização", en: "React without memoization" },
      leftStation: { label: { pt: "ESTADO PAI", en: "PARENT STATE" }, icon: "browser" },
      rightStation: { label: { pt: "LISTA PESADA", en: "HEAVY LIST" }, icon: "react", tone: "bad" },
      topLeftNote: { pt: "Contador simples muda", en: "Simple counter updates" },
      topRightNote: { pt: "Recalcula toda a lista cara", en: "Recomputes entire heavy list" },
      bottomReturnNote: { pt: "Queda de FPS e interface travada", en: "FPS drop and janky typing" },
      orbColor: "#f43f5e",
      orbDurationSec: 4.5,
    },
    withPrinciple: {
      heading: { pt: "React com memo e useMemo", en: "React with memo and useMemo" },
      leftStation: { label: { pt: "ESTADO PAI", en: "PARENT STATE" }, icon: "browser" },
      middleStation: { label: { pt: "REACT.MEMO", en: "REACT.MEMO" }, icon: "shield", tone: "good" },
      bottomStation: { label: { pt: "CACHE USEMEMO", en: "USEMEMO CACHE" }, icon: "cache", tone: "good" },
      rightStation: { label: { pt: "LISTA INTACTA", en: "CALM LIST" }, icon: "react", tone: "good" },
      step1: { pt: "1) Pai muda estado isolado", en: "1) Parent updates isolated state" },
      step2: { pt: "2) Compara props recebidas", en: "2) Shallow checks incoming props" },
      step3: { pt: "3) Reaproveita cálculo salvo", en: "3) Reuses memoized array" },
      step4: { pt: "4) Pula render da subárvore", en: "4) Skips subtree re render" },
      step5: { pt: "5) Frame fecha em 60 FPS", en: "5) Frame stays locked at 60 FPS" },
      orbColor: "#10b981",
      orbDurationSec: 2.5,
    },
  },

  "ux-architecture": {
    slug: "ux-architecture",
    questionTitle: {
      pt: "Como funciona Arquitetura de UX?",
      en: "How does UX Architecture work?",
    },
    without: {
      heading: { pt: "Carregamento bloqueante", en: "Blocking client waterfall" },
      leftStation: { label: { pt: "NAVEGADOR", en: "BROWSER" }, icon: "browser" },
      rightStation: { label: { pt: "API LENTA", en: "SLOW API" }, icon: "server", tone: "warn" },
      topLeftNote: { pt: "Fica em tela branca esperando", en: "Stuck on blank screen" },
      topRightNote: { pt: "Só pinta tudo no final", en: "Paints only after last call" },
      bottomReturnNote: { pt: "LCP alto e saltos de layout (CLS)", en: "High LCP and layout jumps (CLS)" },
      orbColor: "#f59e0b",
      orbDurationSec: 5.2,
    },
    withPrinciple: {
      heading: { pt: "Streaming SSR + Optimistic UI", en: "Streaming SSR + Optimistic UI" },
      leftStation: { label: { pt: "NAVEGADOR", en: "BROWSER" }, icon: "browser" },
      middleStation: { label: { pt: "SSR STREAM", en: "SSR STREAM" }, icon: "gateway", tone: "good" },
      bottomStation: { label: { pt: "SKELETON FIXO", en: "FIXED SKELETON" }, icon: "react", tone: "good" },
      rightStation: { label: { pt: "UI OTIMISTA", en: "OPTIMISTIC UI" }, icon: "server", tone: "good" },
      step1: { pt: "1) Usuário abre a página", en: "1) User opens route" },
      step2: { pt: "2) Shell SSR chega primeiro", en: "2) SSR shell arrives first" },
      step3: { pt: "3) Reserva altura (0.00 CLS)", en: "3) Reserves layout (0.00 CLS)" },
      step4: { pt: "4) Ação responde em < 16 ms", en: "4) Action updates under 16 ms" },
      step5: { pt: "5) Rollback limpo se API falhar", en: "5) Clean rollback on API error" },
      orbColor: "#10b981",
      orbDurationSec: 2.7,
    },
  },

  "load-balancing": {
    slug: "load-balancing",
    questionTitle: {
      pt: "Como funciona Load Balancing?",
      en: "How does Load Balancing work?",
    },
    without: {
      heading: { pt: "Servidor único (SPOF)", en: "Single server (SPOF)" },
      leftStation: { label: { pt: "TRÁFEGO", en: "TRAFFIC" }, icon: "user" },
      rightStation: { label: { pt: "API 01 ÚNICA", en: "SINGLE API 01" }, icon: "server", tone: "bad" },
      topLeftNote: { pt: "Todo tráfego vai para 1 nó", en: "All traffic hits 1 node" },
      topRightNote: { pt: "Se cair, nada assume o lugar", en: "If it dies, nothing takes over" },
      bottomReturnNote: { pt: "Indisponibilidade total (503)", en: "Total service outage (503)" },
      orbColor: "#f43f5e",
      orbDurationSec: 4.2,
    },
    withPrinciple: {
      heading: { pt: "Cluster com Load Balancer", en: "Cluster with Load Balancer" },
      leftStation: { label: { pt: "TRÁFEGO", en: "TRAFFIC" }, icon: "user" },
      middleStation: { label: { pt: "BALANCER", en: "BALANCER" }, icon: "gateway", tone: "good" },
      bottomStation: { label: { pt: "HEALTH CHECK", en: "HEALTH CHECK" }, icon: "shield", tone: "good" },
      rightStation: { label: { pt: "CLUSTER 4 NÓS", en: "4 NODE CLUSTER" }, icon: "server", tone: "good" },
      step1: { pt: "1) Requisições chegam ao proxy", en: "1) Requests reach proxy" },
      step2: { pt: "2) Escolhe nó pelo algoritmo", en: "2) Picks node by strategy" },
      step3: { pt: "3) Remove servidores offline", en: "3) Evicts unhealthy nodes" },
      step4: { pt: "4) Divide carga em paralelo", en: "4) Spreads load evenly" },
      step5: { pt: "5) Serviço continua online (200)", en: "5) Service stays online (200)" },
      orbColor: "#10b981",
      orbDurationSec: 2.6,
    },
  },

  messaging: {
    slug: "messaging",
    questionTitle: {
      pt: "Como funciona a Mensageria?",
      en: "How do Message Queues work?",
    },
    without: {
      heading: { pt: "Processamento síncrono na API", en: "Synchronous processing in API" },
      leftStation: { label: { pt: "CLIENTE", en: "CLIENT" }, icon: "user" },
      rightStation: { label: { pt: "JOB PESADO", en: "HEAVY JOB" }, icon: "worker", tone: "bad" },
      topLeftNote: { pt: "Dispara 15 relatórios juntos", en: "Triggers 15 reports at once" },
      topRightNote: { pt: "Prende thread HTTP por segundos", en: "Blocks HTTP thread for seconds" },
      bottomReturnNote: { pt: "Fila trava e devolve 504 Timeout", en: "Requests stall with 504 Timeout" },
      orbColor: "#f43f5e",
      orbDurationSec: 5.4,
    },
    withPrinciple: {
      heading: { pt: "Fila assíncrona + Workers + DLQ", en: "Async Queue + Workers + DLQ" },
      leftStation: { label: { pt: "PRODUCER API", en: "PRODUCER API" }, icon: "user" },
      middleStation: { label: { pt: "FILA BROKER", en: "BROKER QUEUE" }, icon: "queue", tone: "good" },
      bottomStation: { label: { pt: "DLQ FALHAS", en: "DLQ RETRIES" }, icon: "dlq", tone: "warn" },
      rightStation: { label: { pt: "WORKERS", en: "WORKERS" }, icon: "worker", tone: "good" },
      step1: { pt: "1) API enfileira e libera (202)", en: "1) API enqueues and returns (202)" },
      step2: { pt: "2) Broker absorve picos de carga", en: "2) Broker buffers traffic spikes" },
      step3: { pt: "3) Erros após 3 retries vão à DLQ", en: "3) Failed jobs move to DLQ" },
      step4: { pt: "4) Workers consomem em paralelo", en: "4) Workers process in parallel" },
      step5: { pt: "5) Usuário nunca espera o job", en: "5) User never blocks on heavy work" },
      orbColor: "#10b981",
      orbDurationSec: 2.7,
    },
  },

  testing: {
    slug: "testing",
    questionTitle: {
      pt: "Como funciona a Pirâmide de Testes?",
      en: "How does the Testing Pyramid work?",
    },
    without: {
      heading: { pt: "Deploy sem testes automatizados", en: "Shipping without automated tests" },
      leftStation: { label: { pt: "COMMIT BUG", en: "BUGGY COMMIT" }, icon: "user", tone: "bad" },
      rightStation: { label: { pt: "PRODUÇÃO", en: "PRODUCTION" }, icon: "server", tone: "bad" },
      topLeftNote: { pt: "Altera regra de desconto", en: "Edits discount business rule" },
      topRightNote: { pt: "Nenhuma verificação automática", en: "No automated verification" },
      bottomReturnNote: { pt: "Cliente descobre o bug primeiro", en: "Customers discover the bug first" },
      orbColor: "#f43f5e",
      orbDurationSec: 3.6,
    },
    withPrinciple: {
      heading: { pt: "Pirâmide Unit + Integration + E2E", en: "Unit + Integration + E2E Pyramid" },
      leftStation: { label: { pt: "COMMIT", en: "COMMIT" }, icon: "user" },
      middleStation: { label: { pt: "UNITÁRIOS", en: "UNIT TESTS" }, icon: "tests", tone: "good" },
      bottomStation: { label: { pt: "INTEGRAÇÃO", en: "INTEGRATION" }, icon: "shield", tone: "good" },
      rightStation: { label: { pt: "PROD SEGURA", en: "SAFE PROD" }, icon: "server", tone: "good" },
      step1: { pt: "1) Código vai para o Pull Request", en: "1) Code enters Pull Request" },
      step2: { pt: "2) Unit testa regra pura em 2 ms", en: "2) Unit checks pure logic in 2 ms" },
      step3: { pt: "3) Integration valida contrato JSON", en: "3) Integration checks JSON contract" },
      step4: { pt: "4) E2E valida fluxo no navegador", en: "4) E2E verifies critical flow" },
      step5: { pt: "5) Regressão bloqueada antes do merge", en: "5) Regression blocked before merge" },
      orbColor: "#10b981",
      orbDurationSec: 2.8,
    },
  },

  devops: {
    slug: "devops",
    questionTitle: {
      pt: "Como funciona DevOps e Canary Deploy?",
      en: "How do DevOps and Canary Deploys work?",
    },
    without: {
      heading: { pt: "Deploy manual (Recreate)", en: "Manual deploy (Recreate)" },
      leftStation: { label: { pt: "NOVA VERSÃO", en: "NEW VERSION" }, icon: "pipeline" },
      rightStation: { label: { pt: "PRODUÇÃO", en: "PRODUCTION" }, icon: "server", tone: "bad" },
      topLeftNote: { pt: "Derruba versão antiga primeiro", en: "Stops old version first" },
      topRightNote: { pt: "Sobe v1.5.0 com anomalia", en: "Starts buggy v1.5.0 live" },
      bottomReturnNote: { pt: "48s fora do ar + correção manual", en: "48s outage + manual rollback" },
      orbColor: "#f43f5e",
      orbDurationSec: 4.8,
    },
    withPrinciple: {
      heading: { pt: "CI/CD + Canary + Rollback automático", en: "CI/CD + Canary + Auto Rollback" },
      leftStation: { label: { pt: "COMMIT", en: "COMMIT" }, icon: "user" },
      middleStation: { label: { pt: "PIPELINE CI", en: "CI PIPELINE" }, icon: "pipeline", tone: "good" },
      bottomStation: { label: { pt: "SONDA CANARY", en: "CANARY PROBE" }, icon: "shield", tone: "warn" },
      rightStation: { label: { pt: "BLUE / GREEN", en: "BLUE / GREEN" }, icon: "server", tone: "good" },
      step1: { pt: "1) Push dispara CI automático", en: "1) Push triggers automated CI" },
      step2: { pt: "2) Roda lint, testes e build", en: "2) Runs lint, tests, and build" },
      step3: { pt: "3) Testa em 10% do tráfego", en: "3) Validates on 10% traffic" },
      step4: { pt: "4) Promove ou reverte em 4s", en: "4) Promotes or reverts in 4s" },
      step5: { pt: "5) Entrega contínua com 0s downtime", en: "5) Continuous ship with 0s downtime" },
      orbColor: "#10b981",
      orbDurationSec: 2.9,
    },
  },
};
