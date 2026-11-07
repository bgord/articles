import { createContext, useContext } from "react";
import type { SourceListItem } from "../../modules/sources/queries/list-sources";
import * as ui from "../components";

const SourceAvatarSizeContext = createContext<ui.SourceAvatarSize>("md");

export function SourceAvatar(props: {
  size?: ui.SourceAvatarSize;
  ring: React.ReactNode;
  identity: React.ReactNode;
  markers: React.ReactNode;
}) {
  const size = props.size ?? "md";

  return (
    <SourceAvatarSizeContext.Provider value={size}>
      <ui.SourceAvatar size={size}>
        {props.ring}

        {props.identity}

        {props.markers}
      </ui.SourceAvatar>
    </SourceAvatarSizeContext.Provider>
  );
}

export function SourceAvatarIdentity(props: SourceListItem) {
  const size = useContext(SourceAvatarSizeContext);

  if (props.iconUrl === null) return <ui.SourceInitial initial={props.url.initial} size={size} />;

  return <ui.SourceAvatarIcon size={size} src={props.iconUrl} />;
}
