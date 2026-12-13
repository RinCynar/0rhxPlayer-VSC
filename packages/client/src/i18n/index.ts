import en from "./en.js";
import { env } from "vscode";
import ja from "./ja.js";
import zhCn from "./zh-cn.js";
import zhTw from "./zh-tw.js";

type AvailableLanguages = "en" | "zh-cn" | "zh-tw" | "ja";

const availableLanguages: readonly Exclude<AvailableLanguages, "en">[] = ["zh-cn", "zh-tw", "ja"];

const lang = availableLanguages.find((value) => env.language === value);

const i18n = (() => {
  switch (lang) {
    case "zh-cn":
      return zhCn;
    case "zh-tw":
      return zhTw;
    case "ja":
      return ja;
    default:
      return en;
  }
})();

export default i18n;
