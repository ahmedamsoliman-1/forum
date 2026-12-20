import { cache } from "react";
import {
  getForumStats,
  getProductPageData,
  listProductSummaries,
  listThreads,
} from "@/lib/repo";

export const productSummaries = cache(() => listProductSummaries());
export const forumStats = cache(() => getForumStats());
export const productPage = cache((slug: string) => getProductPageData(slug));
export const recentThreads = cache((limit = 6) =>
  listThreads({ sort: "activity", limit }),
);
