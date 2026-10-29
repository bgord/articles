export function SourceAvatarLayer(props: React.JSX.IntrinsicElements["span"]) {
  const { style, ...rest } = props;

  return (
    <span
      data-left="0"
      data-position="absolute"
      data-top="0"
      {...rest}
      style={{ ...style, width: "100%", height: "100%" }}
    />
  );
}
