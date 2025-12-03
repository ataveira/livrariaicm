import React from 'react';
import { QRCodeEditor } from './components/QRCodeEditor';

function App() {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center py-10">
      <QRCodeEditor />
      
      <footer className="mt-12 text-slate-600 text-sm">
        <p>© 2025 QRGen Studio. Powered by Google Gemini.</p>
      </footer>
    </div>
  );
}

export default App;
