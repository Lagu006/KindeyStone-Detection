import { useCallback, useState } from "react";
import { Upload, Image as ImageIcon } from "lucide-react";

interface ImageUploaderProps {
  onImageSelected: (file: File, preview: string) => void;
}

const ImageUploader = ({ onImageSelected }: ImageUploaderProps) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith("image/")) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        onImageSelected(file, e.target?.result as string);
      };
      reader.readAsDataURL(file);
    },
    [onImageSelected]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={`relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 sm:p-12 transition-all duration-300 cursor-pointer group ${
        isDragging
          ? "border-primary bg-accent scale-[1.02]"
          : "border-border hover:border-primary/50 hover:bg-accent/50"
      }`}
      onClick={() => {
        const input = document.createElement("input");
        input.type = "file";
        input.accept = "image/*";
        input.onchange = (e) => {
          const file = (e.target as HTMLInputElement).files?.[0];
          if (file) handleFile(file);
        };
        input.click();
      }}
    >
      <div className="flex h-14 w-14 sm:h-20 sm:w-20 items-center justify-center rounded-full bg-accent text-primary transition-transform duration-300 group-hover:scale-110">
        <Upload className="h-6 w-6 sm:h-8 sm:w-8" />
      </div>
      <h3 className="mt-4 sm:mt-6 text-base sm:text-lg font-semibold text-foreground text-center">
        Upload CT Scan / Ultrasound Image
      </h3>
      <p className="mt-2 text-sm text-muted-foreground text-center max-w-sm">
        Drag & drop your medical image here, or click to browse.
        <br />
        Supports JPEG, PNG, DICOM formats.
      </p>
      <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
        <ImageIcon className="h-3.5 w-3.5" />
        <span>Max file size: 10MB</span>
      </div>
    </div>
  );
};

export default ImageUploader;
