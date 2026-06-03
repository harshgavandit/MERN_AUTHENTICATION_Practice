import React from "react";

const Loading = () => {
  return (
    <div className="flex flex-col items-center justify-center h-screen gap-4 bg-black text-white">
      <div className="w-20 h-20 border-4 border-cyan-400 border-dashed rounded-full animate-spin" />
      <div className="text-xl font-semibold">Loading…</div>
    </div>
  );
};

export default Loading;