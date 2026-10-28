export type SourceCrawlSummaryView = {
  fetched: number;
  inWindow: number;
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
    private readonly inWindow: number,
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
      inWindow: this.inWindow,
      added: this.added,
      rejected: this.rejected,
      failed: this.failed,
    };
  }
}
