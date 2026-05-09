import { NativeModules, NativeEventEmitter, Platform, EmitterSubscription } from 'react-native';

/**
 * SMS message structure returned from native module
 */
export interface SmsMessage {
  /** Unique message ID */
  id: string;
  /** Sender phone number or ID (e.g., HDFCBK) */
  sender: string;
  /** SMS message body */
  body: string;
  /** Unix timestamp in milliseconds */
  timestamp: number;
}

/**
 * Options for retrieving recent SMS messages
 */
export interface GetRecentSmsOptions {
  /** Maximum number of messages to retrieve (default: 100) */
  limit?: number;
  /** Number of days to look back (default: 30) */
  fromDays?: number;
  /** Optional array of sender IDs to filter (default: Indian bank IDs) */
  senderFilter?: string[];
}

/**
 * SMS Reader native module interface
 */
interface SmsReaderNativeModule {
  /**
   * Request READ_SMS and RECEIVE_SMS permissions at runtime
   * @returns Promise<boolean> - true if permissions granted, false otherwise
   */
  requestSmsPermission(): Promise<boolean>;

  /**
   * Retrieve recent SMS messages from inbox
   * @param options - Filter and limit options
   * @returns Promise<SmsMessage[]> - Array of SMS messages
   */
  getRecentSms(options: GetRecentSmsOptions): Promise<SmsMessage[]>;

  /**
   * Register a listener for incoming SMS messages
   * @returns Promise<boolean> - true if listener registered successfully
   */
  registerSmsListener(): Promise<boolean>;

  /**
   * Unregister the SMS listener
   * @returns Promise<boolean> - true if listener unregistered successfully
   */
  unregisterSmsListener(): Promise<boolean>;
}

const LINKING_ERROR =
  `The package 'SmsReader' doesn't seem to be linked. Make sure: \n\n` +
  Platform.select({ ios: "- You have run 'pod install'\n", default: '' }) +
  '- You rebuilt the app after installing the package\n' +
  '- You are not using Expo Go\n';

const SmsReaderNative: SmsReaderNativeModule = NativeModules.SmsReader
  ? NativeModules.SmsReader
  : new Proxy(
      {},
      {
        get() {
          throw new Error(LINKING_ERROR);
        },
      }
    );

const eventEmitter = new NativeEventEmitter(NativeModules.SmsReader);

/**
 * SMS Reader API for reading and listening to SMS messages on Android
 * 
 * @example
 * ```typescript
 * // Request permissions
 * const granted = await SmsReader.requestSmsPermission();
 * 
 * // Get recent SMS
 * const messages = await SmsReader.getRecentSms({ limit: 50, fromDays: 7 });
 * 
 * // Listen for new SMS
 * const subscription = SmsReader.addSmsListener((message) => {
 *   console.log('New SMS:', message);
 * });
 * 
 * // Cleanup
 * subscription.remove();
 * await SmsReader.unregisterSmsListener();
 * ```
 */
export const SmsReader = {
  /**
   * Check if SMS reading is supported on this platform
   * @returns true on Android, false on iOS
   */
  isSupported(): boolean {
    return Platform.OS === 'android';
  },

  /**
   * Request SMS permissions from the user
   * On iOS, this always returns false as SMS reading is not supported
   * 
   * @returns Promise<boolean> - true if permissions granted
   * @throws Error if permission request fails
   */
  async requestSmsPermission(): Promise<boolean> {
    if (!this.isSupported()) {
      return false;
    }

    try {
      return await SmsReaderNative.requestSmsPermission();
    } catch (error) {
      console.error('Failed to request SMS permission:', error);
      throw error;
    }
  },

  /**
   * Retrieve recent SMS messages from the device inbox
   * Automatically filters to Indian bank sender IDs unless custom filter provided
   * 
   * @param options - Filter and pagination options
   * @returns Promise<SmsMessage[]> - Array of SMS messages
   * @throws Error if permissions not granted or read fails
   */
  async getRecentSms(options: GetRecentSmsOptions = {}): Promise<SmsMessage[]> {
    if (!this.isSupported()) {
      return [];
    }

    const defaultOptions: GetRecentSmsOptions = {
      limit: 100,
      fromDays: 30,
      ...options,
    };

    try {
      return await SmsReaderNative.getRecentSms(defaultOptions);
    } catch (error) {
      console.error('Failed to get recent SMS:', error);
      throw error;
    }
  },

  /**
   * Register a listener for incoming SMS messages
   * The listener will be triggered in real-time when a new SMS is received
   * Only SMS from Indian bank sender IDs will trigger the callback
   * 
   * @param callback - Function to call when new SMS is received
   * @returns EmitterSubscription - Subscription object with remove() method
   * @throws Error if listener registration fails
   */
  addSmsListener(callback: (message: SmsMessage) => void): EmitterSubscription {
    if (!this.isSupported()) {
      // Return a no-op subscription for iOS
      return {
        remove: () => {},
      } as EmitterSubscription;
    }

    // Register the native listener
    SmsReaderNative.registerSmsListener().catch((error) => {
      console.error('Failed to register SMS listener:', error);
    });

    // Subscribe to the event
    return eventEmitter.addListener('onSmsReceived', callback);
  },

  /**
   * Unregister the SMS listener
   * Should be called when the listener is no longer needed to free resources
   * 
   * @returns Promise<boolean> - true if unregistered successfully
   * @throws Error if unregister fails
   */
  async unregisterSmsListener(): Promise<boolean> {
    if (!this.isSupported()) {
      return false;
    }

    try {
      return await SmsReaderNative.unregisterSmsListener();
    } catch (error) {
      console.error('Failed to unregister SMS listener:', error);
      throw error;
    }
  },

  /**
   * Default Indian bank sender IDs used for filtering
   */
  BANK_SENDER_IDS: [
    'HDFCBK', 'SBIINB', 'ICICIB', 'AXISBK', 'KOTAKB',
    'PNBSMS', 'CANBNK', 'BOIIND', 'UNIONB', 'IDBIBN',
    'MAHABK', 'INDBK', 'CITIBK', 'SCBANK', 'HSBCIN',
    'DEUTSC', 'YESBNK', 'KVBANK', 'FEDBK', 'RBLBNK',
    'INDUSB', 'DCBBNK', 'KTKBNK', 'TMBBK', 'AUBANK',
    'BANDHN', 'IDFCFB', 'EQUITB', 'PAYTMB', 'FINCUS',
  ] as const,
};

export default SmsReader;
