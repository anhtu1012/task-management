/* eslint-disable @typescript-eslint/no-explicit-any */
import { getRequestConfig } from "next-intl/server";
import { cookies } from "next/headers";
import { existsSync, readdirSync, readFileSync } from "fs";
import { join } from "path";

export const locales = ["vi", "en"] as const;
export const defaultLocale = "vi" as const;

export type Locale = (typeof locales)[number];

async function getMessages(locale: string) {
  const localeDir = join(process.cwd(), "messages", locale);

  if (existsSync(localeDir)) {
    const messages: Record<string, any> = {};
    const files = readdirSync(localeDir);

    for (const file of files) {
      if (file.endsWith(".json")) {
        const key = file.replace(".json", "");
        const content = readFileSync(join(localeDir, file), "utf8");
        messages[key] = JSON.parse(content);
      }
    }
    return messages;
  }

  // Fallback to single file if directory doesn't exist (backward compatibility)
  return (await import(`./messages/${locale}.json`)).default;
}

export default getRequestConfig(async () => {
  // Get locale from cookie or use default
  const cookieStore = await cookies();
  const locale =
    (cookieStore.get("NEXT_LOCALE")?.value as Locale) || defaultLocale;

  return {
    locale,
    messages: await getMessages(locale),
  };
});
