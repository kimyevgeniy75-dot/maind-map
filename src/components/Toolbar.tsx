interface ToolbarProps {
  onReset: () => void;
  onExportJSON: () => void;
  onImportJSON: () => void;
  onExportPNG: () => void;
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomReset: () => void;
  onFitView: () => void;
}

export default function Toolbar({
  onReset,
  onExportJSON,
  onImportJSON,
  onExportPNG,
  zoom,
  onZoomIn,
  onZoomOut,
  onZoomReset,
  onFitView,
}: ToolbarProps) {
  return (
    <div className="absolute top-4 left-4 z-50 flex flex-col gap-2">
      {/* Main toolbar */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-2 flex flex-col gap-1">
        <h1 className="text-sm font-bold text-gray-700 px-2 py-1 border-b border-gray-100 mb-1">
          🧠 Mind Map
        </h1>

        <button
          onClick={onZoomIn}
          className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg hover:bg-gray-100 text-gray-700 transition-colors"
          title="Приблизить"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            <line x1="11" y1="8" x2="11" y2="14"></line>
            <line x1="8" y1="11" x2="14" y2="11"></line>
          </svg>
          <span>Приблизить</span>
        </button>

        <button
          onClick={onZoomOut}
          className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg hover:bg-gray-100 text-gray-700 transition-colors"
          title="Отдалить"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            <line x1="8" y1="11" x2="14" y2="11"></line>
          </svg>
          <span>Отдалить</span>
        </button>

        <button
          onClick={onZoomReset}
          className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg hover:bg-gray-100 text-gray-700 transition-colors"
          title="Сбросить масштаб"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path>
            <path d="M3 3v5h5"></path>
          </svg>
          <span>100%</span>
        </button>

        <button
          onClick={onFitView}
          className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg hover:bg-gray-100 text-gray-700 transition-colors"
          title="Вместить всё"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 3h6v6"></path>
            <path d="M9 21H3v-6"></path>
            <path d="M21 3l-7 7"></path>
            <path d="M3 21l7-7"></path>
          </svg>
          <span>Вместить</span>
        </button>

        <div className="border-t border-gray-100 my-1"></div>

        <div className="px-3 py-1 text-xs text-gray-500 text-center">
          {Math.round(zoom * 100)}%
        </div>

        <div className="border-t border-gray-100 my-1"></div>

        <button
          onClick={onExportPNG}
          className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg hover:bg-green-50 text-green-700 transition-colors"
          title="Экспорт в PNG"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="7 10 12 15 17 10"></polyline>
            <line x1="12" y1="15" x2="12" y2="3"></line>
          </svg>
          <span>PNG</span>
        </button>

        <button
          onClick={onExportJSON}
          className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg hover:bg-blue-50 text-blue-700 transition-colors"
          title="Экспорт в JSON"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
          </svg>
          <span>JSON</span>
        </button>

        <button
          onClick={onImportJSON}
          className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg hover:bg-purple-50 text-purple-700 transition-colors"
          title="Импорт из JSON"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="17 8 12 3 7 8"></polyline>
            <line x1="12" y1="3" x2="12" y2="15"></line>
          </svg>
          <span>Импорт</span>
        </button>

        <div className="border-t border-gray-100 my-1"></div>

        <button
          onClick={onReset}
          className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg hover:bg-red-50 text-red-700 transition-colors"
          title="Создать новую карту"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2v4"></path>
            <path d="M12 18v4"></path>
            <path d="M4.93 4.93l2.83 2.83"></path>
            <path d="M16.24 16.24l2.83 2.83"></path>
            <path d="M2 12h4"></path>
            <path d="M18 12h4"></path>
            <path d="M4.93 19.07l2.83-2.83"></path>
            <path d="M16.24 7.76l2.83-2.83"></path>
          </svg>
          <span>Новая</span>
        </button>
      </div>
    </div>
  );
}
