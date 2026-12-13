import { workspace } from "vscode";
import type { ExtensionContext } from "vscode";
import {
  LYRIC_DELAY_SETTING,
  LYRIC_FONT_SIZE_SETTING,
  SETTING_LYRIC_DELAY,
  SETTING_LYRIC_FONT_SIZE,
  SETTING_SPEED,
  SETTING_VOLUME,
  SPEED_SETTING,
  VOLUME_SETTING,
} from "../constant/index.js";
import { LyricViewProvider } from "../utils/index.js";
import { IPC } from "../utils/index.js";

// Applies each playback setting live when it changes. Only reacts to changes
// under the "0rhxplayer" configuration namespace.
export function initSettings(context: ExtensionContext): void {
  context.subscriptions.push(
    workspace.onDidChangeConfiguration((e) => {
      if (!e.affectsConfiguration("0rhxplayer")) return;

      if (e.affectsConfiguration(`0rhxplayer.${VOLUME_SETTING}`)) {
        IPC.volume(SETTING_VOLUME());
      }
      if (e.affectsConfiguration(`0rhxplayer.${SPEED_SETTING}`)) {
        IPC.speed(SETTING_SPEED());
      }
      if (e.affectsConfiguration(`0rhxplayer.${LYRIC_DELAY_SETTING}`)) {
        IPC.lyricDelay(SETTING_LYRIC_DELAY());
      }
      if (e.affectsConfiguration(`0rhxplayer.${LYRIC_FONT_SIZE_SETTING}`)) {
        LyricViewProvider.fontSize(SETTING_LYRIC_FONT_SIZE());
      }
    }),
  );
}
