import type { IncomingMessage, ServerResponse } from "node:http";
export function handleAsk(req:IncomingMessage,res:ServerResponse,env:Record<string,string>):Promise<void>;
