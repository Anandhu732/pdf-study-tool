import React, { useRef } from 'react';
import CleanPDFViewer from './components/CleanPDFViewer';
import './App.css';

export default function App() {
  const fileInputRef = useRef(null);

  const handleOpenFile = () => {
    fileInputRef.current?.click();
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf"
        style={{ display: 'none' }}
      />
      <CleanPDFViewer onOpenFile={handleOpenFile} fileInputRef={fileInputRef} />
    </>
  );
}
