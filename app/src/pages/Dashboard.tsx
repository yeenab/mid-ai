import { useState, useRef, useCallback } from "react";
import classnames from "classnames";
import { TfiReload } from "react-icons/tfi";

interface Message {
  text: string;
  type: "error" | "success";
}

interface UploadButtonProps {
  size: number;
  onDragLeave: () => void;
  onDrop: (e: React.DragEvent<HTMLDivElement>) => void;
  onDragOver: (e: React.DragEvent<HTMLDivElement>) => void;
}

export default function DashboardPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [message, setMessage] = useState<Message | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const ALLOWED_TYPES = [
    "application/pdf",
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
  ];

  const ALLOWED_LABELS = "PDF or image files (JPEG, PNG, WEBP, GIF) only";
  const ALLOWED_LABELS_MIN = "supports PDF, JPEG, PNG, WEBP, GIF";

  const showMessage = (text: string, type: "error" | "success"): void => {
    setMessage({ text, type });
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  };

  const handleFile = (file: File | undefined): void => {
    setMessage(null);
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      showMessage(`Please select a ${ALLOWED_LABELS}`, "error");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      showMessage("File size must be less than 10MB", "error");
      return;
    }

    setSelectedFile(file);
  };

  const removeFile = (): void => {
    setSelectedFile(null);
    setMessage(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const uploadFile = (): void => {
    if (!selectedFile) return;

    const formData = new FormData();
    formData.append("pdf", selectedFile);

    fetch("/api/upload", { method: "POST", body: formData })
      .then((res) => res.json())
      .then(() => showMessage("File uploaded successfully!", "success"))
      .catch(() => showMessage("Upload failed. Please try again.", "error"));

    setTimeout(
      () => showMessage("File uploaded successfully!", "success"),
      500,
    );
  };

  const onDragOver = useCallback((e: React.DragEvent<HTMLDivElement>): void => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback((): void => setIsDragging(false), []);

  const onDrop = useCallback((e: React.DragEvent<HTMLDivElement>): void => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, []);

  const messageColors: Record<string, string> = {
    error: "text-red-500 bg-red-50 border border-red-200",
    success: "text-green-600 bg-green-50 border border-green-200",
  };

  const UploadButton = ({
    size,
    onDragLeave,
    onDrop,
    onDragOver,
  }: UploadButtonProps) => {
    return (
      <div
        id="uploadArea"
        className={classnames(
          "border-2 border-dashed border-[#667eea] rounded-lg text-center cursor-pointer transition-all duration-300 bg-[#f8f9ff] hover:border-[#764ba2] hover:bg-[#f0f2ff]",
          size === 1 ? "p-10" : "p-5",
        )}
        onClick={() => fileInputRef.current?.click()}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
      >
        <div
          className={classnames(
            "text-[#667eea]",
            size === 1 ? "text-5xl mb-4" : "text-xl mb-2",
          )}
        >
          📁
        </div>
        {size === 1 && (
          <div className="text-[#666] mb-2">Click to browse or drag & drop</div>
        )}
        <div className="text-gray-400 text-xs font-semibold">
          {size === 1 ? ALLOWED_LABELS : ALLOWED_LABELS_MIN}
        </div>
        <input
          type="file"
          id="fileInput"
          accept=".pdf, image/*"
          className="hidden"
          ref={fileInputRef}
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </div>
    );
  };

  return (
    <div className="bg-[#240600] min-h-screen flex justify-center items-center p-5">
      <div className="bg-white rounded-xl shadow-[0_20px_60px_rgba(0,0,0,0.3)] p-10 max-w-[500px] w-full">
        <h1 className="text-[#333] mb-8 text-center">
          <span className="font-bold block text-[28px]">PapierAI</span>
          <span className="text-[16px]">PDF to Text in a flash ⚡</span>
        </h1>
        <div className="bg-[#FFD5CC] p-4 rounded mb-4">
          <h2 className="">Preview - Dashboard</h2>

          <div className="">
            {selectedFile ? (
              <div className="relative flex gap-4 justify-center items-center">
                <div className="flex-1">
                  <div className="font-semibold text-gray-700 text-sm mb-1">
                    {selectedFile.name}
                  </div>
                  <div className="text-xs text-gray-500">
                    {formatFileSize(selectedFile.size)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={removeFile}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>
            ) : (
              <UploadButton
                size={0}
                onDragLeave={onDragLeave}
                onDrop={onDrop}
                onDragOver={onDragOver}
              />
            )}
          </div>
        </div>
        {!selectedFile ? (
          <>
            <div className="my-4 text-center text-gray-400 text-sm">
              or upload from
            </div>
            <UploadButton
              size={1}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
              onDragOver={onDragOver}
            />
          </>
        ) : (
          <div className="flex gap-3">
            <button
              onClick={removeFile}
              className="flex-1 py-2 px-4 border-2 border-gray-300 text-gray-700 rounded-lg hover:border-gray-400 transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              onClick={uploadFile}
              className="flex-1 py-2 px-4 bg-[#667eea] text-white rounded-lg hover:bg-[#764ba2] transition-colors font-medium flex items-center justify-center gap-2"
            >
              <TfiReload /> Upload
            </button>
          </div>
        )}

        {message && (
          <div
            className={classnames(
              "mt-4 p-3 rounded text-sm font-medium",
              messageColors[message.type],
            )}
          >
            {message.text}
          </div>
        )}
      </div>
    </div>
  );
}
