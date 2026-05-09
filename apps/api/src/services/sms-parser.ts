import axios from 'axios';
import { env } from '../config';

/**
 * SMS message input.
 */
interface SmsMessage {
  sender: string;
  body: string;
  timestamp: Date;
}

/**
 * SMS parse result.
 */
export interface SmsParseResult {
  sender: string;
  body: string;
  timestamp: Date;
  amount: number;
  category: string;
  subcategory: string | null;
  merchantName: string;
  confidence: number;
  smsId: string;
  parsed: boolean;
  error: string | null;
}

/**
 * Parse SMS messages using Python microservice.
 * 
 * @param messages - Array of SMS messages to parse
 * @returns Array of parse results
 */
export async function parseSmsMessages(messages: SmsMessage[]): Promise<SmsParseResult[]> {
  try {
    // TODO: Replace with actual Python microservice URL
    const pythonServiceUrl = env.PYTHON_SERVICE_URL || 'http://localhost:8000';

    const response = await axios.post<{ results: SmsParseResult[] }>(
      `${pythonServiceUrl}/parse-sms`,
      { messages },
      {
        timeout: 30000, // 30 second timeout
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data.results;
  } catch (error) {
    // Fallback: return unparsed results if service is unavailable
    console.error('SMS parser service error:', error);

    return messages.map((msg) => ({
      sender: msg.sender,
      body: msg.body,
      timestamp: msg.timestamp,
      amount: 0,
      category: 'UNKNOWN',
      subcategory: null,
      merchantName: msg.sender,
      confidence: 0,
      smsId: `${msg.sender}-${msg.timestamp.getTime()}`,
      parsed: false,
      error: 'SMS parser service unavailable',
    }));
  }
}
