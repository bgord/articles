import type * as bg from "@bgord/ui";
import { Gap } from "./gap";

type DropzoneFile = { file: bg.UseFileReturnType };

export function FileButton(props: React.JSX.IntrinsicElements["label"] & DropzoneFile) {
  const { file, ...rest } = props;

  return (
    <label
      className="c-button"
      data-focus-within="ring"
      data-main="center"
      data-minw="0"
      data-stack="x"
      data-variant="secondary"
      {...Gap.cluster}
      {...file.label.props}
      {...rest}
    />
  );
}

export function DropzoneInput(props: React.JSX.IntrinsicElements["input"] & DropzoneFile) {
  const { file, ...rest } = props;

  return (
    <input
      className="c-visually-hidden"
      disabled={file.isSelected}
      onChange={file.actions.selectFile}
      required
      type="file"
      {...file.input.props}
      {...rest}
    />
  );
}
