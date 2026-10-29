import * as bg from "@bgord/ui";
import { Search } from "lucide-react";
import { FieldWidth } from "./field-width";

export function SearchInput(props: React.JSX.IntrinsicElements["input"]) {
  return (
    <div data-md-grow="1" data-position="relative" data-stack="x" {...FieldWidth}>
      <Search data-color="neutral-500" data-left="2-5" data-position="absolute" data-size="sm" />

      <input
        className="c-input"
        data-pl="8"
        data-width="100%"
        type="search"
        {...bg.Autocomplete.off}
        {...props}
      />
    </div>
  );
}
