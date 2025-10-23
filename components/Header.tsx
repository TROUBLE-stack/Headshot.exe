import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="panel-glass p-4 text-center shadow-[0_0_15px_rgba(0,255,65,0.2)]">
      <h1 className="text-4xl md:text-6xl font-bold uppercase tracking-[0.2em]">
        headshot.exe
        <span className="blinking-cursor">_</span>
      </h1>
      <p className="text-xl mt-2 tracking-wider text-[#00ff41]/70">( by trouble )</p>
    </header>
  );
};