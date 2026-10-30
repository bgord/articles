import type { SourceUrlPartsType } from "../../modules/sources/services/source-url-parts";

export function SourceUrl(props: SourceUrlPartsType) {
  return (
    <>
      {props.host}
      <span data-color="neutral-600" data-fw="regular">
        {props.path}
      </span>
    </>
  );
}
