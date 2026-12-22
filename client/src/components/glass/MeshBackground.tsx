import React from 'react';

export const MeshBackground: React.FC = () => {
  return (
    <div className="mesh-bg" aria-hidden="true">
      <div className="mesh-blob mesh-blob-orange" />
      <div className="mesh-blob mesh-blob-peach" />
      <div className="mesh-blob mesh-blob-violet" />
    </div>
  );
};
