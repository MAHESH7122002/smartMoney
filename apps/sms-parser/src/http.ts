/**
 * HTTP client for merchant normalizer service.
 */

import type { MerchantNormalizationResult } from './types';

export interface NormalizeRequest {
  merchants: string[];
}

export interface NormalizeResponse {
  results: MerchantNormalizationResult[];
}

export class MerchantNormalizerClient {
  private baseUrl: string;
  private timeout: number;

  constructor(baseUrl: string, timeout: number = 5000) {
    this.baseUrl = baseUrl.replace(/\/$/, ''); // Remove trailing slash
    this.timeout = timeout;
  }

  /**
   * Normalize a batch of merchant names.
   */
  async normalize(merchants: string[]): Promise<MerchantNormalizationResult[]> {
    if (merchants.length === 0) {
      return [];
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(`${this.baseUrl}/normalize`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ merchants } as NormalizeRequest),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(
          `Merchant normalizer returned ${response.status}: ${response.statusText}`
        );
      }

      const data = (await response.json()) as NormalizeResponse;
      return data.results;
    } catch (error) {
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          throw new Error(
            `Merchant normalizer request timed out after ${this.timeout}ms`
          );
        }
        throw new Error(`Merchant normalizer request failed: ${error.message}`);
      }
      throw error;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  /**
   * Health check.
   */
  async healthCheck(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/health`, {
        method: 'GET',
      });
      return response.ok;
    } catch {
      return false;
    }
  }
}
