import { AsyncLocalStorage } from 'node:async_hooks';

export type RequestContext = {
  requestId: string;
};

export const als = new AsyncLocalStorage<RequestContext>();
