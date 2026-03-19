# Version 2.0 - Complete Rewrite Plans

**Status:** Planning / Vision Document
**Timeline:** 6-24 months after V1 production deployment
**Goal:** Production-ready, enterprise-scale event-sourced CRM with multi-queue architecture

---

## Executive Summary

Version 2 will be a complete architectural rewrite leveraging lessons learned from V1, implementing a robust multi-queue event-driven architecture, microservices, and a shared component library. The system will be designed for horizontal scalability, fault tolerance, and real-time performance at enterprise scale.

---

## Core Architectural Principles

### 1. **Multi-Queue Event Architecture**

Instead of a single event log, V2 will use **multiple specialized message queues** working in concert:

#### **Redis Streams** - Ultra-Fast In-Memory Queue
- **Purpose:** Real-time events, UI updates, chat messages
- **Use Cases:**
  - WebSocket message broadcasting
  - Live dashboard updates
  - Real-time notifications
  - Cache invalidation events
- **Characteristics:**
  - Sub-millisecond latency
  - In-memory storage
  - Consumer groups for parallel processing
  - Persistence optional (AOF/RDB)
- **Trade-offs:** Limited persistence, memory-bound

#### **RabbitMQ** - Reliable Message Broker
- **Purpose:** Business-critical events, workflow orchestration
- **Use Cases:**
  - Entity CRUD operations (accounts, contacts, etc.)
  - Email sending workflows
  - Background job processing
  - Retry logic for failed operations
- **Characteristics:**
  - Message acknowledgment & redelivery
  - Dead letter queues
  - Priority queues
  - Durable persistence
- **Trade-offs:** Moderate latency (~1-10ms), disk I/O bound

#### **Apache Kafka** - Distributed Event Log
- **Purpose:** Long-term event sourcing, analytics, audit trail
- **Use Cases:**
  - Immutable event log (source of truth)
  - Analytics data pipelines
  - Cross-system event replication
  - CQRS read model updates
  - Time-travel queries
- **Characteristics:**
  - Distributed, partitioned log
  - High throughput (millions of events/sec)
  - Configurable retention (days to forever)
  - Event replay capabilities
- **Trade-offs:** Higher latency (~10-100ms), complex operations

### 2. **Queue Routing Strategy**

Events flow through multiple queues based on their characteristics:

```
User Action (e.g., "Create Contact")
    ↓
┌───────────────────────────────────────┐
│  API Gateway / Event Router           │
└───────────────────────────────────────┘
    ↓
    ├─────────────────┬─────────────────┬─────────────────┐
    ↓                 ↓                 ↓                 ↓
┌─────────┐      ┌─────────┐      ┌─────────┐      ┌─────────┐
│ Redis   │      │RabbitMQ │      │ Kafka   │      │Postgres │
│ Stream  │      │ Queue   │      │  Log    │      │ Write   │
│         │      │         │      │         │      │  Model  │
│ [UI]    │      │ [Task]  │      │ [Audit] │      │ [State] │
└─────────┘      └─────────┘      └─────────┘      └─────────┘
    ↓                 ↓                 ↓                 ↓
WebSocket        Background        Analytics        Read API
Broadcast         Workers          Pipeline        Queries
```

**Routing Rules:**
- **Redis First:** All UI-impacting events (instant feedback)
- **RabbitMQ Second:** All business logic events (reliable processing)
- **Kafka Third:** All events (permanent audit log)
- **Postgres Last:** Materialized views (queryable state)

### 3. **Event Flow Example**

When a user creates a contact:

```typescript
// 1. API receives request
POST /api/contacts
  ↓
// 2. Generate event ID (ULID)
event_id = ulid()

// 3. Publish to ALL queues simultaneously (fan-out)
Promise.all([
  // Redis: Immediate WebSocket broadcast
  redis.xadd('ui-events', {
    event_id,
    type: 'contact.created',
    contact_id,
    name,
    timestamp
  }),

  // RabbitMQ: Reliable processing
  rabbitmq.publish('entity-events', {
    event_id,
    type: 'contact.created',
    payload: { ...contactData },
    retry_count: 3
  }),

  // Kafka: Permanent log
  kafka.send({
    topic: 'crm.events',
    key: contact_id,
    value: JSON.stringify(event)
  })
])

// 4. Return immediately (don't wait for all processing)
return { id: contact_id, status: 'accepted' }
```

