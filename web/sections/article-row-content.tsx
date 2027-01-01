import * as ui from "../components";

export function ArticleRowContent(props: React.JSX.IntrinsicElements["div"]) {
  return (
    <div
      data-grow="1"
      data-minw="0"
      data-ml="5"
      data-position="relative"
      data-stack="y"
      {...ui.Gap.inline}
      {...props}
    />
  );
}
