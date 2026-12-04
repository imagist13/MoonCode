import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { api } from "@/lib/api";
import CategoriesPage from "./page";

vi.mock("@/lib/api", () => ({
  api: {
    get: vi.fn(),
  },
}));

vi.mock("@/components/blog/CategoryFolderGrid", () => ({
  CategoryFolderGrid: ({
    items,
  }: {
    items: {
      id: number;
      name: string;
      articles: { id: number; title: string }[];
    }[];
  }) => (
    <div>
      {items.map((item) => (
        <section key={item.id} aria-label={item.name}>
          {item.articles.map((article) => (
            <span key={article.id}>{article.title}</span>
          ))}
        </section>
      ))}
    </div>
  ),
}));

const get = vi.mocked(api.get);

describe("CategoriesPage", () => {
  beforeEach(() => {
    get.mockReset();
  });

  it("按分类分别请求文章，文件夹之间不会串数据", async () => {
    get.mockImplementation(async <T,>(path: string) => {
      if (path === "/categories") {
        return {
          code: 20000,
          flag: true,
          message: "操作成功",
          data: [
            { id: 1, categoryName: "前端", articleCount: 1 },
            { id: 2, categoryName: "后端", articleCount: 1 },
          ],
        } as T;
      }

      const categoryId = new URL(path, "http://localhost").searchParams.get(
        "categoryId",
      );
      const article =
        categoryId === "1"
          ? { id: 11, articleTitle: "前端文章" }
          : { id: 22, articleTitle: "后端文章" };

      return {
        code: 20000,
        flag: true,
        message: "操作成功",
        data: { records: [article], count: 1 },
      } as T;
    });

    render(<CategoriesPage />);

    expect(await screen.findByText("前端文章")).toBeInTheDocument();
    expect(screen.getByText("后端文章")).toBeInTheDocument();
    expect(screen.getByLabelText("前端")).not.toContainElement(
      screen.getByText("后端文章"),
    );
    expect(screen.getByLabelText("后端")).not.toContainElement(
      screen.getByText("前端文章"),
    );
    expect(get).toHaveBeenCalledWith(
      "/articles/condition?current=1&size=4&categoryId=1",
    );
    expect(get).toHaveBeenCalledWith(
      "/articles/condition?current=1&size=4&categoryId=2",
    );
  });
});
