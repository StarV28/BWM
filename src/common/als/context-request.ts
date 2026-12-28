import { als } from './als.js';

//-------------------------------------------------------------------------------------//
export function getRequestContext() {
  return als.getStore();
}
//---------------------------------------//
export function getRequestId(): string {
  const requestId = getRequestContext()?.requestId;

  if (!requestId) {
    throw new Error('Request context is not initialized');
  }

  return requestId;
}
