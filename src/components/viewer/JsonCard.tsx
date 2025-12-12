// JSON 卡片视图组件

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CopyIcon } from "@/components/icons";
import { formatJsonWithHighlight } from "@/utils/json-formatter";
import type { JsonLine } from "@/types";

interface JsonCardProps {
  item: JsonLine;
  onCopy: (text: string) => void;
}

export function JsonCard({ item, onCopy }: JsonCardProps) {
  const [expanded, setExpanded] = useState(false);

  const formattedJson = useMemo(() => {
    if (item.parsed) {
      return formatJsonWithHighlight(item.parsed);
    }
    return item.raw;
  }, [item]);

  return (
    <Card className='overflow-hidden transition-all hover:border-primary/50'>
      <CardHeader className='flex flex-row items-center justify-between py-1.5 px-3 bg-muted/30 border-b'>
        <Badge variant='outline' className='text-xs font-mono'>
          Line {item.id}
        </Badge>
        <div className='flex gap-1'>
          <Button variant='ghost' size='sm' className='h-6 px-2 text-xs' onClick={() => setExpanded(!expanded)}>
            {expanded ? "收起" : "展开"}
          </Button>
          <Button variant='ghost' size='sm' className='h-6 px-2 text-xs' onClick={() => onCopy(item.raw)}>
            <CopyIcon />
          </Button>
        </div>
      </CardHeader>
      <CardContent className='p-2'>
        {item.error ? (
          <div className='text-destructive text-xs'>
            解析错误: {item.error}
            <pre className='mt-1 opacity-70 text-xs'>{item.raw}</pre>
          </div>
        ) : expanded ? (
          <ScrollArea className='max-h-80 overflow-auto'>
            <pre
              className='font-mono text-xs leading-tight whitespace-pre-wrap break-words pr-4'
              dangerouslySetInnerHTML={{ __html: formattedJson }}
            />
          </ScrollArea>
        ) : (
          <div className='overflow-hidden text-ellipsis whitespace-nowrap text-muted-foreground font-mono text-xs'>{item.raw}</div>
        )}
      </CardContent>
    </Card>
  );
}
