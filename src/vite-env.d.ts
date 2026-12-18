/// <reference types="vite/client" />

import type { NovaAPI } from './types/novaApi';

declare global {
  interface Window {
    novaAPI?: NovaAPI;
  }
}

export {};
