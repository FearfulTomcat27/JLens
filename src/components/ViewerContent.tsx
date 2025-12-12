// 主内容区组件

import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SearchIcon, EmptyIcon } from "@/components/icons";
import { JsonCard } from "@/components/viewer/JsonCard";
import { TableView } from "@/components/viewer/TableView";
import { RawView } from "@/components/viewer/RawView";
import { Pagination } from "@/components/Pagination";
import type { JsonLine, ViewMode } from "@/types";

interface ViewerContentProps {
  lines: JsonLine[];
  viewMode: ViewMode;
  searchQuery: string;
  currentPage: number;
  itemsPerPage: number;
  onViewModeChange: (mode: ViewMode) => void;
  onSearchChange: (query: string) => void;
  onPageChange: (page: number) => void;
  onCopy: (text: string) => void;
  onClear: () => void;
}

export function ViewerContent({
  lines,
  viewMode,
  searchQuery,
  currentPage,
  itemsPerPage,
  onViewModeChange,
  onSearchChange,
  onPageChange,
  onCopy,
  onClear,
}: ViewerContentProps) {
  const errorCount = useMemo(() => lines.filter((l) => l.error).length, [lines]);

  const filteredLines = useMemo(() => {
    if (!searchQuery.trim()) return lines;
    const query = searchQuery.toLowerCase();
    return lines.filter((line) => line.raw.toLowerCase().includes(query));
  }, [lines, searchQuery]);

  const totalPages = Math.ceil(filteredLines.length / itemsPerPage);

  const paginatedLines = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredLines.slice(start, start + itemsPerPage);
  }, [filteredLines, currentPage, itemsPerPage]);

  return (
    <>
      {/* Stats Bar */}
      <div className='max-w-5xl mx-auto flex gap-2 flex-wrap mb-4'>
        <Badge variant='secondary' className='text-xs'>
          总行数: {lines.length}
        </Badge>
        <Badge variant='secondary' className='text-xs'>
          有效行: {lines.length - errorCount}
        </Badge>
        {errorCount > 0 && (
          <Badge variant='destructive' className='text-xs'>
            错误行: {errorCount}
          </Badge>
        )}
        {searchQuery && (
          <Badge variant='outline' className='text-xs'>
            匹配结果: {filteredLines.length}
          </Badge>
        )}
      </div>

      {/* Controls Bar */}
      <div className='max-w-5xl mx-auto flex gap-2 flex-wrap justify-between items-center mb-4'>
        <div className='relative flex-1 max-w-xs'>
          <SearchIcon />
          <Input
            type='text'
            placeholder='搜索...'
            value={searchQuery}
            onChange={(e) => {
              onSearchChange(e.target.value);
              onPageChange(1);
            }}
            className='pl-9 h-8 text-sm'
          />
        </div>

        <Tabs value={viewMode} onValueChange={(v) => onViewModeChange(v as ViewMode)}>
          <TabsList className='h-8'>
            <TabsTrigger value='card' className='text-xs px-3 h-6'>
              卡片
            </TabsTrigger>
            <TabsTrigger value='table' className='text-xs px-3 h-6'>
              表格
            </TabsTrigger>
            <TabsTrigger value='raw' className='text-xs px-3 h-6'>
              原始
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <Button variant='destructive' size='sm' onClick={onClear}>
          清除数据
        </Button>
      </div>

      {/* JSON Display */}
      <div className='max-w-5xl mx-auto'>
        {filteredLines.length === 0 ? (
          <div className='text-center py-16 text-muted-foreground'>
            <EmptyIcon />
            <h3 className='font-semibold mb-1'>没有匹配的结果</h3>
            <p className='text-sm'>尝试使用其他关键词搜索</p>
          </div>
        ) : viewMode === "card" ? (
          <div className='flex flex-col gap-2'>
            {paginatedLines.map((item) => (
              <JsonCard key={item.id} item={item} onCopy={onCopy} />
            ))}
          </div>
        ) : viewMode === "table" ? (
          <TableView items={paginatedLines} onCopy={onCopy} />
        ) : (
          <RawView items={paginatedLines} />
        )}

        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={onPageChange} />
      </div>
    </>
  );
}
