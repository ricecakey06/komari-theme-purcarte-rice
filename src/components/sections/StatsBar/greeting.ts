export interface BubbleGreeting {
  code: "zh" | "en" | "ja";
  lang: string;
  text: string;
}

export const BUBBLE_GREETINGS: readonly BubbleGreeting[] = [
  { code: "zh", lang: "zh-CN", text: "你好！" },
  { code: "en", lang: "en", text: "Hello!" },
  { code: "ja", lang: "ja", text: "こんにちは！" },
];

/** Picks one greeting uniformly at random from Chinese, English, and Japanese. */
export function pickRandomGreeting(
  random: () => number = Math.random
): BubbleGreeting {
  const value = random();
  const normalized = Number.isFinite(value)
    ? value - Math.floor(value)
    : 0;
  const index = Math.min(
    BUBBLE_GREETINGS.length - 1,
    Math.max(0, Math.floor(normalized * BUBBLE_GREETINGS.length))
  );
  return BUBBLE_GREETINGS[index];
}

/** Advances to the next language greeting when a visitor clicks the greeting text. */
export function nextGreeting(current: BubbleGreeting): BubbleGreeting {
  const index = BUBBLE_GREETINGS.findIndex((item) => item.code === current.code);
  return BUBBLE_GREETINGS[(index + 1) % BUBBLE_GREETINGS.length];
}
