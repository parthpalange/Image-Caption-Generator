import { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { Copy, ImageUp, Loader2, RefreshCcw, Sparkles, Upload } from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8001";

function App() {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [caption, setCaption] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  const fileLabel = useMemo(() => {
    if (!image) return "PNG, JPG, or WebP";
    return `${image.name} • ${(image.size / 1024 / 1024).toFixed(2)} MB`;
  }, [image]);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Choose an image file.");
      return;
    }

    if (preview) URL.revokeObjectURL(preview);
    setImage(file);
    setPreview(URL.createObjectURL(file));
    setCaption("");
    setError("");
  };

  const generateCaption = async () => {
    if (!image) {
      setError("Upload an image first.");
      return;
    }

    const formData = new FormData();
    formData.append("file", image);

    try {
      setLoading(true);
      setError("");
      const response = await axios.post(`${API_URL}/caption`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setCaption(response.data.caption);
    } catch (err) {
      const message = err.response?.data?.detail || "Caption generation failed. Check that the backend is running.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const resetImage = () => {
    if (preview) URL.revokeObjectURL(preview);
    setImage(null);
    setPreview("");
    setCaption("");
    setError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const copyCaption = async () => {
    if (!caption) return;
    await navigator.clipboard.writeText(caption);
  };

  return (
    <main className="shell">
      <section className="workspace" aria-label="Image caption generator">
        <div className="intro">
          <p className="eyebrow">BLIP Vision-Language Model</p>
          <h1>Image Caption Generator</h1>
          <p className="subtitle">Upload an image and generate a natural-language caption with a FastAPI backend.</p>
        </div>

        <div className="tool">
          <section className="upload-panel" aria-label="Upload image">
            <input
              ref={fileInputRef}
              className="file-input"
              type="file"
              accept="image/*"
              onChange={handleImageChange}
            />

            <button className="drop-zone" type="button" onClick={() => fileInputRef.current?.click()}>
              {preview ? (
                <img src={preview} alt="Selected preview" />
              ) : (
                <span className="empty-preview">
                  <ImageUp size={44} aria-hidden="true" />
                  <span>Select an image</span>
                </span>
              )}
            </button>

            <div className="file-row">
              <span>{fileLabel}</span>
              {image && (
                <button className="icon-button" type="button" onClick={resetImage} aria-label="Clear image">
                  <RefreshCcw size={18} aria-hidden="true" />
                </button>
              )}
            </div>
          </section>

          <section className="result-panel" aria-label="Generated caption">
            <div className="result-header">
              <div>
                <p className="eyebrow">Generated Caption</p>
                <h2>{caption ? "Result" : "Ready"}</h2>
              </div>
              <Sparkles size={24} aria-hidden="true" />
            </div>

            <div className="caption-box">
              {loading && (
                <span className="loading">
                  <Loader2 className="spin" size={20} aria-hidden="true" />
                  Generating caption...
                </span>
              )}
              {!loading && caption && <p>{caption}</p>}
              {!loading && !caption && <p className="muted">Your caption will appear here after processing.</p>}
            </div>

            {error && <p className="error">{error}</p>}

            <div className="actions">
              <button className="primary-button" type="button" onClick={generateCaption} disabled={loading}>
                {loading ? <Loader2 className="spin" size={18} aria-hidden="true" /> : <Upload size={18} aria-hidden="true" />}
                Generate
              </button>
              <button className="secondary-button" type="button" onClick={copyCaption} disabled={!caption}>
                <Copy size={18} aria-hidden="true" />
                Copy
              </button>
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}

export default App;
