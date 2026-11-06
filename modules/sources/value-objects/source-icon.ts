import * as tools from "@bgord/tools";

export class SourceIcon {
  static readonly MaxSize = tools.Size.fromKb(256);
  static readonly MimeRegistry = new tools.MimeRegistry([
    tools.Mimes.png,
    tools.Mimes.ico,
    tools.Mimes.jpg,
    tools.Mimes.svg,
  ]);
}
