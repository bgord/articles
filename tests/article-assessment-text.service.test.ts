import { describe, expect, test } from "bun:test";
import * as v from "valibot";
import * as Articles from "+articles";
import * as Assessments from "+assessments";
import * as mocks from "./mocks";

describe("ArticleAssessmentText", () => {
  test("happy path", () => {
    const article = {
      url: mocks.articleUrl.get(),
      title: mocks.articleTitle,
      description: mocks.articleDescription,
    };

    expect(Assessments.Services.ArticleAssessmentText.compose(article)).toEqual(
      new Assessments.Services.ArticleAssessmentText(
        "example.com",
        `Autumn comfort cat photos. ${mocks.articleDescription}`,
      ),
    );
  });

  test("without description", () => {
    const article = { url: mocks.articleUrl.get(), title: mocks.articleTitle, description: null };

    expect(Assessments.Services.ArticleAssessmentText.compose(article)).toEqual(
      new Assessments.Services.ArticleAssessmentText("example.com", "Autumn comfort cat photos"),
    );
  });

  test("without title", () => {
    const article = { url: mocks.articleUrl.get(), title: null, description: mocks.articleDescription };

    expect(Assessments.Services.ArticleAssessmentText.compose(article)).toEqual(null);
  });

  test("strips www", () => {
    const url = v.parse(Articles.VO.ArticleUrlValue, "https://www.example.com/autumn-comfort-cat-photos");
    const article = { url, title: mocks.articleTitle, description: null };

    expect(Assessments.Services.ArticleAssessmentText.compose(article)).toEqual(
      new Assessments.Services.ArticleAssessmentText("example.com", "Autumn comfort cat photos"),
    );
  });

  test("keeps other subdomains", () => {
    const url = v.parse(
      Articles.VO.ArticleUrlValue,
      "https://blog.www.example.com/autumn-comfort-cat-photos",
    );
    const article = { url, title: mocks.articleTitle, description: null };

    expect(Assessments.Services.ArticleAssessmentText.compose(article)).toEqual(
      new Assessments.Services.ArticleAssessmentText("blog.www.example.com", "Autumn comfort cat photos"),
    );
  });

  test("toString", () => {
    const text = new Assessments.Services.ArticleAssessmentText("example.com", "Autumn comfort cat photos");

    const result = text.toString();

    expect(result).toEqual("example.com - Autumn comfort cat photos");
  });
});
