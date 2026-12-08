import { TrendingUp, ArrowUpRight, ArrowDownRight } from "lucide-react";

const StockTicker = () => {
  const stocks = [
    { name: "नेप्से", value: "३,०२५.८६", change: "+१.८५", up: true },
    { name: "सेन्सिटिभ", value: "५७८.३२", change: "-०.४५", up: false },
    { name: "फ्लोट", value: "२,१२३.५४", change: "+२.१२", up: true },
    { name: "हाइड्रो", value: "२,८७६.४३", change: "+३.२१", up: true },
    { name: "बैंकिङ", value: "१,८९२.१५", change: "-१.२३", up: false },
  ];

  return (
    <div className="overflow-hidden border-b border-nav-border bg-nav-ink">
      <div className="container mx-auto">
        <div className="flex items-center">
          <div className="z-10 flex flex-shrink-0 items-center gap-2 border-r border-nav-canvas/20 bg-nav-brand px-4 py-2">
            <TrendingUp className="h-4 w-4 text-nav-canvas" />
            <span className="whitespace-nowrap text-sm font-semibold text-nav-canvas">शेयर बजार</span>
          </div>
          <div className="overflow-hidden flex-1">
            <div className="flex animate-ticker">
              {[...stocks, ...stocks].map((stock, index) => (
                <div key={index} className="flex items-center gap-2 whitespace-nowrap px-4 py-2 text-sm text-nav-canvas">
                  <span className="font-medium">{stock.name}</span>
                  <span>{stock.value}</span>
                  <span className={`flex items-center gap-0.5 ${stock.up ? 'text-nav-accent' : 'text-nav-canvas/65'}`}>
                    {stock.up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                    {stock.change}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StockTicker;
