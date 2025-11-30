# Hermes – Fault-Tolerant Webhook Delivery System

Hermes is a production-grade, resilient event delivery engine designed to decouple ingestion from processing. It guarantees message delivery through asynchronous processing, persistent queuing, and intelligent retry mechanisms with exponential backoff.

## 🏗 System Architecture

The system adopts an event-driven architecture to ensure high availability and fault tolerance.

### **Visual Flow**

`[Client] → [Ingestion API (NestJS)] → [Redis Queue (BullMQ)] → [Worker Service] → [External API]`

### **Component Breakdown**

1.  **Ingestion API (Flow Control)**:
    - **Role**: Accepts high-throughput incoming requests.
    - **Mechanism**: Immediate `202 Accepted` response after validation. No blocking operations.
    - **Benefit**: Prevents upstream timeouts and allows the system to absorb load spikes.

2.  **Message Broker (Persistence & Reliability)**:
    - **Tech**: Redis + BullMQ.
    - **Role**: Persists jobs until successfully processed.
    - **Durability**: Data is stored in Redis, surviving application restarts.

3.  **Worker Service (Processing & Resilience)**:
    - **Role**: Consumes jobs from the queue and executes HTTP deliveries.
    - **Scaling**: Stateless workers can be horizontally scaled to increase throughput.
    - **Resilience**: Handles network partitions and downstream downtime gracefully.

---

## 🛡 Resilience Strategy

### **1. Exponential Backoff**

To avoid thundering herd problems and respect downstream rate limits, Hermes uses an exponential backoff strategy for retries.

- **Algorithm**: $Delay = InitialDelay \times 2^{attempt}$
- **Configuration**:
  - Initial Delay: 1000ms
  - Factor: Exponential
  - Max Attempts: 10
- **Sequence**: 1s → 2s → 4s → 8s ... → ~17 mins (total span).

### **2. Dead Letter Queue (DLQ)**

If a webhook fails after all retry attempts (e.g., 10/10), it is not discarded.

- It remains in the **Failed** set in Redis.
- This acts as a DLQ, allowing engineers to inspect, debug, and manually retry messages once the underlying issue is resolved.

---

## 🛠 Tech Stack

- **Framework**: NestJS (TypeScript) - For modularity and dependency injection.
- **Queue Engine**: BullMQ - Pro-grade distributed queue for Redis.
- **Storage**: Redis - In-memory key-value store for queue persistence.
- **HTTP Client**: Axios - For reliable webhook delivery.

---

## 🚀 Getting Started

### Prerequisites

- Node.js (v18+)
- Redis (v6+)

### 1. Installation

```bash
npm install
```

### 2. Configuration

The application defaults to `localhost:6379` for Redis.
To override, set environment variables:

```bash
export REDIS_HOST=your-redis-host
export REDIS_PORT=6379
```

### 3. Running the Service

```bash
# Development mode
npm run start:dev

# Production build
npm run build
npm run start:prod
```

---

## 🧪 API Usage

### **Send Event**

**Endpoint**: `POST /webhooks/events`

**Payload**:

```json
{
  "url": "https://your-destination-api.com/webhook",
  "eventType": "payment.success",
  "payload": {
    "transactionId": "tx_123456",
    "amount": 5000
  }
}
```

**Example Request:**

```bash
curl -X POST http://localhost:3000/webhooks/events \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://httpstat.us/200",
    "eventType": "order.created",
    "payload": { "id": "123" }
  }'
```

---

## 📊 Monitoring & Observability (Production Ready)

For a production deployment, the following metrics should be monitored:

1.  **Queue Depth**: High pending counts indicate workers are under-scaled.
2.  **Failure Rate**: Spikes in DLQ size indicate downstream outages.
3.  **Processing Latency**: Time from `added` to `completed`.

BullMQ provides ready-to-use hooks for integrating with Prometheus/Grafana.