**Downstream Processing:**

```
Redis Consumer → WebSocket Server → Browser (50ms total)
RabbitMQ Consumer → Write to Postgres + Update indexes (200ms)
Kafka Consumer → Update analytics DB, send webhooks (500ms+)
```

---

## Component Library Architecture

### **@doibio/ui** - Shared React Components

Extract and standardize UI components for reuse across all apps:

```
packages/
  ui/
    src/
      components/
        Chat/
          ChatMessage.tsx
          ChatInput.tsx
          ChatChannel.tsx
          ChatSelector.tsx (AI/Chat/Unix modes)
        Dashboard/
          MetricCard.tsx
          EventLog.tsx
          ChartContainer.tsx
        Entity/
          EntityTable.tsx
          EntityForm.tsx
          EntityCard.tsx
        Layout/
          AppHeader.tsx
          Sidebar.tsx
          TwoColumn.tsx
      hooks/
        useWebSocket.ts
        useRealtime.ts
        useEntityCRUD.ts
      utils/
        formatters.ts
        validators.ts
```

**Benefits:**
- Consistent UX across all apps
- Single source of truth for components
- Easier testing and documentation
- Version controlled independently
- Tree-shakeable for bundle size

**Example Usage:**
```typescript
// In analytics-app, leads-app, etc.
import { Chat, MetricCard } from '@doibio/ui'

<Chat
  channel="general"
  mode="chat" // or "ai" or "unix"
  onSend={handleSend}
/>
```

---

## Microservices Architecture

Break monolithic API into focused microservices:

### **Service Breakdown**

```
┌─────────────────────────────────────────────────────┐
│                  API Gateway (Kong)                 │
│  - Authentication (JWT)                             │
│  - Rate limiting                                    │
│  - Request routing                                  │
└─────────────────────────────────────────────────────┘
         │
         ├──────────┬──────────┬──────────┬──────────┐
         ↓          ↓          ↓          ↓          ↓
    ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐
    │ Entity │ │  Chat  │ │Search  │ │Analytics│ │ Email  │
    │Service │ │Service │ │Service │ │Service  │ │Service │
    └────────┘ └────────┘ └────────┘ └────────┘ └────────┘
         │          │          │          │          │
         └──────────┴──────────┴──────────┴──────────┘
                           ↓
              ┌───────────────────────────┐
              │   Event Bus (Kafka)       │
              └───────────────────────────┘
```

#### **Entity Service** (Go or Rust)
- Handles all CRUD for CRM entities
- Validates data against schemas
- Publishes events to Kafka
- Ultra-fast (< 5ms p50)

#### **Chat Service** (Node.js / Bun)
- WebSocket connection management
- Redis Streams for pub/sub
- AI integration (Cohere, OpenAI)
- Unix command execution

#### **Search Service** (Elasticsearch)
- Full-text search across all entities
- Auto-indexing from Kafka events
- Fuzzy matching, filters, facets

#### **Analytics Service** (Python / Rust)
- Real-time metrics aggregation
- Time-series data (InfluxDB / TimescaleDB)
- Chart data generation
- Export capabilities

#### **Email Service** (Node.js)
- Email campaign management
- Template rendering
- Send via Postmark / SendGrid
- Bounce/complaint handling

### **Inter-Service Communication**

- **Synchronous:** gRPC for service-to-service calls (when needed)
- **Asynchronous:** Kafka for event-driven communication (preferred)
- **API Gateway:** REST/GraphQL for frontend clients

---

## Database Strategy (CQRS)

### **Write Side - Event Store**

```
┌────────────────────────────────────┐
│  Kafka (Immutable Event Log)       │
│  - Partitioned by entity type      │
│  - Infinite retention               │
│  - Source of truth                  │
└────────────────────────────────────┘
```

### **Read Side - Materialized Views**

Multiple specialized read models optimized for different query patterns:

#### **PostgreSQL** - Transactional Queries
```sql
-- Normalized tables for relational queries
accounts, contacts, opportunities, activities
-- Updated via Kafka consumers
-- ACID guarantees for critical operations
```

#### **Elasticsearch** - Full-Text Search
```json
// Denormalized documents for fast search
{
  "index": "crm-entities",
  "doc": {
    "id": "con_123",
    "type": "contact",
    "name": "Jane Doe",
    "account_name": "Acme Corp",
    "search_text": "Jane Doe Acme Corp jane@acme.com..."
  }
}
```

