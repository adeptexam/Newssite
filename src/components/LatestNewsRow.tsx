import { ArrowRight, Sparkles } from "lucide-react";
import { Link } from "@/lib/router-compat";
import NewsCard from "./NewsCard";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import type { Post } from "@/lib/news";

const LatestNewsRow = ({ posts }: { posts: Post[] }) => {
  if (!posts.length) return null;
  return (
    <Carousel opts={{ align: "start", slidesToScroll: "auto" }} className="mb-12" aria-label="थप ताजा समाचार">
      <div className="mb-5 flex items-center justify-between gap-3 border-b border-nav-border pb-3">
        <h2 className="flex items-center gap-2 text-xl font-bold text-nav-ink sm:text-2xl"><Sparkles className="h-5 w-5 animate-sparkle text-accent" aria-hidden="true" />ताजा समाचार</h2>
        <div className="flex items-center gap-2">
          <Link to="/latest" className="group mr-2 hidden items-center gap-1 text-sm font-semibold text-nav-brand sm:inline-flex">सबै हेर्नुहोस् <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" /></Link>
          <CarouselPrevious aria-label="अघिल्ला समाचार" title="अघिल्ला समाचार" className="static h-11 w-11 translate-x-0 translate-y-0 rounded-md" />
          <CarouselNext aria-label="अर्का समाचार" title="अर्का समाचार" className="static h-11 w-11 translate-x-0 translate-y-0 rounded-md" />
        </div>
      </div>
      <CarouselContent className="-ml-5 items-stretch">
        {posts.map((post) => (
          <CarouselItem key={post.id} className="basis-full pl-5 min-[480px]:basis-1/2 lg:basis-1/4 [&>article]:h-full">
            <NewsCard post={post} />
          </CarouselItem>
        ))}
      </CarouselContent>
    </Carousel>
  );
};

export default LatestNewsRow;