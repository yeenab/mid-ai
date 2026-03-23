import { useState, useRef, useCallback } from "react";
import { ClerkProvider } from "@clerk/clerk-react";
import classnames from "classnames";
import { TfiReload } from "react-icons/tfi";
import { Header, Footer } from "./components";

// Get Clerk publishable key from environment variables
// Vite automatically exposes VITE_ prefixed env vars to client
const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY || "";

function AppContent() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [message, setMessage] = useState(null);
  const fileInputRef = useRef(null);

  // support multiple files

  const ALLOWED_TYPES = [
    "application/pdf",
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
  ];

  const ALLOWED_LABELS = "PDF or image files (JPEG, PNG, WEBP, GIF) only";
  const ALLOWED_LABELS_MIN = "supports PDF, JPEG, PNG, WEBP, GIF";

  const showMessage = (text, type) => setMessage({ text, type });
  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  };

  const handleFile = (file) => {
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

  const removeFile = () => {
    setSelectedFile(null);
    setMessage(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const uploadFile = () => {
    if (!selectedFile) return;

    const formData = new FormData();
    formData.append("pdf", selectedFile);

    fetch("/api/upload", { method: "POST", body: formData })
      .then((res) => res.json())
      .then(() => showMessage("File uploaded successfully!", "success"))
      .catch(() => showMessage("Upload failed. Please try again.", "error"));

    // Demo fallback
    setTimeout(
      () => showMessage("File uploaded successfully!", "success"),
      500,
    );
  };

  const onDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback(() => setIsDragging(false), []);

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    handleFile(e.dataTransfer.files[0]);
  }, []);

  const messageColors = {
    error: "text-red-500 bg-red-50 border border-red-200",
    success: "text-green-600 bg-green-50 border border-green-200",
  };

  const UploadButton = ({ size, onDragLeave, onDrop, onDragOver }) => {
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
          onChange={(e) => handleFile(e.target.files[0])}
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
          <h2 className="">Preview</h2>

          <div className="">
            {selectedFile ? (
              <div className="relative flex gap-4 justify-center items-center">
                <div className="mt-3 p-4 bg-[#f8f9ff] rounded-lg relative text-center border w-fit relative">
                  <div
                    className="absolute top-2 right-2 bg-[#ea1629] rounded-full w-6 h-6 text-white flex items-center justify-center cursor-pointer text-xs"
                    onClick={removeFile}
                  >
                    X
                  </div>
                  {selectedFile.type.startsWith("image/") ? (
                    <img
                      src={URL.createObjectURL(selectedFile)}
                      alt="Preview"
                      className="w-full max-h-48 object-contain rounded-md mb-2"
                    />
                  ) : (
                    <div className="text-4xl mb-2">📄</div>
                  )}
                  <div className="font-semibold text-[#333] mb-1 text-xs">
                    {selectedFile.name}
                  </div>
                  <div className="text-[#666] text-sm">
                    {formatFileSize(selectedFile.size)}
                  </div>
                </div>
                <UploadButton
                  onDragOver={onDragOver}
                  onDragLeave={onDragLeave}
                  onDrop={onDrop}
                  size={0}
                />
              </div>
            ) : (
              <div className="mt-3 p-4 bg-[#f8f9ff] rounded-lg text-center text-[#666]">
                No file selected
              </div>
            )}
          </div>
        </div>
        {!selectedFile && (
          <UploadButton
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
            size={1}
          />
        )}
        <div
          id="fileInfo"
          className="hidden mt-5 p-4 bg-[#f8f9ff] rounded-lg relative"
        >
          <div id="fileName" className="font-semibold text-[#333] mb-1"></div>
          <div id="fileSize" className="text-[#666] text-sm"></div>
          <div
            id="removeFile"
            className="bg-[#ea1629] rounded-full w-6 h-6 text-white absolute right-4 top-1/2 -translate-y-1/2 flex items-center justify-center cursor-pointer text-xs"
          >
            X
          </div>
        </div>
        {message && (
          <div
            className={`mt-4 px-4 py-3 rounded-lg text-sm ${messageColors[message.type]}`}
          >
            {message.text}
          </div>
        )}
        <button
          id="uploadBtn"
          className="flex items-center justify-center gap-4 w-full py-[14px] bg-gradient-to-br from-[#FF2B00] to-[#240600] text-white border-0 rounded-lg text-base items-center justify-center font-semibold cursor-pointer mt-5 transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-[0_5px_15px_rgba(102,126,234,0.4)] active:translate-y-0"
          // Add class to enable button only when files are selected
        >
           <TfiReload size={40} className="" />
          Process
        </button>
      </div>
    </div>
  );
}

function AppWrapper({ children }: { children: React.ReactNode }) {
  if (!PUBLISHABLE_KEY) {
    // Fallback when Clerk is not configured - Header will show simple version
    return (
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-grow">
          {children}
        </main>
        <Footer />
      </div>
    );
  }
  
  // When Clerk key is available, wrap with provider
  return (
    <ClerkProvider publishableKey={PUBLISHABLE_KEY}>
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-grow">
          {children}
        </main>
        <Footer />
      </div>
    </ClerkProvider>
  );
}

export default function App() {
  return (
    <AppWrapper>
      <AppContent />
    </AppWrapper>
  );
}
