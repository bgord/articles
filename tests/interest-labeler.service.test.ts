import { describe, expect, test } from "bun:test";
import * as Articles from "+articles";
import * as Assessments from "+assessments";

describe("InterestLabeler", () => {
  test("read - positive", () => {
    const article = { status: Articles.VO.ArticleStatusEnum.read, opened: false };

    expect(Assessments.Services.InterestLabeler.label(article)).toEqual(
      Assessments.VO.InterestLabelEnum.positive,
    );
  });

  test("delivered - positive", () => {
    const article = { status: Articles.VO.ArticleStatusEnum.delivered, opened: false };

    expect(Assessments.Services.InterestLabeler.label(article)).toEqual(
      Assessments.VO.InterestLabelEnum.positive,
    );
  });

  test("dismissed and opened - positive", () => {
    const article = { status: Articles.VO.ArticleStatusEnum.dismissed, opened: true };

    expect(Assessments.Services.InterestLabeler.label(article)).toEqual(
      Assessments.VO.InterestLabelEnum.positive,
    );
  });

  test("dismissed and not opened - negative", () => {
    const article = { status: Articles.VO.ArticleStatusEnum.dismissed, opened: false };

    expect(Assessments.Services.InterestLabeler.label(article)).toEqual(
      Assessments.VO.InterestLabelEnum.negative,
    );
  });

  test("unread - not labelled", () => {
    const article = { status: Articles.VO.ArticleStatusEnum.unread, opened: true };

    expect(Assessments.Services.InterestLabeler.label(article)).toEqual(null);
  });

  test("initial - not labelled", () => {
    const article = { status: Articles.VO.ArticleStatusEnum.initial, opened: false };

    expect(Assessments.Services.InterestLabeler.label(article)).toEqual(null);
  });
});
