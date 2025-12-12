// 表格视图组件

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CopyIcon } from "@/components/icons";
import { formatJsonWithHighlight } from "@/utils/json-formatter";
import type { JsonLine } from "@/types";

interface TableViewProps {
  items: JsonLine[];
  onCopy: (text: string) => void;
}

export function TableView({ items, onCopy }: TableViewProps) {
  const [selectedRow, setSelectedRow] = useState<JsonLine | null>(null);
  const [selectedField, setSelectedField] = useState<string | null>(null);

  const allKeys = useMemo(() => {
    const keys = new Set<string>();
    items.forEach((item) => {
      if (item.parsed) {
        Object.keys(item.parsed).forEach((k) => keys.add(k));
      }
    });
    return Array.from(keys);
  }, [items]);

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
              {allKeys.map((key) => (
                <th key={key} className='sticky top-0 px-2 py-1.5 text-left font-semibold text-muted-foreground border-b whitespace-nowrap'>
                  {key}
                </th>
              ))}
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
