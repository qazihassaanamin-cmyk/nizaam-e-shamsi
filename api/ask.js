import { handleAsk } from "../server/ask.mjs";

export default function handler(request, response) {
  return handleAsk(request, response, process.env);
}
