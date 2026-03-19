# Analytics API Documentation

The CRM provides powerful SQL-based analytics endpoints for reporting and insights.

## Available Analytics Endpoints

### Pipeline Analytics

**GET /api/query/pipeline**
- Get pipeline value grouped by stage
- Returns: stage name, deal count, total value, average probability

```bash
curl http://localhost:3000/api/query/pipeline
```

### Account Analytics

**GET /api/query/accounts-by-stage**
- Get account distribution by lifecycle stage

```bash
curl http://localhost:3000/api/query/accounts-by-stage
```

**GET /api/query/top-accounts?limit=10**
- Get top accounts by opportunity value
- Query params: `limit` (default: 10)

```bash
curl http://localhost:3000/api/query/top-accounts?limit=5
```

### Activity Analytics

**GET /api/query/recent-activities?days=7**
- Get recent activities
- Query params: `days` (default: 7)

```bash
curl http://localhost:3000/api/query/recent-activities?days=30
```

**GET /api/query/contact-activity?limit=20**
- Get contact engagement metrics
- Query params: `limit` (default: 20)

```bash
curl http://localhost:3000/api/query/contact-activity
```

### Lead Analytics

**GET /api/query/lead-conversion**
- Get lead conversion statistics by status

```bash
curl http://localhost:3000/api/query/lead-conversion
```

### Revenue Analytics

**GET /api/query/revenue-forecast?months=6**
- Get revenue forecast by month
- Query params: `months` (default: 6)

```bash
curl http://localhost:3000/api/query/revenue-forecast?months=12
```

**GET /api/query/closed-won-summary**
- Get summary of closed won deals
- Returns: total_deals, total_value, avg_deal_size

```bash
curl http://localhost:3000/api/query/closed-won-summary
```

### Sales Performance

**GET /api/query/sales-velocity**
- Get average days to close deals
- Returns: avg_days_to_close, deal_count

```bash
curl http://localhost:3000/api/query/sales-velocity
```

**GET /api/query/win-rate**
- Get win rate statistics
- Returns: total_opportunities, closed_won, closed_lost, win_rate

```bash
curl http://localhost:3000/api/query/win-rate
```

### Task Management

**GET /api/query/overdue-tasks**
- Get all overdue tasks with days_overdue

```bash
curl http://localhost:3000/api/query/overdue-tasks
```

### Custom Queries

**POST /api/query/custom**
- Execute custom SQL query (SELECT only)
- Request body: `{ "sql": "SELECT ..." }`

```bash
curl -X POST http://localhost:3000/api/query/custom \
  -H "Content-Type: application/json" \
  -d '{"sql": "SELECT COUNT(*) as total FROM accounts WHERE lifecycle_stage = '\''customer'\''"}'
```

**Security:** Only SELECT queries are allowed. Multiple statements and destructive operations are blocked.

## Example Responses

### Pipeline
```json
{
  "pipeline": [
    {
      "stage": "qualification",
      "count": 5,
      "total_value": 250000,
      "avg_probability": 0.3
    },
    {
      "stage": "proposal",
      "count": 3,
      "total_value": 180000,
      "avg_probability": 0.6
    }
  ],
  "total_stages": 2
}
```

### Top Accounts
```json
{
  "accounts": [
    {
      "id": "acc_123",
      "name": "Enterprise Corp",
      "industry": "Technology",
      "lifecycle_stage": "customer",
      "total_opportunities": 8,
      "total_value": 1200000
    }
  ],
  "count": 1
}
```

### Win Rate
```json
{
  "total_opportunities": 50,
  "closed_won": 20,
  "closed_lost": 10,
  "win_rate": 66.67
}
```

## Use Cases

### Sales Dashboard
```bash
# Get pipeline overview
curl http://localhost:3000/api/query/pipeline

# Get revenue forecast
curl http://localhost:3000/api/query/revenue-forecast

# Get win rate
curl http://localhost:3000/api/query/win-rate
```

### Account Management
```bash
# Top accounts
curl http://localhost:3000/api/query/top-accounts

# Account distribution
curl http://localhost:3000/api/query/accounts-by-stage
```

### Activity Reporting
```bash
# Recent activities
curl http://localhost:3000/api/query/recent-activities?days=7

# Contact engagement
curl http://localhost:3000/api/query/contact-activity
```

## Integration Examples

### JavaScript/TypeScript
```typescript
const response = await fetch('http://localhost:3000/api/query/pipeline');
const { pipeline, total_stages } = await response.json();

pipeline.forEach(stage => {
  console.log(`${stage.stage}: $${stage.total_value} (${stage.count} deals)`);
});
```

### Python
```python
import requests

response = requests.get('http://localhost:3000/api/query/top-accounts?limit=5')
data = response.json()

for account in data['accounts']:
    print(f"{account['name']}: ${account['total_value']}")
```

### cURL Script
```bash
#!/bin/bash
# Daily sales report

echo "=== Pipeline Value ==="
curl -s http://localhost:3000/api/query/pipeline | jq '.pipeline'

echo ""
echo "=== Win Rate ==="
curl -s http://localhost:3000/api/query/win-rate | jq '.'

echo ""
echo "=== Overdue Tasks ==="
curl -s http://localhost:3000/api/query/overdue-tasks | jq '.count'
```
