import { createContext, useContext, useId } from "react";
import { Gap } from "./gap";
import { Spacing } from "./spacing";

const card = {
  className: "c-card",
  "data-basis": "0",
  "data-grow": "1",
  "data-minw": "0",
  "data-stack": "y",
  "data-variant": "flat",
  ...Spacing.surfaceCompact,
  ...Gap.inline,
} as const;

const TileHeaderId = createContext<string | undefined>(undefined);

export function Tiles(props: React.JSX.IntrinsicElements["ul"]) {
  return <ul data-cross="stretch" data-md-wrap="wrap" data-stack="x" {...props} />;
}

export function Tile(props: React.JSX.IntrinsicElements["li"]) {
  const header = useId();

  return (
    <TileHeaderId.Provider value={header}>
      <li aria-labelledby={header} {...card} {...props} />
    </TileHeaderId.Provider>
  );
}

export function TileHeader(props: React.JSX.IntrinsicElements["small"]) {
  const id = useContext(TileHeaderId);

  return (
    <small
      data-color="neutral-600"
      data-fs="xs"
      data-ls="wider"
      data-transform="uppercase"
      id={id}
      {...props}
    />
  );
}

export function TileValue(props: React.JSX.IntrinsicElements["div"]) {
  return <div data-color="neutral-200" data-fw="medium" data-lh="tight" {...props} />;
}

export function TileContext(props: React.JSX.IntrinsicElements["small"]) {
  return <small data-color="neutral-500" data-fs="xs" {...props} />;
}
