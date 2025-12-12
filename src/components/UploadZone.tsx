// 文件上传区域组件

import { Card, CardContent } from "@/components/ui/card";
import { UploadIcon, EmptyIcon } from "@/components/icons";

interface UploadZoneProps {
  isDragOver: boolean;
  onDrop: (e: React.DragEvent) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: () => void;
  onFileUpload: (file: File) => void;
}

export function UploadZone({ isDragOver, onDrop, onDragOver, onDragLeave, onFileUpload }: UploadZoneProps) {
  return (
    <>
      <Card
        className={`max-w-2xl mx-auto mb-6 cursor-pointer transition-all ${
          isDragOver ? "border-primary ring-2 ring-primary/20" : "hover:border-primary/50"
        }`}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onClick={() => document.getElementById("file-input")?.click()}
      >
        <CardContent className='py-8 text-center'>
          <input
            type='file'
            id='file-input'
            accept='.jsonl,.json'
            className='hidden'
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onFileUpload(file);
            }}
          />
          <UploadIcon />
          <h3 className='font-semibold mb-1'>拖放 JSONL 文件到这里</h3>
          <p className='text-muted-foreground text-sm mb-3'>或点击选择文件</p>
          <div className='flex items-center justify-center gap-2 text-xs text-muted-foreground'>
            <span className='border-t flex-1 max-w-[60px]' />
            <span>或者</span>
            <span className='border-t flex-1 max-w-[60px]' />
          </div>
          <div className='mt-3 inline-flex items-center gap-1 text-xs text-muted-foreground bg-muted px-3 py-1.5 rounded'>
            按 <kbd className='px-1.5 py-0.5 bg-background rounded border text-[10px]'>Ctrl</kbd> +{" "}
            <kbd className='px-1.5 py-0.5 bg-background rounded border text-[10px]'>V</kbd> 粘贴 JSONL 内容
          </div>
        </CardContent>
      </Card>

      <div className='text-center py-16 text-muted-foreground'>
        <EmptyIcon />
        <h3 className='font-semibold mb-1'>暂无数据</h3>
        <p className='text-sm'>上传 JSONL 文件或粘贴内容开始查看</p>
      </div>
    </>
  );
}
