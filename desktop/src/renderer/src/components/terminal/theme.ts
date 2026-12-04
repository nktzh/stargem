import type { ITerminalOptions } from "@xterm/xterm";

export const TERMINAL_OPTIONS: ITerminalOptions = {
  fontFamily: "Geist Mono, monospace",
  fontSize: 13,
  lineHeight: 1.45,
  cursorBlink: true,
  allowTransparency: true,
  theme: {
    background: "#14141F",
    foreground: "#E5E3ED",
    cursor: "#E5E3ED",
    selectionBackground: "#343449",
    black: "#090910",
    brightBlack: "#77758F",
    white: "#E5E3ED",
    brightWhite: "#FFFFFF",
    blue: "#8FC4F5",
    brightBlue: "#8FC4F5",
    green: "#A6DCB4",
    brightGreen: "#A6DCB4",
    yellow: "#F2CB8C",
    brightYellow: "#F2CB8C",
    magenta: "#C3A6F5",
    brightMagenta: "#C3A6F5",
    red: "#F2A7BC",
    brightRed: "#F2A7BC",
    cyan: "#8FC4F5",
    brightCyan: "#8FC4F5",
  },
};

export const EXIT_MESSAGE = "\r\n\x1b[90m[процесс завершён — нажмите «+», чтобы открыть новый терминал]\x1b[0m\r\n";
