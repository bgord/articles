import * as bg from "@bgord/ui";
import { Search } from "lucide-react";

export function SearchInput(props: React.JSX.IntrinsicElements["input"]) {
  return (
    <div data-md-width="100%" data-position="relative" data-stack="x">
      <Search data-color="neutral-500" data-left="2-5" data-position="absolute" data-size="sm" />

      <input
        className="c-input"
        data-md-width="100%"
        data-pl="8"
        type="search"
        {...bg.Autocomplete.off}
        {...props}
      />
    </div>
  );
}
