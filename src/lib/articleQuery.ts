import { queryOptions } from "@tanstack/react-query";
import { publicArticle } from "./public-article.functions";
export const articleQueryOptions = (slug: string) => queryOptions({
  queryKey: ["post", slug], queryFn: () => publicArticle({ data: { slug } }), staleTime: 60_000,
});