import { Webhook } from 'svix';
import { TRPCError } from '@trpc/server';

import { env } from '../config';

/**
 * Clerk webhook event types.
 */
export type ClerkWebhookEvent = 
  | { type: 'user.created'; data: { id: string; email_addresses: Array<{ email_address: string }> } }
  | { type: 'user.updated'; data: { id: string } }
  | { type: 'user.deleted'; data: { id: string } }
  | { type: 'session.created'; data: { id: string; user_id: string } }
  | { type: 'session.ended'; data: { id: string; user_id: string } };

/**
 * Verify Clerk webhook signature using svix.
 * 
 * @param payload - Raw webhook payload as string
 * @param signature - svix-signature header value
 * @param timestamp - svix-timestamp header value
 * @returns Parsed and verified webhook event
 * @throws TRPCError if verification fails
 */
export async function verifyClerkWebhook(
  payload: string,
  signature: string,
  timestamp: string,
): Promise<ClerkWebhookEvent> {
  try {
    const webhook = new Webhook(env.CLERK_WEBHOOK_SECRET);
    
    const event = webhook.verify(payload, {
      'svix-signature': signature,
      'svix-timestamp': timestamp,
      'svix-id': '', // Not required for verification
    }) as ClerkWebhookEvent;

    return event;
  } catch (error) {
    throw new TRPCError({
      code: 'BAD_REQUEST',
      message: 'Invalid webhook signature',
      cause: error,
    });
  }
}
