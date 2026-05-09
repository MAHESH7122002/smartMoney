import { z } from 'zod';

import { router, protectedProcedure } from '../init';
import { parseSmsMessages } from '../../services/sms-parser';

/**
 * SMS parsing input/output schemas.
 */
const smsMessageSchema = z.object({
  sender: z.string(),
  body: z.string(),
  timestamp: z.date(),
});

const smsParseResultSchema = z.object({
  sender: z.string(),
  body: z.string(),
  timestamp: z.date(),
  amount: z.number().positive(),
  category: z.string(),
  subcategory: z.string().nullable(),
  merchantName: z.string(),
  confidence: z.number().min(0).max(1),
  smsId: z.string(),
  parsed: z.boolean(),
  error: z.string().nullable(),
});

/**
 * SMS router.
 * Handles SMS message parsing for transaction extraction.
 */
export const smsRouter = router({
  /**
   * Parse SMS messages to extract transaction data.
   * Uses Python microservice (spaCy/fastText) for NLP.
   */
  parse: protectedProcedure
    .input(z.object({ messages: z.array(smsMessageSchema) }))
    .output(z.array(smsParseResultSchema))
    .mutation(async ({ ctx, input }): Promise<Array<z.infer<typeof smsParseResultSchema>>> => {
      ctx.req.log.info(
        { userId: ctx.userId, messageCount: input.messages.length },
        'Parsing SMS messages'
      );

      // Call SMS parser service
      const results = await parseSmsMessages(input.messages);

      ctx.req.log.info(
        {
          userId: ctx.userId,
          total: results.length,
          parsed: results.filter((r) => r.parsed).length,
          failed: results.filter((r) => !r.parsed).length,
        },
        'SMS parsing complete'
      );

      return results;
    }),
});
