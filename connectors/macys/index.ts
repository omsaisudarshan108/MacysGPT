// Main export file for the Macy's connector

export * from './types.js';
export * from './mock-adapter.js';
export * from './mock-catalog.js';

import { config } from '../../server/src/config/index.js';
import type { MacysAdapter } from './types.js';
import { createMockAdapter } from './mock-adapter.js';

// Factory function to create the appropriate adapter based on configuration
export function createMacysAdapter(): MacysAdapter {
  const adapterType = config.macys.adapter;

  switch (adapterType) {
    case 'mock':
      return createMockAdapter(
        config.checkout.handoffBaseUrl,
        config.checkout.handoffSecret
      );

    case 'api':
      // In production, this would return a real API adapter
      // For now, throw an error as it's not implemented
      throw new Error(
        'Real Macy\'s API adapter not implemented. Use mock adapter for development.'
      );

    default:
      throw new Error(`Unknown adapter type: ${adapterType}`);
  }
}
