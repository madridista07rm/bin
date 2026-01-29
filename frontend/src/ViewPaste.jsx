
import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import Navbar from "./Navbar";

export default function ViewPaste() {
  const { id } = useParams();
  const [content, setContent] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch(`/api/pastes/${id}`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => setContent(data.content))
      .catch(() => setError(true));
  }, [id]);

  return (
    <>
      <Navbar />
      <div className="container mt-5">
        {error && <div className="alert alert-danger">Paste not found or expired</div>}
        {content && (
          <pre className="bg-light p-3 border rounded">{content}</pre>
        )}
      </div>
    </>
  );
}
