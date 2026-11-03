import type { SourceUrlPartsType } from "../../modules/sources/services/source-url-parts";

export function SourceUrl(props: SourceUrlPartsType) {
  return (
    <span data-minw="0" data-stack="x">
      {props.host}
      <span data-color="neutral-600" data-fw="regular" data-transform="truncate">
        {props.path}
      </span>
    </span>
  );
}