#### **Redis** - High-Speed Cache
```
// Hot data, session state, rate limits
SET user:123:profile {...}  EX 3600
SET account:456:summary {...}  EX 600
```

#### **TimescaleDB** - Time-Series Analytics
```sql
-- Metrics, events, analytics over time
CREATE TABLE metrics (
  time TIMESTAMPTZ NOT NULL,
  metric_name TEXT,
  value NUMERIC,
  tags JSONB
);
SELECT create_hypertable('metrics', 'time');
```

---

## Real-Time Infrastructure

### **WebSocket Architecture**

```
┌──────────────────────────────────────────────────┐
│  Load Balancer (HAProxy / Nginx)                │
│  - Sticky sessions (IP hash)                     │
│  - WebSocket protocol upgrade                    │
└──────────────────────────────────────────────────┘
         │
         ├──────────┬──────────┬──────────┐
         ↓          ↓          ↓          ↓
    ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐
    │  WS    │ │  WS    │ │  WS    │ │  WS    │
    │Server 1│ │Server 2│ │Server 3│ │Server 4│
    └────────┘ └────────┘ └────────┘ └────────┘
         │          │          │          │
         └──────────┴──────────┴──────────┘
                    ↓
         ┌────────────────────────┐
         │   Redis Pub/Sub        │
         │   - Channel per entity │
         │   - User subscriptions │
         └────────────────────────┘
```

