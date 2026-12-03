import { z } from "zod";

export const ReadUrlSchema = z.object({
  url: z.string().url().describe("The full web URL to scrape and read into clean Markdown"),
  stealth: z
    .enum(["auto", "force"])
    .optional()
    .default("auto")
    .describe(
      "'auto' tries fast TLS spoofing first and auto-escalates on 403/Turnstile; 'force' routes through full residential proxy + Turnstile solver immediately."
    ),
  max_age: z
    .number()
    .int()
    .nonnegative()
    .optional()
    .default(3600)
    .describe("Redis cache TTL in seconds. Use 0 to force a real-time fresh bypass fetch."),
  include_links: z
    .boolean()
    .optional()
    .default(true)
    .describe("Whether to include extracted outgoing links in the response"),
  only_main_content: z
    .boolean()
    .optional()
    .default(true)
    .describe("Whether to strip navigational headers, footers, and ad noise using Trafilatura"),
});

export const ExtractDataSchema = z.object({
  url: z.string().url().describe("Target webpage URL to extract data from"),
  json_schema: z
    .record(z.string(), z.any())
    .describe("JSON Schema definition defining the desired typed structure"),
  prompt: z
    .string()
    .optional()
    .describe("Optional extraction prompt or instructions for the LLM"),
  stealth: z
    .enum(["auto", "force"])
    .optional()
    .default("auto")
    .describe("Anti-bot bypass level"),
});

export const SearchAndReadSchema = z.object({
  query: z.string().min(1).describe("Search query to execute"),
  limit: z
    .number()
    .int()
    .min(1)
    .max(10)
    .optional()
    .default(5)
    .describe("Number of top results to return (1-10)"),
  scrape_results: z
    .boolean()
    .optional()
    .default(true)
    .describe("Whether to concurrently fetch and convert each search result into clean Markdown"),
});

export const ScreenshotSchema = z.object({
  url: z.string().url().describe("Public HTTP/HTTPS webpage URL to capture"),
  format: z
    .enum(["png", "jpeg", "webp"])
    .optional()
    .default("png")
    .describe("Output image format: png, jpeg, or webp"),
  quality: z
    .number()
    .int()
    .min(1)
    .max(100)
    .optional()
    .default(85)
    .describe("Compression quality (1-100) for JPEG/WebP captures"),
  full_page: z
    .boolean()
    .optional()
    .default(false)
    .describe("Capture the full scrollable page height instead of only the viewport"),
  width: z
    .number()
    .int()
    .min(320)
    .max(3840)
    .optional()
    .default(1440)
    .describe("Viewport width in pixels (320-3840)"),
  height: z
    .number()
    .int()
    .min(240)
    .max(2160)
    .optional()
    .default(900)
    .describe("Viewport height in pixels (240-2160)"),
  device_scale_factor: z
    .number()
    .min(1)
    .max(3)
    .optional()
    .default(1)
    .describe("Retina/HiDPI device pixel ratio multiplier (1-3)"),
  is_mobile: z
    .boolean()
    .optional()
    .default(false)
    .describe("Emulate mobile viewport and touch events"),
  dark_mode: z
    .boolean()
    .optional()
    .default(false)
    .describe("Emulate prefers-color-scheme: dark media query"),
  block_ads: z
    .boolean()
    .optional()
    .default(true)
    .describe("Block ads, trackers, and cookie-consent banners before capture"),
  omit_background: z
    .boolean()
    .optional()
    .default(false)
    .describe("Render transparent background (PNG/WebP)"),
  selector: z
    .string()
    .optional()
    .describe("Optional CSS selector to crop tightly around a DOM element"),
  wait_for_selector: z
    .string()
    .optional()
    .describe("Optional CSS selector to wait for before capture"),
  hide_selectors: z
    .array(z.string())
    .optional()
    .describe("Optional CSS selectors to hide before taking the screenshot"),
  delay_ms: z
    .number()
    .int()
    .min(0)
    .max(15000)
    .optional()
    .default(400)
    .describe("Extra settle delay in ms (0-15000) after page load"),
  timeout: z
    .number()
    .int()
    .min(5)
    .max(120)
    .optional()
    .default(45)
    .describe("Navigation timeout in seconds (5-120)"),
  stealth: z
    .enum(["auto", "force"])
    .optional()
    .default("auto")
    .describe("Anti-bot stealth browser mode"),
  max_age: z
    .number()
    .int()
    .min(0)
    .max(86400)
    .optional()
    .default(0)
    .describe("Optional cache TTL in seconds (0 forces fresh capture)"),
});
