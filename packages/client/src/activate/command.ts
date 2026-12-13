import { IPC, MultiStepInput, STATE } from "../utils/index.js";
import { QueueProvider } from "../treeview/index.js";
import { CONF, SETTING_SPEED, SETTING_VOLUME, SPEED_SETTING, VOLUME_SETTING } from "../constant/index.js";
import { BUTTON_MANAGER } from "../manager/index.js";
import type { ExtensionContext } from "vscode";
import { commands, ConfigurationTarget } from "vscode";
import i18n from "../i18n/index.js";

export function initCommand(context: ExtensionContext): void {
  context.subscriptions.push(
    commands.registerCommand("0rhxplayer.seekbackward", IPC.seek.bind(undefined, -15)),

    commands.registerCommand("0rhxplayer.seekforward", IPC.seek.bind(undefined, 15)),

    commands.registerCommand("0rhxplayer.previous", () => {
      if (QueueProvider.len) IPC.shift(-1);
    }),

    commands.registerCommand("0rhxplayer.next", () => {
      if (QueueProvider.len) IPC.shift(1);
    }),

    commands.registerCommand("0rhxplayer.toggle", IPC.toggle),

    commands.registerCommand("0rhxplayer.repeat", () => IPC.repeat(!STATE.repeat)),

    // The 0rhxplayer.* settings are the source of truth for the initial value and
    // for live changes via onDidChangeConfiguration. The legacy globalState
    // VOLUME_KEY/SPEED_KEY constants are no longer used for the server spawn env.
    commands.registerCommand(
      "0rhxplayer.volume",
      () =>
        void MultiStepInput.run(async (input) => {
          const levelS = await input.showInputBox({
            title: i18n.word.volume,
            step: 1,
            totalSteps: 1,
            value: `${SETTING_VOLUME()}`,
            prompt: `${i18n.sentence.hint.volume} (0~100)`,
          });
          if (/^[1-9]\d$|^\d$|^100$/.exec(levelS)) {
            const level = parseInt(levelS);
            IPC.volume(level);
            await CONF().update(VOLUME_SETTING, level, ConfigurationTarget.Global);
          }
          return input.stay();
        }),
    ),

    commands.registerCommand(
      "0rhxplayer.speed",
      () =>
        void MultiStepInput.run(async (input) => {
          const speedS = await input.showInputBox({
            title: i18n.word.speed,
            step: 1,
            totalSteps: 1,
            value: `${SETTING_SPEED()}`,
            prompt: i18n.sentence.hint.speed,
          });
          const speed = parseFloat(speedS);
          if (!isNaN(speed)) {
            IPC.speed(speed);
            await CONF().update(SPEED_SETTING, speed, ConfigurationTarget.Global);
          }
          return input.stay();
        }),
    ),

    commands.registerCommand("0rhxplayer.toggleButton", () => BUTTON_MANAGER.toggle()),
  );
}
