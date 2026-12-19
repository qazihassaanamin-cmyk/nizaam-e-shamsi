export class GroqTtsError extends Error {
  statusCode: number;
  constructor(statusCode: number, message: string);
}

export function isSameOrigin(origin: string | undefined, host: string | undefined): boolean;
export function allowTtsRequest(clientKey: string, now?: number): boolean;
export function readJsonBody(
  request: AsyncIterable<Uint8Array | string>,
  maximumBytes?: number,
): Promise<unknown>;
export function requestGroqSpeech(
  text: unknown,
  configuration: {
    apiKey?: string;
    model: string;
    voice: string;
  },
): Promise<Uint8Array>;
