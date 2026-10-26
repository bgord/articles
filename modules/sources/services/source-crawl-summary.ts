export type SourceCrawlSummaryView = {
  fetched: number;
  inWindow: number;
  added: number;
  rejected: number;
  failed: number;
};

export class SourceCrawlSummary {
  private added = 0;
  private rejected = 0;
  private failed = 0;

  constructor(
    private readonly fetched: number,
    private readonly inWindow: number,
  ) {}

  recordAdded(): void {
    this.added++;
  }

  recordRejected(): void {
    this.rejected++;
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
