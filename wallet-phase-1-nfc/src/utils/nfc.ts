// Global type declarations for Web NFC API (NDEFReader)
declare global {
  interface Window {
    NDEFReader?: new () => NDEFReaderInstance;
  }
}

interface NDEFReaderInstance {
  write(message: { records: Array<{ recordType: string; data: string }> }): Promise<void>;
  scan(): Promise<void>;
}

export interface NfcResult {
  success: boolean;
  message: string;
}

/**
 * Checks if the Web NFC API is supported by the current browser/device.
 */
export function isWebNfcSupported(): boolean {
  return typeof window !== 'undefined' && 'NDEFReader' in window;
}

/**
 * Prompts the user to hold an NFC tag near their device and writes the URL payload.
 */
export async function writeNfcUrl(url: string): Promise<NfcResult> {
  if (!isWebNfcSupported()) {
    return {
      success: false,
      message:
        'Web NFC is not supported on this browser. NFC tag writing requires Google Chrome on an Android device with NFC enabled.',
    };
  }

  try {
    const NDEFReaderClass = window.NDEFReader!;
    const writer = new NDEFReaderClass();

    await writer.write({
      records: [
        {
          recordType: 'url',
          data: url,
        },
      ],
    });

    return {
      success: true,
      message: 'Successfully programmed NFC tag with profile link!',
    };
  } catch (error: unknown) {
    const err = error as { name?: string; message?: string };
    if (err.name === 'NotAllowedError') {
      return {
        success: false,
        message: 'NFC permission was denied by the user.',
      };
    }
    if (err.name === 'AbortError') {
      return {
        success: false,
        message: 'NFC operation was cancelled.',
      };
    }
    return {
      success: false,
      message: err.message || 'Failed to write to NFC tag. Ensure NFC is turned on and try again.',
    };
  }
}
