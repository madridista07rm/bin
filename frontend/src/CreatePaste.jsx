
import { useState } from "react";
import Navbar from "./Navbar";

export default function CreatePaste() {
  const [content, setContent] = useState("");
  const [url, setUrl] = useState("");

  async function createPaste() {
    const res = await fetch("/api/pastes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content })
    });
    const data = await res.json();
    setUrl(data.url);
  }

  return (
    <>
      <Navbar />
      <div className="container mt-5">
        <div className="card shadow-sm">
          <div className="card-body">
            <h3 className="mb-3 text-center">Create Paste</h3>
            <textarea
              className="form-control mb-3"
              rows="8"
              placeholder="Paste your text here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
            <button className="btn btn-primary w-100" onClick={createPaste} disabled={!content.trim()}>
              Create Paste
            </button>
            {url && (
              <div className="alert alert-success mt-3">
                Share URL: <a href={url}>{url}</a>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
