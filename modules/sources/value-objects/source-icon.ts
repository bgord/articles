import * as tools from "@bgord/tools";

export type SourceIconFile = { bytes: Uint8Array; contentType: tools.Mime | null };

export class SourceIcon {
  static readonly MaxSize = tools.Size.fromKb(256);
  static readonly RefreshAfter = tools.Duration.Days(7);
  static readonly MimeRegistry = new tools.MimeRegistry([
    tools.Mimes.png,
    tools.Mimes.ico,
    tools.Mimes.jpg,
    tools.Mimes.svg,
  ]);

  private constructor(
    readonly bytes: Uint8Array,
    readonly contentType: tools.Mime,
  ) {}

  static parse(file: SourceIconFile): SourceIcon | null {
    if (tools.Size.fromBytes(file.bytes.length).isGreaterThan(SourceIcon.MaxSize)) return null;
    if (!(file.contentType && SourceIcon.MimeRegistry.hasMime(file.contentType))) return null;

    return new SourceIcon(file.bytes, file.contentType);
  }
}