**Features:**
- Horizontal scaling with Redis pub/sub
- Automatic reconnection
- Presence tracking (who's online)
- Typing indicators
- Read receipts

---

## Observability & Monitoring

### **Metrics (Prometheus + Grafana)**

```yaml
# Track everything:
- API latency (p50, p95, p99)
- Queue depths (Redis, RabbitMQ, Kafka)
- Database query times
- WebSocket connection count
- Error rates by service
- Business metrics (contacts created/hour, etc.)
```

### **Logging (ELK Stack)**

```
Elasticsearch + Logstash + Kibana
- Structured JSON logs
- Correlation IDs across services
- Full-text search on logs
- Alerting on error patterns
```

### **Tracing (Jaeger / Zipkin)**

```
Distributed tracing across microservices:
1. User clicks "Create Contact"
2. Trace ID generated
3. Track through:
   - API Gateway → Entity Service
   - Redis publish
   - RabbitMQ publish
   - Kafka publish
   - Postgres write
   - WebSocket broadcast
4. Full latency breakdown per step
```

### **Alerting (PagerDuty / Opsgenie)**

```yaml
alerts:
  - name: High API Latency
    threshold: p95 > 500ms
    severity: warning

  - name: Queue Backlog
    threshold: rabbitmq_queue_depth > 10000
    severity: critical

  - name: Error Rate Spike
    threshold: error_rate > 5%
    severity: critical
```

---

## Deployment & Infrastructure

### **Kubernetes (K8s) Orchestration**

```yaml
# Helm charts for each service
services:
  - entity-service:
      replicas: 5
      cpu: 500m
      memory: 512Mi
      autoscaling:
        min: 5
        max: 50
        targetCPU: 70%

  - chat-service:
      replicas: 10
      cpu: 1000m
      memory: 1Gi

  - search-service:
      replicas: 3
      cpu: 2000m
      memory: 4Gi
```

### **Infrastructure Components**

```
Production Environment:
- Kubernetes cluster (AWS EKS / GCP GKE)
- Redis Cluster (6+ nodes, replicated)
- RabbitMQ Cluster (3 nodes, mirrored queues)
- Kafka Cluster (5 brokers, 3x replication)
- PostgreSQL (Primary + Read Replicas)
- Elasticsearch Cluster (6 nodes, 2 shards/index)
- TimescaleDB (Dedicated instance)
- S3/GCS (File storage)
- CloudFront/CDN (Static assets)
```

### **CI/CD Pipeline**

```yaml
# GitHub Actions / GitLab CI
stages:
  - test:
      - Unit tests (Jest, Vitest)
      - Integration tests (Playwright)
      - E2E tests
      - Load tests (k6)

  - build:
      - Docker images
      - Versioning (semantic-release)

  - deploy:
      - Staging environment
      - Canary deployment (10% traffic)
      - Full rollout
      - Automatic rollback on errors
```

---

## Security Improvements

### **Authentication & Authorization**

```
- OAuth 2.0 / OIDC (Auth0, Keycloak)
- JWT tokens (short-lived: 15min)
- Refresh tokens (long-lived: 30 days)
- Role-based access control (RBAC)
- Fine-grained permissions
- API key management for integrations
```

### **Data Security**

```
- Encryption at rest (AES-256)
- Encryption in transit (TLS 1.3)
- Field-level encryption (PII)
- Key rotation policies
- Secrets management (Vault)
- Audit logging (all access)
```

### **Network Security**

```
- VPC isolation
- Private subnets for databases
- WAF (Web Application Firewall)
- DDoS protection (Cloudflare)
- Rate limiting per user/IP
- IP whitelisting for admin
```

---

## Migration Strategy (V1 → V2)

### **Phase 1: Parallel Run (Months 1-3)**

```
1. Build V2 infrastructure
2. Dual-write to both systems
3. Compare data consistency
4. Fix discrepancies
```

### **Phase 2: Gradual Cutover (Months 4-6)**

```
1. Route 10% of read traffic to V2
2. Monitor errors/latency
3. Increase to 50%, then 90%
4. V2 becomes primary
```

### **Phase 3: V1 Sunset (Months 7-9)**

```
1. V1 read-only mode
2. Historical data migration
3. V1 decommission
```

---

## Performance Targets

### **Latency Goals**

```
API Response Times (p95):
- Read operations: < 100ms
- Write operations: < 200ms
- Search queries: < 500ms
- WebSocket delivery: < 50ms
- Chat messages: < 100ms end-to-end

Queue Processing:
- Redis: < 1ms
- RabbitMQ: < 10ms
- Kafka: < 100ms
```

### **Throughput Goals**

```
- 100,000 API requests/sec
- 1,000,000 events/sec (Kafka)
- 50,000 concurrent WebSocket connections
- 10,000 search queries/sec
```

### **Availability Goals**

```
- 99.99% uptime (52 minutes downtime/year)
- Zero-downtime deployments
- Automatic failover (< 30 seconds)
- Multi-region active-active
```

---

## Cost Optimization

### **Resource Efficiency**

```
- Autoscaling based on load
- Spot instances for batch jobs
- Reserved instances for base load
- Right-sizing (not over-provisioning)
- Compression (gzip, Brotli)
- CDN caching
```

### **Data Retention Policies**

```
Redis: 1-7 days (configurable per stream)
RabbitMQ: Until consumed (max 24 hours)
Kafka: 30 days to infinite (by topic)
PostgreSQL: Active data only
S3 Glacier: Long-term archive
```

---

## Developer Experience

### **Local Development**

```bash
# Docker Compose for full stack
docker-compose up

# Services:
- PostgreSQL (localhost:5432)
- Redis (localhost:6379)
- RabbitMQ (localhost:5672, UI: 15672)
- Kafka (localhost:9092)
- Elasticsearch (localhost:9200)
- All microservices with hot reload
```

### **Tooling**

```
- Nx monorepo (shared packages)
- Turborepo (fast builds)
- Changesets (versioning)
- Storybook (component docs)
- TypeScript strict mode
- ESLint + Prettier
- Husky (pre-commit hooks)
```

### **Testing Strategy**

```typescript
// Unit tests (Jest/Vitest)
describe('ContactService', () => {
  test('creates contact with valid data', ...)
})

// Integration tests (Testcontainers)
describe('Contact API', () => {
  beforeAll(() => startPostgres())
  test('POST /contacts returns 201', ...)
})

// E2E tests (Playwright)
test('user can create contact', async ({ page }) => {
  await page.goto('/contacts/new')
  await page.fill('[name=name]', 'Jane Doe')
  await page.click('[type=submit]')
  await expect(page).toHaveURL(/\/contacts\/\d+/)
})

// Load tests (k6)
export default function() {
  http.post('http://api/contacts', {...})
}
```

---

## Timeline & Milestones

### **Q1 2026: Architecture & Planning**
- [ ] Finalize architecture design
- [ ] Spike: Kafka + Redis + RabbitMQ integration
- [ ] Build component library (@doibio/ui)
- [ ] Set up monorepo structure

### **Q2 2026: Core Infrastructure**
- [ ] Deploy Kafka cluster
- [ ] Deploy Redis cluster
- [ ] Deploy RabbitMQ cluster
- [ ] Set up K8s clusters (staging + prod)
- [ ] Build Entity Service (MVP)

### **Q3 2026: Service Development**
- [ ] Chat Service
- [ ] Search Service
- [ ] Analytics Service
- [ ] Email Service
- [ ] API Gateway

### **Q4 2026: Integration & Testing**
- [ ] End-to-end integration tests
- [ ] Load testing (k6)
- [ ] Security audit
- [ ] Performance optimization

### **Q1 2027: Beta Launch**
- [ ] Parallel run with V1
- [ ] Selected customers on V2
- [ ] Feedback & iteration

### **Q2 2027: Production Migration**
- [ ] Gradual traffic cutover
- [ ] Data migration tooling
- [ ] V1 sunset planning

### **Q3-Q4 2027: Full Production**
- [ ] 100% on V2
- [ ] V1 decommission
- [ ] Optimization & scaling

---

## Key Differences from V1

| Aspect | Version 1 | Version 2 |
|--------|-----------|-----------|
| **Event Storage** | Single file-based log | Multi-queue (Redis/RabbitMQ/Kafka) |
| **Architecture** | Monolith | Microservices |
| **Database** | Single Postgres + SQLite | CQRS (Kafka + Postgres + ES + Redis) |
| **Real-time** | Single WebSocket server | Horizontally scaled WS cluster |
| **Components** | Duplicated across apps | Shared component library |
| **Deployment** | Manual / PM2 | Kubernetes with auto-scaling |
| **Observability** | Basic logs | Full metrics/logs/tracing |
| **Testing** | Unit tests | Unit + Integration + E2E + Load |
| **Scale** | 100s of users | 100,000s of users |

---

## Success Criteria

V2 is considered successful when it achieves:

✅ **Performance**
- p95 API latency < 100ms
- 100,000 req/sec throughput
- 50,000 concurrent WebSocket connections

✅ **Reliability**
- 99.99% uptime
- Zero-downtime deployments
- Automatic failover working

✅ **Developer Experience**
- < 5 minutes to spin up local env
- < 10 minutes CI/CD pipeline
- Comprehensive documentation

✅ **Business Metrics**
- Feature parity with V1
- 10x performance improvement
- 50% reduction in infrastructure cost per user
- Positive customer feedback

---

## Open Questions & Decisions Needed

1. **Language choices:** Node.js vs Go vs Rust for services?
2. **Cloud provider:** AWS vs GCP vs Azure vs multi-cloud?
3. **GraphQL vs REST:** Should we offer GraphQL API?
4. **Event schema versioning:** How to handle breaking changes?
5. **Multi-tenancy:** Separate databases per customer or shared?
6. **AI/ML:** Embed predictive features (lead scoring, etc.)?
7. **Mobile apps:** React Native? Native iOS/Android?
8. **Internationalization:** Support for multiple languages?

---

## Resources & Learning

### **Books**
- *Designing Data-Intensive Applications* by Martin Kleppmann
- *Building Microservices* by Sam Newman
- *Event-Driven Architecture* by Hugh McKee

### **Technologies to Master**
- Kafka (event streaming)
- Redis (in-memory data)
- RabbitMQ (message queuing)
- Kubernetes (orchestration)
- gRPC (inter-service communication)
- Prometheus + Grafana (monitoring)

### **Patterns & Practices**
- Event Sourcing
- CQRS (Command Query Responsibility Segregation)
- Saga Pattern (distributed transactions)
- Circuit Breaker (fault tolerance)
- Bulkhead (isolation)

---

## Conclusion

Version 2 represents a fundamental evolution from a proof-of-concept to a production-grade, enterprise-scale system. By leveraging multiple specialized message queues, microservices architecture, and CQRS patterns, we'll build a system that can handle millions of users while maintaining sub-100ms response times.

The shared component library will ensure consistency and velocity across all frontend applications. The event-driven architecture will provide flexibility, auditability, and the ability to build new features by simply adding new consumers to the event streams.

This is an ambitious multi-year project, but by taking incremental steps and learning from V1, we'll build something truly remarkable.

**Let's build the future of CRM. 🚀**
