"use client";

import { useState } from "react";

export default function HomePage() {
  const [file, setFile] = useState<File | null>(null);
  const [invert, setInvert] = useState<boolean>(false);
  const [result, setResult] = useState<{ prediction: string; invert: boolean } | null>(null);
  const [message, setMessage] = useState<string>("");
  const [preview, setPreview] = useState<string | null>(null);

  // Detectar fondo con esquinas
  const detectBackground = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(img, 0, 0);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        const sample = (x: number, y: number) => {
          const idx = (y * canvas.width + x) * 4;
          return (data[idx] + data[idx + 1] + data[idx + 2]) / 3;
        };

        const corners = [
          sample(0, 0),
          sample(canvas.width - 1, 0),
          sample(0, canvas.height - 1),
          sample(canvas.width - 1, canvas.height - 1),
        ];

        const avg = corners.reduce((a, b) => a + b, 0) / corners.length;

        // Fondo blanco → invert = false | Fondo negro → invert = true
        setInvert(avg <= 127);
      };
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!file) {
      setMessage("❌ Debes seleccionar una imagen antes de enviar.");
      return;
    }

    try {
      const img = new Image();
      img.src = URL.createObjectURL(file);
      await new Promise((resolve) => (img.onload = resolve));

      const canvas = document.createElement("canvas");
      canvas.width = 28;
      canvas.height = 28;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("No se pudo crear el canvas.");

      ctx.drawImage(img, 0, 0, 28, 28);

      setPreview(canvas.toDataURL("image/png"));

      const blob: Blob = await new Promise((resolve) =>
        canvas.toBlob((b) => resolve(b as Blob), "image/png")
      );

      const formData = new FormData();
      formData.append("file", blob, "digit.png");
      formData.append("image", blob, "digit.png");
      formData.append("invert", invert ? "true" : "false");

      const response = await fetch(
        "http://ec2-54-81-142-28.compute-1.amazonaws.com:8080/predict",
        {
          method: "POST",
          body: formData,
        }
      );

      if (!response.ok) {
        throw new Error("Error en la petición al servidor.");
      }

      const data = await response.json();

      const resultData = { prediction: data.prediction, invert };
      setResult(resultData);
      setMessage("✅ Resultado guardado en historial");

      const history = JSON.parse(localStorage.getItem("history") || "[]");
      history.push({
        date: new Date().toLocaleString(),
        ...resultData,
      });
      localStorage.setItem("history", JSON.stringify(history));
    } catch (error) {
      console.error(error);
      setMessage("❌ No se pudo procesar la imagen.");
    }
  };

  return (
    <main className="flex flex-col items-center justify-center min-h-screen p-6 relative bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white overflow-hidden">
      {/* Fondo con números grandes */}
      <div className="absolute inset-0 opacity-10 select-none">
        <p className="absolute top-10 left-10 text-[140px] font-bold rotate-12">123</p>
        <p className="absolute bottom-20 right-20 text-[180px] font-extrabold -rotate-6">789</p>
        <p className="absolute top-1/2 left-1/3 text-[200px] font-black rotate-3">456</p>
        <p className="absolute bottom-10 left-1/4 text-[100px] font-bold rotate-12">2025</p>
      </div>

      {/* Contenedor principal */}
      <div className="relative w-full max-w-lg bg-white p-8 rounded-2xl shadow-2xl border border-gray-700 z-10 text-gray-900">
        <h1 className="text-3xl font-extrabold text-center mb-6">🔢 Reconocedor de Dígitos</h1>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <label className="block">
            <span className="font-medium text-gray-700">Sube tu imagen (28×28)</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const f = e.target.files?.[0] || null;
                setFile(f);
                if (f) detectBackground(f);
              }}
              className="mt-2 block w-full text-sm text-gray-700 border border-gray-300 rounded-lg cursor-pointer focus:ring focus:ring-blue-300 focus:border-blue-400"
            />
          </label>

          <div className="text-gray-800">
            <strong>Invert:</strong>{" "}
            <span className={invert ? "text-red-600" : "text-green-600"}>
              {invert ? "true" : "false"}
            </span>
          </div>

          <button
            type="submit"
            className="w-full px-4 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow hover:bg-blue-700 transition-colors"
          >
            🚀 Enviar
          </button>
        </form>

        {preview && (
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">Vista previa enviada al modelo (28×28):</p>
            <img src={preview} alt="preview" className="mx-auto mt-3 border rounded-lg shadow" />
          </div>
        )}

        {result && (
          <div className="mt-6 bg-gray-100 p-5 rounded-lg shadow-inner text-center">
            <p className="text-lg">
              🔢 <strong>Número detectado:</strong> {result.prediction}
            </p>
            <p className="text-lg">
              🎨 <strong>Invert:</strong> {result.invert ? "true" : "false"}
            </p>
          </div>
        )}

        {message && <p className="mt-4 text-center text-gray-700">{message}</p>}

        <div className="mt-6 flex justify-center">
          <a
            href="/history"
            className="px-5 py-3 bg-gray-900 text-white font-semibold rounded-lg shadow hover:bg-black transition-colors"
          >
            📜 Ver historial
          </a>
        </div>
      </div>
    </main>
  );
}
