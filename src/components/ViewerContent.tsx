// 主内容区组件

import { useMemo, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SearchIcon, EmptyIcon, CloseIcon } from "@/components/icons";
import { JsonCard } from "@/components/viewer/JsonCard";
import { TableView } from "@/components/viewer/TableView";
import { RawView } from "@/components/viewer/RawView";
import { Pagination } from "@/components/Pagination";
import type { JsonLine, ViewMode } from "@/types";

// 列筛选类型
export type ColumnFilters = Record<string, Set<string>>;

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
  // 列筛选状态
  const [columnFilters, setColumnFilters] = useState<ColumnFilters>({});

  const errorCount = useMemo(() => lines.filter((l) => l.error).length, [lines]);

  // 提取所有列名
  const allKeys = useMemo(() => {
    const keys = new Set<string>();
    lines.forEach((item) => {
      if (item.parsed) {
        Object.keys(item.parsed).forEach((k) => keys.add(k));
      }
    });
    return Array.from(keys);
  }, [lines]);

  // 计算每列的唯一值及其出现次数
  const columnUniqueValues = useMemo(() => {
    const valuesMap: Record<string, Map<string, number>> = {};
    allKeys.forEach((key) => {
      valuesMap[key] = new Map<string, number>();
    });
    lines.forEach((item) => {
      if (item.parsed) {
        allKeys.forEach((key) => {
          const value = item.parsed?.[key];
          if (value !== undefined) {
            const strValue = typeof value === "object" ? JSON.stringify(value) : String(value);
            const currentCount = valuesMap[key].get(strValue) || 0;
            valuesMap[key].set(strValue, currentCount + 1);
          }
        });
      }
    });
    return valuesMap;
  }, [lines, allKeys]);

  // 统一的筛选逻辑：搜索 + 列筛选
  const filteredLines = useMemo(() => {
    let result = lines;

    // 应用搜索筛选
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter((line) => line.raw.toLowerCase().includes(query));
    }

    // 应用列筛选
    const activeFilters = Object.entries(columnFilters).filter(([, values]) => values.size > 0);
    if (activeFilters.length > 0) {
      result = result.filter((line) => {
        if (!line.parsed) return false;
        return activeFilters.every(([key, allowedValues]) => {
          const value = line.parsed?.[key];
          if (value === undefined) return false;
          const strValue = typeof value === "object" ? JSON.stringify(value) : String(value);
          return allowedValues.has(strValue);
        });
      });
    }

    return result;
  }, [lines, searchQuery, columnFilters]);

  // 判断是否有激活的筛选
  const hasActiveFilters = Object.values(columnFilters).some((values) => values.size > 0);

  // 清除所有列筛选
  const clearAllFilters = useCallback(() => {
    setColumnFilters({});
    onPageChange(1);
  }, [onPageChange]);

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
        {(searchQuery || hasActiveFilters) && (
          <Badge variant='outline' className='text-xs'>
            匹配结果: {filteredLines.length}
          </Badge>
        )}
        {hasActiveFilters && (
          <Badge variant='secondary' className='text-xs cursor-pointer hover:bg-destructive/20 flex items-center gap-1' onClick={clearAllFilters}>
            <CloseIcon />
            清除筛选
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
          <TableView
            items={paginatedLines}
            allKeys={allKeys}
            columnUniqueValues={columnUniqueValues}
            columnFilters={columnFilters}
            onColumnFiltersChange={(key, values) => {
              setColumnFilters((prev) => ({ ...prev, [key]: values }));
              onPageChange(1);
            }}
            onCopy={onCopy}
          />
        ) : (
          <RawView items={paginatedLines} />
        )}

        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={onPageChange} />
      </div>
    </>
  );
}

