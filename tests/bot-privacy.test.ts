// The bot must tell people the same as the site's privacy page (N17): someone who
// agrees in the bot has to know everything that is stored about them.
import { describe, expect, it } from "vitest";
import { texts } from "@/bot/texts";
import ru from "@/messages/ru.json";
import uz from "@/messages/uz.json";

const BOT_USER = 1; // groups in messages/*.json, in the page's order
const SHOPKEEPER = 2;

describe.each([
  ["uz", uz.Privacy, texts.uz],
  ["ru", ru.Privacy, texts.ru],
])("privacy texts of the bot, %s", (lang, site, bot) => {
  const stored = [...site.groups[BOT_USER].items, ...site.groups[SHOPKEEPER].items];

  it.each(["privacy", "consentAsk"] as const)("%s names everything the site names: what, why, how long", (key) => {
    expect(stored).toHaveLength(4);
    for (const { what, why, keep } of stored) {
      expect(bot[key]).toContain(what);
      expect(bot[key]).toContain(`${site.why}: ${why}`);
      expect(bot[key]).toContain(`${site.keep}: ${keep}`);
    }
    expect(bot[key]).toContain("/delete");
    expect(bot[key]).toContain(site.notes[1].text[1]); // the law
  });

  it("/delete names the ID kept for a day, and the name among what is deleted", () => {
    const [day, name] = lang === "uz" ? ["1 kun", "ism"] : ["1 день", "имя"];
    for (const text of [bot.deleteAsk, bot.deleteNothing]) {
      expect(text).toContain("Telegram ID");
      expect(text).toContain(day);
    }
    expect(bot.deleteAsk).toContain(name);
  });

  it("fits in one Telegram message (4096 characters)", () => {
    expect(Math.max(bot.privacy.length, bot.consentAsk.length)).toBeLessThan(4096);
  });
});
