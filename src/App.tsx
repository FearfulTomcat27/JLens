// JSONL Viewer 主应用入口

import { useState, useCallback, useEffect, useRef } from "react";
import { Toaster, toast } from "sonner";
import { Header } from "@/components/Header";
import { UploadZone } from "@/components/UploadZone";
import { ViewerContent } from "@/components/ViewerContent";
import { loadFromStorage, saveToStorage, clearStorage } from "@/utils/storage";
import type { JsonLine, ViewMode } from "@/types";

export default function App() {
  const [lines, setLines] = useState<JsonLine[]>(loadFromStorage);
  const [viewMode, setViewMode] = useState<ViewMode>("card");
  const [searchQuery, setSearchQuery] = useState("");
  const [isDragOver, setIsDragOver] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [isDark, setIsDark] = useState(false);
  const hasRestoredData = useRef(false);
  const itemsPerPage = 20;

  // 显示恢复数据提示（仅首次加载时）
  useEffect(() => {
    if (lines.length > 0 && !hasRestoredData.current) {
      toast.info(`已恢复 ${lines.length} 行历史数据`);
      hasRestoredData.current = true;
    }
  }, [lines.length]);

  // 主题切换
  const toggleTheme = useCallback(() => {
    setIsDark((prev) => {
      const newValue = !prev;
      if (newValue) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
      return newValue;
    });
  }, []);

  // 解析 JSONL 内容
  const parseJsonl = useCallback((content: string) => {
    const rawLines = content.split("\n").filter((line) => line.trim());
    const parsed: JsonLine[] = rawLines.map((line, index) => {
      try {
        const obj = JSON.parse(line);
        return { id: index + 1, raw: line, parsed: obj };
      } catch (e) {
        return {
          id: index + 1,
          raw: line,
          parsed: null,
          error: (e as Error).message,
        };
      }
    });

    setLines(parsed);
    setCurrentPage(1);
    saveToStorage(parsed);

    const errorCount = parsed.filter((l) => l.error).length;
    if (errorCount > 0) {
      toast.info(`已加载 ${parsed.length} 行（${errorCount} 行解析失败）`);
    } else {
      toast.success(`已成功加载 ${parsed.length} 行数据`);
    }
  }, []);

  // 文件上传处理
  const handleFileUpload = useCallback(
    (file: File) => {
      if (!file.name.endsWith(".jsonl") && !file.name.endsWith(".json")) {
        toast.error("请上传 .jsonl 或 .json 文件");
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        parseJsonl(content);
      };
      reader.onerror = () => {
        toast.error("读取文件失败");
      };
      reader.readAsText(file);
    },
    [parseJsonl]
  );

  // 拖放处理
  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFileUpload(file);
    },
    [handleFileUpload]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragOver(false);
  }, []);

  // 粘贴处理（忽略输入框和文本区域内的粘贴）
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement;
      // 如果粘贴目标是输入框或文本区域，不触发解析逻辑
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA") {
        return;
      }
      const text = e.clipboardData?.getData("text");
      if (text && text.trim()) {
        parseJsonl(text);
      }
    };
    document.addEventListener("paste", handlePaste);
    return () => document.removeEventListener("paste", handlePaste);
  }, [parseJsonl]);

  // 复制到剪贴板
  const copyToClipboard = useCallback((text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast.success("已复制到剪贴板");
    });
  }, []);

  // 清除数据
  const clearData = useCallback(() => {
    setLines([]);
    setSearchQuery("");
    setCurrentPage(1);
    clearStorage();
    toast.info("已清除所有数据");
  }, []);

  return (
    <div className='min-h-screen bg-background p-4 md:p-6'>
      <Toaster position='bottom-right' richColors />

      <Header isDark={isDark} onToggleTheme={toggleTheme} />

      {lines.length === 0 ? (
        <UploadZone
          isDragOver={isDragOver}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onFileUpload={handleFileUpload}
        />
      ) : (
        <ViewerContent
          lines={lines}
          viewMode={viewMode}
          searchQuery={searchQuery}
          currentPage={currentPage}
          itemsPerPage={itemsPerPage}
          onViewModeChange={setViewMode}
          onSearchChange={setSearchQuery}
          onPageChange={setCurrentPage}
          onCopy={copyToClipboard}
          onClear={clearData}
        />
      )}
    </div>
  );
}
