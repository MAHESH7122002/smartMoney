import { Platform } from 'react-native';
import { SmsReader, SmsMessage } from '../SmsReader';

// Mock the native module
jest.mock('react-native', () => {
  const RN = jest.requireActual('react-native');
  
  RN.NativeModules.SmsReader = {
    requestSmsPermission: jest.fn(),
    getRecentSms: jest.fn(),
    registerSmsListener: jest.fn(),
    unregisterSmsListener: jest.fn(),
  };
  
  RN.NativeEventEmitter = jest.fn().mockImplementation(() => ({
    addListener: jest.fn(() => ({
      remove: jest.fn(),
    })),
  }));
  
  return RN;
});

const mockNativeModule = require('react-native').NativeModules.SmsReader;

describe('SmsReader', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('isSupported', () => {
    it('should return true on Android', () => {
      Platform.OS = 'android';
      expect(SmsReader.isSupported()).toBe(true);
    });

    it('should return false on iOS', () => {
      Platform.OS = 'ios';
      expect(SmsReader.isSupported()).toBe(false);
    });
  });

  describe('requestSmsPermission', () => {
    beforeEach(() => {
      Platform.OS = 'android';
    });

    it('should request permissions and return true when granted', async () => {
      mockNativeModule.requestSmsPermission.mockResolvedValue(true);

      const result = await SmsReader.requestSmsPermission();

      expect(result).toBe(true);
      expect(mockNativeModule.requestSmsPermission).toHaveBeenCalledTimes(1);
    });

    it('should return false when permissions denied', async () => {
      mockNativeModule.requestSmsPermission.mockResolvedValue(false);

      const result = await SmsReader.requestSmsPermission();

      expect(result).toBe(false);
    });

    it('should return false on iOS without calling native module', async () => {
      Platform.OS = 'ios';

      const result = await SmsReader.requestSmsPermission();

      expect(result).toBe(false);
      expect(mockNativeModule.requestSmsPermission).not.toHaveBeenCalled();
    });

    it('should throw error when native module fails', async () => {
      const error = new Error('Permission request failed');
      mockNativeModule.requestSmsPermission.mockRejectedValue(error);

      await expect(SmsReader.requestSmsPermission()).rejects.toThrow(
        'Permission request failed'
      );
    });
  });

  describe('getRecentSms', () => {
    beforeEach(() => {
      Platform.OS = 'android';
    });

    const mockMessages: SmsMessage[] = [
      {
        id: '1',
        sender: 'HDFCBK',
        body: 'Your account has been debited with Rs.500',
        timestamp: Date.now(),
      },
      {
        id: '2',
        sender: 'ICICIB',
        body: 'Your account has been credited with Rs.1000',
        timestamp: Date.now() - 86400000,
      },
    ];

    it('should retrieve recent SMS with default options', async () => {
      mockNativeModule.getRecentSms.mockResolvedValue(mockMessages);

      const result = await SmsReader.getRecentSms();

      expect(result).toEqual(mockMessages);
      expect(mockNativeModule.getRecentSms).toHaveBeenCalledWith({
        limit: 100,
        fromDays: 30,
      });
    });

    it('should retrieve recent SMS with custom options', async () => {
      mockNativeModule.getRecentSms.mockResolvedValue(mockMessages);

      const options = {
        limit: 50,
        fromDays: 7,
        senderFilter: ['HDFCBK', 'ICICIB'],
      };

      const result = await SmsReader.getRecentSms(options);

      expect(result).toEqual(mockMessages);
      expect(mockNativeModule.getRecentSms).toHaveBeenCalledWith(options);
    });

    it('should return empty array on iOS', async () => {
      Platform.OS = 'ios';

      const result = await SmsReader.getRecentSms();

      expect(result).toEqual([]);
      expect(mockNativeModule.getRecentSms).not.toHaveBeenCalled();
    });

    it('should throw error when native module fails', async () => {
      const error = new Error('Failed to read SMS');
      mockNativeModule.getRecentSms.mockRejectedValue(error);

      await expect(SmsReader.getRecentSms()).rejects.toThrow('Failed to read SMS');
    });
  });

  describe('addSmsListener', () => {
    beforeEach(() => {
      Platform.OS = 'android';
    });

    it('should register listener and return subscription', () => {
      mockNativeModule.registerSmsListener.mockResolvedValue(true);

      const callback = jest.fn();
      const subscription = SmsReader.addSmsListener(callback);

      expect(subscription).toHaveProperty('remove');
      expect(typeof subscription.remove).toBe('function');
    });

    it('should return no-op subscription on iOS', () => {
      Platform.OS = 'ios';

      const callback = jest.fn();
      const subscription = SmsReader.addSmsListener(callback);

      expect(subscription).toHaveProperty('remove');
      expect(mockNativeModule.registerSmsListener).not.toHaveBeenCalled();
    });
  });

  describe('unregisterSmsListener', () => {
    beforeEach(() => {
      Platform.OS = 'android';
    });

    it('should unregister listener successfully', async () => {
      mockNativeModule.unregisterSmsListener.mockResolvedValue(true);

      const result = await SmsReader.unregisterSmsListener();

      expect(result).toBe(true);
      expect(mockNativeModule.unregisterSmsListener).toHaveBeenCalledTimes(1);
    });

    it('should return false on iOS', async () => {
      Platform.OS = 'ios';

      const result = await SmsReader.unregisterSmsListener();

      expect(result).toBe(false);
      expect(mockNativeModule.unregisterSmsListener).not.toHaveBeenCalled();
    });

    it('should throw error when native module fails', async () => {
      const error = new Error('Failed to unregister');
      mockNativeModule.unregisterSmsListener.mockRejectedValue(error);

      await expect(SmsReader.unregisterSmsListener()).rejects.toThrow(
        'Failed to unregister'
      );
    });
  });

  describe('BANK_SENDER_IDS', () => {
    it('should contain common Indian bank sender IDs', () => {
      expect(SmsReader.BANK_SENDER_IDS).toContain('HDFCBK');
      expect(SmsReader.BANK_SENDER_IDS).toContain('SBIINB');
      expect(SmsReader.BANK_SENDER_IDS).toContain('ICICIB');
      expect(SmsReader.BANK_SENDER_IDS).toContain('AXISBK');
      expect(SmsReader.BANK_SENDER_IDS.length).toBeGreaterThan(20);
    });
  });
});
