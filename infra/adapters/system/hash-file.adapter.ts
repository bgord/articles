import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as Preferences from "+preferences";

type Dependencies = { FileInspection: bg.FileInspectionPort };

export function createHashFile(deps: Dependencies) {
  return new bg.HashFileMetadataAdapter({
    HashContent: new bg.HashContentSha256Strategy(),
    MimeRegistry: new tools.MimeRegistry([...Preferences.VO.ProfileAvatar.MimeRegistry.entries]),
    ...deps,
  });
}
