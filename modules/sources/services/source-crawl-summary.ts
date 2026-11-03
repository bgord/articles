export type SourceCrawlSummaryView = {
  fetched: number;
  selected: number;
  added: number;
  rejected: Record<string, number>;
  failed: number;
};

export class SourceCrawlSummary {
  private added = 0;
  private readonly rejected: Record<string, number> = {};
  private failed = 0;

  constructor(
    private readonly fetched: number,
    private readonly selected: number,
  ) {}

  recordAdded(): void {
    this.added++;
  }

  recordRejected(reason: string): void {
    this.rejected[reason] = (this.rejected[reason] ?? 0) + 1;
  }

  recordFailed(): void {
    this.failed++;
  }

  view(): SourceCrawlSummaryView {
    return {
      fetched: this.fetched,
      selected: this.selected,
      added: this.added,
      rejected: this.rejected,
      failed: this.failed,
    };
  }
}
