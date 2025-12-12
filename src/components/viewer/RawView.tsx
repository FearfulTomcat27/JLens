// 原始文本视图组件

import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { JsonLine } from "@/types";

interface RawViewProps {
  items: JsonLine[];
}

export function RawView({ items }: RawViewProps) {
  return (
    <Card>
      <ScrollArea className='h-[500px]'>
        <div className='p-3 font-mono text-xs'>
          {items.map((item) => (
            <div key={item.id} className='flex gap-3 hover:bg-muted/30 py-0.5'>
              <span className='text-muted-foreground min-w-[32px] text-right select-none'>{item.id}</span>
              <span className='flex-1'>{item.raw}</span>
            </div>
          ))}
        </div>
      </ScrollArea>
    </Card>
  );
}
