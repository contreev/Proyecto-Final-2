"use client";

import React, { useEffect, useState } from "react";

interface HistoryItem {
  date: string;
  prediction: string;
  invert: boolean;
}

export default function HistoryPage(): JSX.Element {
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem("history");
    if (saved) setHistory(JSON.parse(saved));
  }, []);

  const save = (newHist: HistoryItem[]) => {
    setHistory(newHist);
    localStorage.setItem("history", JSON.stringify(newHist));
  };

  const clearHistory = () => {
    if (!confirm("¿Borrar todo el historial?")) return;
    save([]);
  };

  const deleteItem = (index: number) => {
    const copy = [...history];
    copy.splice(index, 1);
    save(copy);
  };

  return (
    <main className="flex flex-col items-center min-h-screen p-8 relative bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white overflow-hidden">
      {/* Fondo con números */}
      <div className="absolute inset-0 opacity-10 select-none">
        <p className="absolute top-10 left-20 text-[120px] font-extrabold rotate-6">1010</p>
        <p className="absolute bottom-20 right-10 text-[180px] font-black -rotate-3">2025</p>
        <p className="absolute top-1/3 left-1/4 text-[160px] font-bold rotate-12">789</p>
      </div>

      <div className="relative w-full max-w-2xl bg-white p-8 rounded-2xl shadow-2xl border border-gray-700 z-10 text-gray-900">
        <h1 className="text-3xl font-extrabold text-center mb-6">📜 Historial de Peticiones</h1>

        {history.length === 0 ? (
          <p className="text-center text-gray-600">No hay registros aún.</p>
        ) : (
          <ul className="divide-y divide-gray-200">
            {history.map((it, idx) => (
              <li key={idx} className="py-4 flex justify-between items-start">
                <div>
                  <p className="text-sm text-gray-500">📅 {it.date}</p>
                  <p className="text-lg">🔢 <strong>{it.prediction}</strong></p>
                  <p className="text-sm text-gray-700">
                    🎨 Invert:{" "}
                    <span className={it.invert ? "text-red-600" : "text-green-600"}>
                      {it.invert ? "true" : "false"}
                    </span>
                  </p>
                </div>
                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => deleteItem(idx)}
                    className="px-3 py-1 bg-red-500 text-white rounded-lg shadow hover:bg-red-600 transition-colors"
                  >
                    🗑 Eliminar
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="flex justify-center gap-4 mt-8">
          <button
            onClick={clearHistory}
            className="px-5 py-3 bg-gray-900 text-white font-semibold rounded-lg shadow hover:bg-black transition-colors"
          >
            ❌ Borrar todo
          </button>
          <a
            href="/"
            className="px-5 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow hover:bg-blue-700 transition-colors"
          >
            ⬅ Volver al inicio
          </a>
        </div>
      </div>
    </main>
  );
}
