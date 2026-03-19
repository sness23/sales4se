# Webhook API Documentation

The FS-CRM webhook system allows external services to receive real-time notifications when CRM events occur. Webhooks are triggered automatically by the worker after successfully applying events.

## Table of Contents

- [Overview](#overview)
- [Event Types](#event-types)
- [Event Patterns](#event-patterns)
- [Webhook Management](#webhook-management)
- [Webhook Delivery](#webhook-delivery)
- [Security](#security)
- [Examples](#examples)

## Overview

Webhooks provide a way to integrate FS-CRM with external systems like:
- Slack/Discord notifications
- Email automation
- Analytics platforms
- Custom integrations
- Workflow automation tools

When a CRM event is successfully processed, the worker:
1. Determines which webhooks should receive the event
2. Creates delivery records for each webhook
3. Sends HTTP POST requests to registered webhook URLs
4. Tracks delivery status and handles retries

## Event Types

Webhooks can subscribe to specific event types:

| Event Pattern | Description | Example Events |
|--------------|-------------|----------------|
| `*` | All events | All create/update/delete events |
| `create.*` | All create events | `create.Account`, `create.Contact` |
| `update.*` | All update events | `update.Account`, `update.Contact` |
| `delete.*` | All delete events | `delete.Account`, `delete.Contact` |
| `create.Account` | Specific entity type | Only account creations |
| `update.Contact` | Specific entity type | Only contact updates |

### Supported Entity Types

- Account
- Contact
- Opportunity
- Activity
- Lead
- Task
- Quote
- Product
- Campaign

## Event Patterns

When registering a webhook, specify which events to receive using patterns:

```json
{
  "events": ["create.*", "update.*"]  // All creates and updates
}
```

```json
{
  "events": ["create.Account", "create.Contact"]  // Only account/contact creates
}
```

```json
{
  "events": ["*"]  // All events
}
```

## Webhook Management

### Register Webhook

Register a new webhook to receive event notifications.

**Endpoint:** `POST /api/webhooks`

**Request Body:**
```json
{
  "url": "https://your-service.com/webhook",
  "events": ["create.*", "update.*"],
  "secret": "your-webhook-secret" // Optional, for signature verification
}
```

**Response:**
```json
{
  "id": "whk_01hqm7x2...",
  "url": "https://your-service.com/webhook",
  "events": ["create.*", "update.*"],
  "secret": "your-webhook-secret",
  "active": true,
  "created_at": "2025-01-15T10:30:00.000Z",
  "updated_at": "2025-01-15T10:30:00.000Z",
  "failure_count": 0
}
```

**Status Codes:**
- `201 Created` - Webhook registered successfully
- `400 Bad Request` - Invalid request body
- `500 Internal Server Error` - Server error

---

### List Webhooks

Get all registered webhooks.

**Endpoint:** `GET /api/webhooks`

**Query Parameters:**
- `active` (optional) - Filter by active status (`true` or `false`)

**Request:**
```bash
curl http://localhost:3000/api/webhooks?active=true
```

**Response:**
```json
{
  "webhooks": [
    {
      "id": "whk_01hqm7x2...",
      "url": "https://your-service.com/webhook",
      "events": ["create.*"],
      "active": true,
      "created_at": "2025-01-15T10:30:00.000Z",
      "updated_at": "2025-01-15T10:30:00.000Z",
      "last_triggered_at": "2025-01-15T12:45:00.000Z",
      "failure_count": 0
    }
  ],
  "count": 1
}
```

---

### Get Webhook

Get details for a specific webhook.

**Endpoint:** `GET /api/webhooks/:id`

**Request:**
```bash
curl http://localhost:3000/api/webhooks/whk_01hqm7x2...
```

**Response:**
```json
{
  "id": "whk_01hqm7x2...",
  "url": "https://your-service.com/webhook",
  "events": ["create.*", "update.*"],
  "secret": "your-webhook-secret",
  "active": true,
  "created_at": "2025-01-15T10:30:00.000Z",
  "updated_at": "2025-01-15T10:30:00.000Z",
  "last_triggered_at": "2025-01-15T12:45:00.000Z",
  "failure_count": 0
}
```

**Status Codes:**
- `200 OK` - Webhook found
- `404 Not Found` - Webhook not found

---

### Update Webhook

Update webhook configuration.

**Endpoint:** `PUT /api/webhooks/:id`

**Request Body:**
```json
{
  "url": "https://new-url.com/webhook",
  "events": ["*"],
  "active": false
}
```

**Response:**
```json
{
  "id": "whk_01hqm7x2...",
  "url": "https://new-url.com/webhook",
  "events": ["*"],
  "active": false,
  "updated_at": "2025-01-15T13:00:00.000Z"
}
```

**Status Codes:**
- `200 OK` - Webhook updated
- `404 Not Found` - Webhook not found

---

### Delete Webhook

Delete a webhook registration.

**Endpoint:** `DELETE /api/webhooks/:id`

**Request:**
```bash
curl -X DELETE http://localhost:3000/api/webhooks/whk_01hqm7x2...
```

**Response:**
```json
{
  "success": true,
  "message": "Webhook deleted"
}
```

**Status Codes:**
- `200 OK` - Webhook deleted
- `404 Not Found` - Webhook not found

---

### Test Webhook

Send a test event to a webhook to verify connectivity.

**Endpoint:** `POST /api/webhooks/:id/test`

**Request:**
```bash
curl -X POST http://localhost:3000/api/webhooks/whk_01hqm7x2.../test
```

**Response:**
```json
{
  "success": true,
  "delivery": {
    "id": "wdl_01hqm8y3...",
    "webhook_id": "whk_01hqm7x2...",
    "event_id": "test_event",
    "event_type": "test",
    "status": "success",
    "response_code": 200,
    "response_body": "OK",
    "attempts": 1,
    "created_at": "2025-01-15T13:15:00.000Z",
    "delivered_at": "2025-01-15T13:15:00.123Z"
  }
}
```

**Test Payload:**
```json
{
  "event": "test",
  "timestamp": "2025-01-15T13:15:00.000Z",
  "message": "This is a test webhook delivery"
}
```

---

### Get Delivery History

View webhook delivery history and status.

**Endpoint:** `GET /api/webhooks/:id/deliveries`

**Query Parameters:**
- `limit` (optional) - Number of deliveries to return (default: 50)

**Request:**
```bash
curl http://localhost:3000/api/webhooks/whk_01hqm7x2.../deliveries?limit=10
```

**Response:**
```json
{
  "deliveries": [
    {
      "id": "wdl_01hqm8y3...",
      "webhook_id": "whk_01hqm7x2...",
      "event_id": "evt_01hqm8x1...",
      "event_type": "create.Account",
      "status": "success",
      "response_code": 200,
      "response_body": "OK",
      "attempts": 1,
      "created_at": "2025-01-15T12:45:00.000Z",
      "delivered_at": "2025-01-15T12:45:00.123Z"
    }
  ],
  "count": 1
}
```

## Webhook Delivery

### Payload Format

When an event occurs, the webhook receives an HTTP POST request with this payload:

```json
{
  "event_id": "evt_01hqm8x1...",
  "event_type": "create.Account",
  "timestamp": "2025-01-15T12:45:00.000Z",
  "entity_type": "Account",
  "entity_id": "acc_01hqm8w9...",
  "data": {
    "id": "acc_01hqm8w9...",
    "name": "Acme Corporation",
    "website": "https://acme.com",
    "industry": "Technology",
    "lifecycle_stage": "customer",
    "type": "Account"
  },
  "changes": null
}
```

### HTTP Headers

The webhook delivery includes these headers:

```
Content-Type: application/json
User-Agent: FS-CRM-Webhook/1.0
X-Webhook-ID: whk_01hqm7x2...
X-Event-ID: evt_01hqm8x1...
X-Event-Type: create.Account
X-Webhook-Signature: <hmac-sha256-signature> (if secret configured)
```

### Response Expectations

Your webhook endpoint should:
1. Respond with HTTP 2xx status code for success
2. Respond within 30 seconds (configurable)
3. Process the event asynchronously if needed

**Success Response:**
```http
HTTP/1.1 200 OK
Content-Type: application/json

{"received": true}
```

**Failure Response:**
```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": "Invalid payload"}
```

### Retry Logic

- Failed deliveries are retried up to 3 times
- Webhooks with 10+ consecutive failures are automatically disabled
- Delivery status is tracked in the `webhook_deliveries` table

## Security

### HMAC Signature Verification

When registering a webhook with a `secret`, each delivery includes an `X-Webhook-Signature` header containing an HMAC-SHA256 signature.

**Verify Signature (Node.js):**

```javascript
const crypto = require('crypto');

function verifyWebhookSignature(payload, signature, secret) {
  const hmac = crypto.createHmac('sha256', secret);
  hmac.update(JSON.stringify(payload));
  const expectedSignature = hmac.digest('hex');

  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );
}

// In your webhook handler
app.post('/webhook', (req, res) => {
  const signature = req.headers['x-webhook-signature'];
  const secret = 'your-webhook-secret';

  if (!verifyWebhookSignature(req.body, signature, secret)) {
    return res.status(401).json({ error: 'Invalid signature' });
  }

  // Process webhook...
  res.json({ received: true });
});
```

**Verify Signature (Python):**

```python
import hmac
import hashlib
import json

def verify_webhook_signature(payload: dict, signature: str, secret: str) -> bool:
    payload_json = json.dumps(payload, separators=(',', ':'))
    expected_signature = hmac.new(
        secret.encode('utf-8'),
        payload_json.encode('utf-8'),
        hashlib.sha256
    ).hexdigest()

    return hmac.compare_digest(signature, expected_signature)

# In your webhook handler
@app.route('/webhook', methods=['POST'])
def webhook():
    signature = request.headers.get('X-Webhook-Signature')
    secret = 'your-webhook-secret'

    if not verify_webhook_signature(request.json, signature, secret):
        return jsonify({'error': 'Invalid signature'}), 401

    # Process webhook...
    return jsonify({'received': True})
```

### Best Practices

1. **Use HTTPS** - Always use HTTPS URLs for webhook endpoints
2. **Verify Signatures** - Always verify HMAC signatures when using secrets
3. **Validate Payload** - Validate the structure and content of incoming payloads
4. **Idempotency** - Handle duplicate deliveries gracefully using `event_id`
5. **Async Processing** - Return 200 immediately, process asynchronously
6. **Error Handling** - Return appropriate status codes for different error types
7. **Rate Limiting** - Implement rate limiting on your webhook endpoint

## Examples

### Example 1: Slack Notification

Send notifications to Slack when new accounts are created:

```javascript
// Register webhook
const response = await fetch('http://localhost:3000/api/webhooks', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    url: 'https://your-server.com/slack-webhook',
    events: ['create.Account']
  })
});

// Webhook handler
app.post('/slack-webhook', async (req, res) => {
  const { event_type, data } = req.body;

  await fetch(process.env.SLACK_WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text: `🎉 New account created: ${data.name}`,
      blocks: [
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `*${data.name}*\n${data.website || 'No website'}\nIndustry: ${data.industry || 'Unknown'}`
          }
        }
      ]
    })
  });

  res.json({ received: true });
});
```

### Example 2: Email Automation

Trigger email sequences when opportunities are created:

```javascript
// Register webhook
await fetch('http://localhost:3000/api/webhooks', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    url: 'https://your-server.com/email-webhook',
    events: ['create.Opportunity'],
    secret: 'my-secret-key'
  })
});

// Webhook handler with signature verification
app.post('/email-webhook', async (req, res) => {
  const signature = req.headers['x-webhook-signature'];

  if (!verifyWebhookSignature(req.body, signature, 'my-secret-key')) {
    return res.status(401).json({ error: 'Invalid signature' });
  }

  const { data } = req.body;

  // Trigger email sequence via email service API
  await emailService.startSequence({
    recipientId: data.contact_id,
    sequenceName: 'opportunity-follow-up',
    variables: {
      opportunityName: data.name,
      amount: data.amount_acv
    }
  });

  res.json({ received: true });
});
```

### Example 3: Analytics Tracking

Track CRM events in your analytics platform:

```javascript
// Register webhook for all events
await fetch('http://localhost:3000/api/webhooks', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    url: 'https://your-server.com/analytics-webhook',
    events: ['*']
  })
});

// Webhook handler
app.post('/analytics-webhook', async (req, res) => {
  const { event_type, entity_type, data } = req.body;

  // Track in analytics platform
  analytics.track({
    event: `CRM ${event_type}`,
    properties: {
      entity_type: entity_type,
      entity_id: data.id,
      entity_name: data.name
    }
  });

  res.json({ received: true });
});
```

### Example 4: Multi-System Sync

Sync CRM data with external systems:

```javascript
// Register webhooks for create and update events
await fetch('http://localhost:3000/api/webhooks', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    url: 'https://your-server.com/sync-webhook',
    events: ['create.*', 'update.*'],
    secret: 'sync-secret'
  })
});

// Webhook handler
app.post('/sync-webhook', async (req, res) => {
  const signature = req.headers['x-webhook-signature'];

  if (!verifyWebhookSignature(req.body, signature, 'sync-secret')) {
    return res.status(401).json({ error: 'Invalid signature' });
  }

  const { event_type, entity_type, data, changes } = req.body;

  // Sync to external system
  if (event_type.startsWith('create')) {
    await externalSystem.create(entity_type, data);
  } else if (event_type.startsWith('update')) {
    await externalSystem.update(entity_type, data.id, changes);
  }

  res.json({ received: true });
});
```

## Monitoring

### Check Webhook Health

Monitor webhook delivery success rates:

```bash
# Get webhook details with failure count
curl http://localhost:3000/api/webhooks/whk_01hqm7x2...

# Get recent delivery history
curl http://localhost:3000/api/webhooks/whk_01hqm7x2.../deliveries?limit=100
```

### Automatic Disabling

Webhooks are automatically disabled if:
- 10 consecutive delivery failures occur
- This prevents endless retry loops for broken webhooks

### Re-enabling Webhooks

```bash
curl -X PUT http://localhost:3000/api/webhooks/whk_01hqm7x2... \
  -H "Content-Type: application/json" \
  -d '{"active": true}'
```

## Troubleshooting

### Webhook Not Triggering

1. Check webhook is active: `GET /api/webhooks/:id`
2. Verify event pattern matches: `create.Account` vs `create.*`
3. Check worker is running and processing events
4. Review worker logs for webhook errors

### Delivery Failures

1. Check delivery history: `GET /api/webhooks/:id/deliveries`
2. Verify webhook URL is accessible from server
3. Check webhook endpoint returns 2xx status code
4. Review `response_code` and `error` in delivery records
5. Test webhook: `POST /api/webhooks/:id/test`

### Signature Verification Issues

1. Ensure secret matches between registration and verification
2. Verify payload is JSON-stringified with no extra whitespace
3. Use timing-safe comparison to prevent timing attacks
4. Check HMAC algorithm is SHA-256

## Reference

### Webhook Object

```typescript
interface Webhook {
  id: string;                    // whk_01hqm7x2...
  url: string;                   // https://your-service.com/webhook
  events: string[];              // ["create.*", "update.*"]
  secret?: string;               // Optional HMAC secret
  active: boolean;               // Is webhook enabled?
  created_at: string;            // ISO 8601 timestamp
  updated_at: string;            // ISO 8601 timestamp
  last_triggered_at?: string;    // Last successful trigger
  failure_count: number;         // Consecutive failures
}
```

### Webhook Delivery Object

```typescript
interface WebhookDelivery {
  id: string;                    // wdl_01hqm8y3...
  webhook_id: string;            // whk_01hqm7x2...
  event_id: string;              // evt_01hqm8x1...
  event_type: string;            // create.Account
  payload: any;                  // Full event payload
  status: 'pending' | 'success' | 'failed';
  response_code?: number;        // HTTP response code
  response_body?: string;        // HTTP response body
  error?: string;                // Error message if failed
  attempts: number;              // Number of delivery attempts
  created_at: string;            // When delivery was created
  delivered_at?: string;         // When delivery completed
}
```

### Event Payload Object

```typescript
interface WebhookPayload {
  event_id: string;              // evt_01hqm8x1...
  event_type: string;            // create.Account
  timestamp: string;             // ISO 8601 timestamp
  entity_type: string;           // Account, Contact, etc.
  entity_id: string;             // acc_01hqm8w9...
  data: any;                     // Full entity data
  changes?: any;                 // Changed fields (for updates)
}
```
