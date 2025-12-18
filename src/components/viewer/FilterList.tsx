import { useState, useCallback, useRef } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

interface FilterListProps {
  columnKey: string;
  sortedValues: [string, number][];
  currentFilterValues: Set<string>;
  onToggleValue: (key: string, value: string) => void;
  onSelectAll: (key: string) => void;
  onClear: (key: string) => void;
}

const INITIAL_ITEMS = 20;
const LOAD_MORE_ITEMS = 20;

export function FilterList({ columnKey, sortedValues, currentFilterValues, onToggleValue, onSelectAll, onClear }: FilterListProps) {
  const [displayCount, setDisplayCount] = useState(INITIAL_ITEMS);
  const scrollRef = useRef<HTMLDivElement>(null);

  const displayedValues = sortedValues.slice(0, displayCount);
  const hasMore = displayCount < sortedValues.length;
  const remainingCount = sortedValues.length - displayCount;

  // 滚动到底部时加载更多
  const handleScroll = useCallback(() => {
    const container = scrollRef.current;
    if (!container || !hasMore) return;

    const { scrollTop, scrollHeight, clientHeight } = container;
    // 距离底部 50px 时触发加载
    if (scrollHeight - scrollTop - clientHeight < 50) {
      setDisplayCount((prev) => Math.min(prev + LOAD_MORE_ITEMS, sortedValues.length));
    }
  }, [hasMore, sortedValues.length]);

  const loadMore = () => {
    setDisplayCount((prev) => Math.min(prev + LOAD_MORE_ITEMS, sortedValues.length));
  };

  return (
    <div className='space-y-2'>
      <div className='flex items-center justify-between text-xs'>
        <span className='font-medium'>筛选: {columnKey}</span>
        <Badge variant='outline' className='text-[10px]'>
          {sortedValues.length} 个值
        </Badge>
      </div>

      {/* 操作按钮 */}
      <div className='flex gap-1'>
        <Button variant='outline' size='sm' className='h-6 text-[10px] flex-1' onClick={() => onSelectAll(columnKey)}>
          全选
        </Button>
        <Button variant='outline' size='sm' className='h-6 text-[10px] flex-1' onClick={() => onClear(columnKey)}>
          清除
        </Button>
      </div>

      {/* 值列表 - 可滚动区域 */}
      <div ref={scrollRef} onScroll={handleScroll} className='max-h-48 overflow-y-auto space-y-1 pr-1'>
        {displayedValues.map(([value, count]) => (
          <label key={value} className='flex items-center gap-2 px-1 py-0.5 rounded hover:bg-muted cursor-pointer text-xs'>
            <Checkbox checked={currentFilterValues.has(value)} onCheckedChange={() => onToggleValue(columnKey, value)} />
            <span className='truncate flex-1' title={value}>
              {value.length > 25 ? value.slice(0, 25) + "..." : value}
            </span>
            <Badge variant='secondary' className='text-[9px] px-1 py-0 h-4 min-w-5 justify-center'>
              {count}
            </Badge>
          </label>
        ))}

        {/* 加载更多提示 */}
        {hasMore && (
          <button
            onClick={loadMore}
            className='w-full py-1.5 text-[10px] text-muted-foreground hover:text-foreground hover:bg-muted rounded transition-colors'
          >
            加载更多 ({remainingCount} 个)
          </button>
        )}
      </div>
    </div>
  );
}
