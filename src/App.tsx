import React from 'react';
import Toolbar from './components/Toolbar';
import Sidebar from './components/Sidebar';
import Canvas from './components/Canvas';

function App() {
  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-gray-100 text-gray-900">
      <Toolbar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 relative overflow-hidden">
          <Canvas />
        </main>
      </div>
    </div>
  );
}

export default App;
