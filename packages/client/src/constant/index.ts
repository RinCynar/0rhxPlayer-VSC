export * from "./shared.js";

import type { WorkspaceConfiguration } from "vscode";
import { homedir } from "node:os";
import { resolve } from "node:path";
import { workspace } from "vscode";

export const CONF = (): WorkspaceConfiguration => workspace.getConfiguration("0rhxplayer");

// Live-read accessors for the playback settings registered in package.json.
// They read via CONF() so each call returns the current workspace value.
export const VOLUME_SETTING = "volume";
export const SPEED_SETTING = "speed";
export const LYRIC_DELAY_SETTING = "lyricDelay";
export const LYRIC_FONT_SIZE_SETTING = "lyricFontSize";

export const SETTING_VOLUME = (): number => CONF().get<number>("volume", 85);
export const SETTING_SPEED = (): number => CONF().get<number>("speed", 1);
export const SETTING_LYRIC_DELAY = (): number => CONF().get<number>("lyricDelay", -1.0);
export const SETTING_LYRIC_FONT_SIZE = (): number => CONF().get<number>("lyricFontSize", 14);

const kConf = CONF();

export const SETTING_DIR = kConf.get<string | null>("cache.path") || resolve(homedir(), ".0rhx", "Player");
export const MUSIC_CACHE_DIR = resolve(SETTING_DIR, "cache", "music");

export const AUTO_START = kConf.get("host.autoStart", false);
export const QUEUE_INIT = kConf.get<"none" | "restore">("queue.initialization", "none");

export const BUTTON_KEY = "button-v2";
export const SPEED_KEY = "speed";
export const VOLUME_KEY = "volume";
export const LYRIC_KEY = "lyric-v3";
export const LOCAL_FOLDER_KEY = "local-folder-v2";
export const REPEAT_KEY = "repeat-v1";
export const SHOW_LYRIC_KEY = "show-lyric-v1";
