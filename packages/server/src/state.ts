import type { NeteaseTypings } from "api";

export const STATE = {
  lyric: <NeteaseTypings.LyricData & { delay: number; idx: number; char: number }>{
    delay: -1.0,
    idx: 0,
    char: 0,
    time: [0],
    text: [["~", "~", "~"]],
    user: [],
  },
};
