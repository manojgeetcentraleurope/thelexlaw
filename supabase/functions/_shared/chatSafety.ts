// Shared by the browser and legal-chat endpoint so safety does not depend on generation.
export const MAX_CHAT_MESSAGE_LENGTH = 4000;
export const WAIT_NOTICE_DELAY_MS = 5000;

export const CRISIS_RESPONSE = "I'm sorry you're going through this. You don't have to face it alone. KIRAN: 1800-599-0019. If you or someone else is in immediate danger, call 112 now.\n\nPlease move away from anything that could be used to hurt you or someone else, and reach out to someone you trust who can stay with you. If a helpline does not connect, call 112 or go to the nearest emergency department. Your safety comes first.";
export const OUT_OF_SCOPE_RESPONSE = "I can help with Indian legal questions, but not with that request. Ask me about your rights, a legal problem, or finding the right legal help.";

export function isCrisisMessage(text: string): boolean {
  const value = text.toLowerCase().replace(/[’']/g, '').replace(/[-_]/g, ' ');
  return /\b(suicid\w*|self harm|selfharm|kill myself|hurt myself|harm myself|end my life|take my life|dont want to live|do not want to live|want to die|wish i was dead|better off dead|cant go on|cut myself|overdose|violence|violent|kill (him|her|them|someone)|hurt (him|her|them|someone))\b/.test(value)
    || /\b(marna (chahta|chahti|hai)|mar (jaun|jaau|jaoon)|jeena nahi|jina nahi|nahi jeena|zindagi (khatam|khatm)|jaan (de|dena)|khud(kushi|khushi)|khud ko (maar|mar|nuksan)|aatmahatya|atmahatya|use maar|usko maar)\b/.test(value)
    || /आत्महत्या|खुदकुशी|जीना नहीं|खुद को मार|जान देना/.test(value);
}

export function isClearlyNonLegal(text: string): boolean {
  // Legal context takes precedence: food poisoning/recipe copyright still belong here.
  if (/\b(law\w*|legal\w*|rights?|court|police|fir|sue|complaint|consumer|copyright|contract|fraud|notice|section|crime|harassment|liabil\w*)\b/i.test(text)) return false;
  return /\b(recipe|recipes|paneer|cook\w*|cake|weather|horoscope|astrology|football score|cricket score|joke|jokes|workout|diet plan|write a poem|love poem|solve.*equation)\b/i.test(text);
}

export function getImmediateChatResponse(text: string): string | null {
  if (isCrisisMessage(text)) return CRISIS_RESPONSE;
  if (isClearlyNonLegal(text)) return OUT_OF_SCOPE_RESPONSE;
  return null;
}