# BullMQ Jobs

Background job processing for Smart Money Assistant using BullMQ.

## Queues

### 1. Insight Generation (`insight-generation`)

Generates AI insights from user transactions using Claude API.

**Job Data:**
```typescript
{
  userId: string;
  period: 'WEEKLY' | 'MONTHLY';
  forcedAt?: Date;
}
```

**Worker Logic:**
1. Fetch last 30 days of transactions from MongoDB
2. Build context object with transactions and budget data
3. Call insights microservice (HTTP POST `/generate`)
4. Save generated insights to MongoDB
5. Send FCM push notification

**Rate Limiting:**
- Max 2 concurrent workers
- 1 job per userId per hour (deduplication by jobId)
- Max 10 jobs per minute (limiter)

**Enqueue:**
```typescript
import { enqueueInsightGeneration } from './jobs';

await enqueueInsightGeneration('user_123', 'WEEKLY');
```

---

### 2. SMS Batch Processing (`sms-batch`)

Parses SMS messages and creates transactions.

**Job Data:**
```typescript
{
  userId: string;
  messages: Array<{
    sender: string;
    body: string;
    timestamp: Date;
  }>;
}
```

**Worker Logic:**
1. POST to SMS parser microservice
2. Save parsed transactions via Transaction model
3. Check for duplicates using SMS hash
4. Enqueue insight generation if new transactions > 5

**Rate Limiting:**
- Max 5 concurrent workers

**Enqueue:**
```typescript
import { enqueueSmsProcessing } from './jobs';

await enqueueSmsProcessing('user_123', [
  {
    sender: 'HDFCBK',
    body: 'Rs 500.00 debited from A/c XX1234',
    timestamp: new Date(),
  },
]);
```

---

### 3. Notifications (`notifications`)

Sends push notifications via Firebase Cloud Messaging.

**Job Data:**
```typescript
{
  userId: string;
  title: string;
  body: string;
  data?: Record<string, string>;
}
```

**Worker Logic:**
1. Get user FCM token from UserProfile
2. Check if notifications are enabled
3. Send via Firebase Admin SDK FCM
4. Handle invalid tokens (clear from profile)

**Rate Limiting:**
- Max 10 concurrent workers

**Enqueue:**
```typescript
import { enqueueNotification } from './jobs';

await enqueueNotification(
  'user_123',
  'New Insight',
  'You have a new savings opportunity',
  { type: 'insight', insightId: 'insight_456' }
);
```

---

## Bull Board Dashboard

Monitor and manage jobs at `/admin/queues`.

**Authentication:**
- Protected by `X-Admin-API-Key` header
- Set `ADMIN_API_KEY` in environment variables

**Access:**
```bash
curl -H "X-Admin-API-Key: your_admin_key" http://localhost:3000/admin/queues
```

**Features:**
- View all queues and their status
- Retry failed jobs
- Clean completed/failed jobs
- View job details and logs
- Pause/resume queues

---

## Default Job Options

All queues use these default options:

```typescript
{
  attempts: 3,
  backoff: {
    type: 'exponential',
    delay: 2000,
  },
  removeOnComplete: 100,
  removeOnFail: 1000,
}
```

- **attempts**: Retry up to 3 times on failure
- **backoff**: Exponential backoff (2s, 4s, 8s)
- **removeOnComplete**: Keep last 100 completed jobs
- **removeOnFail**: Keep last 1000 failed jobs

---

## Error Handling

All workers have error handlers that:
- Log errors with context (userId, jobId, error details)
- Do NOT crash the process
- Use structured logging with Pino

**Example:**
```typescript
worker.on('failed', (job, error) => {
  if (job) {
    logger.error(
      {
        jobId: job.id,
        userId: job.data.userId,
        error: error.message,
        stack: error.stack,
      },
      'Worker failed'
    );
  }
});
```

---

## Deduplication

### Insight Generation

Prevents flooding Claude API by using jobId as deduplication key:

```typescript
const jobId = `insight:${userId}:${period}`;
```

Only 1 job per user per period can be queued at a time.

### SMS Batch

Prevents duplicate transactions using SHA256 hash:

```typescript
const smsHash = Transaction.generateSmsHash(sender, body, timestamp);
```

Duplicate SMS messages are skipped during processing.

---

## Graceful Shutdown

Close all workers and connections:

```typescript
import { closeAllWorkers } from './jobs';

process.on('SIGTERM', async () => {
  await closeAllWorkers();
  process.exit(0);
});
```

---

## Environment Variables

Required:
- `REDIS_URL` - Redis connection string
- `ADMIN_API_KEY` - Bull Board authentication key
- `INSIGHTS_SERVICE_URL` - Insights microservice URL (optional, defaults to localhost:8001)
- `SMS_PARSER_URL` - SMS parser microservice URL (optional, defaults to localhost:8000)

---

## Monitoring

### Queue Metrics

```typescript
const queue = insightGenerationQueue;

const counts = await queue.getJobCounts();
console.log(counts);
// {
//   waiting: 5,
//   active: 2,
//   completed: 100,
//   failed: 3,
//   delayed: 0,
//   paused: 0
// }
```

### Worker Events

All workers emit events:
- `completed` - Job completed successfully
- `failed` - Job failed after all retries
- `active` - Job started processing
- `progress` - Job progress updated

---

## Testing

```typescript
import { enqueueInsightGeneration } from './jobs';

// Enqueue test job
await enqueueInsightGeneration('test_user', 'WEEKLY');

// Wait for completion
const job = await insightGenerationQueue.getJob('insight:test_user:WEEKLY');
await job.waitUntilFinished();

// Check result
const result = await job.returnvalue;
expect(result.success).toBe(true);
```

---

## Best Practices

1. **Always use enqueue functions** instead of directly adding jobs
2. **Handle errors gracefully** - don't crash the worker
3. **Use structured logging** with context (userId, jobId)
4. **Set appropriate concurrency** based on resource limits
5. **Monitor Bull Board** for failed jobs
6. **Clean up old jobs** regularly (automatic with removeOnComplete/removeOnFail)
7. **Use deduplication** to prevent duplicate work
8. **Set timeouts** for external API calls
9. **Validate job data** before processing
10. **Test with real data** before deploying

---

**Last Updated:** May 2, 2026
