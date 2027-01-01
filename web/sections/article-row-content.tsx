import * as ui from "../components";

export function ArticleRowContent(props: React.JSX.IntrinsicElements["div"]) {
  return (
    <div
      data-article-row-content
      data-grow="1"
      data-minw="0"
      data-position="relative"
      data-stack="y"
      {...ui.Gap.inline}
      {...props}
    />
  );
}
