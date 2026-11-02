import type { SourceSuggestionCandidate } from "./source-suggestion-candidates";

type Rankable = Pick<SourceSuggestionCandidate, "read" | "considered">;

export class SourceSuggestions {
  static rank<T extends Rankable>(items: ReadonlyArray<T>): Array<T> {
    return items.toSorted((a, b) => b.read * a.considered - a.read * b.considered || b.read - a.read);
  }
}
