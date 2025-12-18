// 表格视图组件

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CopyIcon, FilterIcon } from "@/components/icons";
import { formatJsonWithHighlight } from "@/utils/json-formatter";
import { FilterList } from "@/components/viewer/FilterList";
import type { JsonLine } from "@/types";
import type { ColumnFilters } from "@/components/ViewerContent";

interface TableViewProps {
  items: JsonLine[];
  allKeys: string[];
  columnUniqueValues: Record<string, Map<string, number>>;
  columnFilters: ColumnFilters;
  onColumnFiltersChange: (key: string, values: Set<string>) => void;
  onCopy: (text: string) => void;
}

export function TableView({ items, allKeys, columnUniqueValues, columnFilters, onColumnFiltersChange, onCopy }: TableViewProps) {
  const [selectedRow, setSelectedRow] = useState<JsonLine | null>(null);
  const [selectedField, setSelectedField] = useState<string | null>(null);

  const handleCellClick = (item: JsonLine, key: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedRow(item);
    setSelectedField(key);
  };

  const handleRowClick = (item: JsonLine) => {
    setSelectedRow(item);
    setSelectedField(null);
  };

  const handleCloseDialog = () => {
    setSelectedRow(null);
    setSelectedField(null);
  };

  const getDisplayContent = () => {
    if (!selectedRow?.parsed) return selectedRow?.raw || "";
    if (selectedField) {
      const fieldValue = selectedRow.parsed[selectedField];
      if (typeof fieldValue === "string") {
        return fieldValue.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      }
      return formatJsonWithHighlight(fieldValue);
    }
    return formatJsonWithHighlight(selectedRow.parsed);
  };

  // 切换单个值的选中状态
  const toggleFilterValue = (key: string, value: string) => {
    const currentValues = columnFilters[key] || new Set<string>();
    const newValues = new Set(currentValues);
    if (newValues.has(value)) {
      newValues.delete(value);
    } else {
      newValues.add(value);
    }
    onColumnFiltersChange(key, newValues);
  };

  // 全选该列的所有值
  const selectAllValues = (key: string) => {
    const allValuesMap = columnUniqueValues[key] || new Map<string, number>();
    onColumnFiltersChange(key, new Set(allValuesMap.keys()));
  };

  // 清除该列的筛选
  const clearColumnFilter = (key: string) => {
    onColumnFiltersChange(key, new Set<string>());
  };

  // 检查某列是否有激活的筛选
  const isColumnFiltered = (key: string) => {
    const values = columnFilters[key];
    return values && values.size > 0;
  };

  if (allKeys.length === 0) {
    return (
      <div className='text-center py-8 text-muted-foreground'>
        <p>无法以表格方式显示数据（数据可能不是对象格式）</p>
      </div>
    );
  }

  return (
    <>
      <div className='overflow-x-auto rounded-lg border'>
        <table className='w-full text-xs'>
          <thead>
            <tr className='bg-muted/50'>
              <th className='sticky top-0 px-2 py-1.5 text-left font-semibold text-muted-foreground border-b whitespace-nowrap'>#</th>
              {allKeys.map((key) => {
                const valuesMap = columnUniqueValues[key] || new Map<string, number>();
                // 按出现次数降序排列
                const sortedValues = Array.from(valuesMap.entries()).sort((a, b) => b[1] - a[1]);
                const currentFilterValues = columnFilters[key] || new Set<string>();
                const isFiltered = isColumnFiltered(key);

                return (
                  <th key={key} className='sticky top-0 px-2 py-1.5 text-left font-semibold text-muted-foreground border-b whitespace-nowrap'>
                    <div className='flex items-center gap-1'>
                      <span>{key}</span>
                      <Popover>
                        <PopoverTrigger asChild>
                          <button className={`p-0.5 rounded hover:bg-muted transition-colors ${isFiltered ? "bg-primary/20" : ""}`} title='筛选此列'>
                            <FilterIcon active={isFiltered} />
                          </button>
                        </PopoverTrigger>
                        <PopoverContent className='w-56 p-2' align='start' onClick={(e) => e.stopPropagation()}>
                          <FilterList
                            columnKey={key}
                            sortedValues={sortedValues}
                            currentFilterValues={currentFilterValues}
                            onToggleValue={toggleFilterValue}
                            onSelectAll={selectAllValues}
                            onClear={clearColumnFilter}
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  </th>
                );
              })}
              <th className='sticky top-0 px-2 py-1.5 text-left font-semibold text-muted-foreground border-b whitespace-nowrap'>操作</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className='hover:bg-muted/30 transition-colors'>
                <td
                  className='px-2 py-1 border-b text-muted-foreground font-mono cursor-pointer hover:text-primary hover:underline'
                  onClick={() => handleRowClick(item)}
                  title='点击查看完整 JSON'
                >
                  {item.id}
                </td>
                {allKeys.map((key) => {
                  const value = item.parsed?.[key];
                  const displayValue = value === undefined ? "" : typeof value === "object" ? JSON.stringify(value) : String(value);

                  return (
                    <td
                      key={key}
                      className='px-2 py-1 border-b max-w-50 cursor-pointer hover:bg-primary/10'
                      onClick={(e) => handleCellClick(item, key, e)}
                      title={`点击查看 "${key}" 字段`}
                    >
                      <div className='overflow-hidden text-ellipsis whitespace-nowrap'>{displayValue}</div>
                    </td>
                  );
                })}
                <td className='px-2 py-1 border-b'>
                  <Button
                    variant='ghost'
                    size='sm'
                    className='h-5 w-5 p-0'
                    onClick={(e) => {
                      e.stopPropagation();
                      onCopy(item.raw);
                    }}
                  >
                    <CopyIcon />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={selectedRow !== null} onOpenChange={handleCloseDialog}>
        <DialogContent className='max-w-6xl max-h-[80vh] overflow-hidden flex flex-col'>
          <DialogHeader className='flex-shrink-0'>
            <DialogTitle className='text-sm flex items-center gap-2'>
              <Badge variant='outline'>Line {selectedRow?.id}</Badge>
              {selectedField ? (
                <>
                  <span>字段预览</span>
                  <Badge variant='secondary' className='font-mono'>
                    {selectedField}
                  </Badge>
                </>
              ) : (
                <span>JSON 预览</span>
              )}
            </DialogTitle>
          </DialogHeader>
          <ScrollArea className='flex-1 min-h-0 overflow-auto'>
            <pre
              className='font-mono text-xs leading-relaxed p-4 bg-muted/30 rounded-lg whitespace-pre-wrap break-all pr-4'
              dangerouslySetInnerHTML={{ __html: getDisplayContent() }}
            />
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </>
  );
}

