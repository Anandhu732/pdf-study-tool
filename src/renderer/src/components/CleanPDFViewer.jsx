import { useState, useEffect, useRef, useCallback } from "react";

// Professional SVG Icons
const Icons = {
  Upload: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
      <polyline points="7,10 12,15 17,10"/>
      <line x1="12" y1="15" x2="12" y2="3"/>
    </svg>
  ),
  ZoomIn: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8"/>
      <path d="m21 21-4.35-4.35"/>
      <line x1="11" y1="8" x2="11" y2="14"/>
      <line x1="8" y1="11" x2="14" y2="11"/>
    </svg>
  ),
  ZoomOut: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8"/>
      <path d="m21 21-4.35-4.35"/>
      <line x1="8" y1="11" x2="14" y2="11"/>
    </svg>
  ),
  Download: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
      <polyline points="7,10 12,15 17,10"/>
      <line x1="12" y1="15" x2="12" y2="3"/>
    </svg>
  ),
  File: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/>
      <polyline points="13,2 13,9 20,9"/>
    </svg>
  ),
  AlertTriangle: () => (
    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m21.73 18-8-14a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/>
      <path d="M12 9v4"/>
      <path d="m12 17.02.01 0"/>
    </svg>
  )
};

export default function CleanPDFViewer({ onOpenFile, fileInputRef }) {
  console.log('🚀 CleanPDFViewer component is rendering!');

  const [file, setFile] = useState(null);
  const [fileInfo, setFileInfo] = useState(null);
  const [blobUrl, setBlobUrl] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const [windowHeight, setWindowHeight] = useState(window.innerHeight);
  const iframeRef = useRef(null);

  // Responsive breakpoints - Electron desktop optimized
  const isSmallScreen = windowWidth <= 600;  // Smaller Electron window
  const isMobile = windowWidth <= 900;       // Medium Electron window
  const isTablet = windowWidth <= 1200 && windowWidth > 900; // Large Electron window
  const isCompact = windowHeight <= 500;    // Short Electron window

  // Handle window resize for responsive behavior - Electron optimized
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      console.log('📐 Window resized:', width, 'x', height);
      setWindowWidth(width);
      setWindowHeight(height);
    };

    // Initial size detection
    handleResize();

    // Use both resize and orientation change for better Electron support
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);

    // Electron-specific: Listen to window state changes
    const handleElectronResize = () => {
      setTimeout(handleResize, 100); // Small delay for Electron window changes
    };

    document.addEventListener('visibilitychange', handleElectronResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      document.removeEventListener('visibilitychange', handleElectronResize);
    };
  }, []);

  // Handle file selection
  useEffect(() => {
    const handleFileChange = (e) => {
      console.log('📁 File input changed:', e.target.files);
      const selectedFile = e.target.files?.[0];

      if (selectedFile && selectedFile.type === 'application/pdf') {
        processFile(selectedFile);
      } else {
        console.error('❌ Invalid file selected');
        setError('Please select a valid PDF file');
        setFile(null);
        setFileInfo(null);
      }
    };

    if (fileInputRef?.current) {
      fileInputRef.current.addEventListener('change', handleFileChange);
      return () => {
        fileInputRef.current?.removeEventListener('change', handleFileChange);
      };
    }
  }, [fileInputRef]);

  // Process selected file
  const processFile = useCallback(async (selectedFile) => {
    console.log('🔄 Processing PDF file...');
    setLoading(true);
    setError(null);

    try {
      console.log('🔄 Creating blob URL for PDF...');
      const url = URL.createObjectURL(selectedFile);
      console.log('✅ Blob URL created:', url);

      const info = {
        name: selectedFile.name,
        size: (selectedFile.size / 1024 / 1024).toFixed(2) + ' MB',
        type: selectedFile.type,
        lastModified: new Date(selectedFile.lastModified).toLocaleDateString()
      };

      setFile(selectedFile);
      setFileInfo(info);
      setBlobUrl(url);
      setLoading(false);
    } catch (err) {
      console.error('❌ Error processing PDF:', err);
      setError('Failed to load PDF file. Please try again.');
      setLoading(false);
    }
  }, []);

  // PDF controls
  const handleIframeLoad = () => {
    console.log('✅ PDF embed loaded successfully');
  };

  const handleZoomIn = () => {
    const maxZoom = isSmallScreen ? 150 : isMobile ? 175 : isTablet ? 200 : 250;
    const increment = isSmallScreen ? 10 : isMobile ? 15 : 25;
    setZoomLevel(prev => Math.min(prev + increment, maxZoom));
  };

  const handleZoomOut = () => {
    const minZoom = isSmallScreen ? 50 : isMobile ? 60 : 75;
    const decrement = isSmallScreen ? 10 : isMobile ? 15 : 25;
    setZoomLevel(prev => Math.max(prev - decrement, minZoom));
  };

  // Cleanup blob URL when component unmounts or file changes
  useEffect(() => {
    return () => {
      if (blobUrl) {
        URL.revokeObjectURL(blobUrl);
      }
    };
  }, [blobUrl]);

  // No PDF Loaded State
  if (!file) {
    console.log('📄 Rendering welcome screen - no file loaded');
    return (
      <div
        style={{
          display: 'flex',
          height: '100vh',
          width: '100vw',
          background: 'linear-gradient(135deg, #f0f4f8 0%, #e8f2f7 100%)',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: isSmallScreen ? '20px' : isMobile ? '30px' : '40px',
          boxSizing: 'border-box'
        }}
      >
        <div style={{
          textAlign: 'center',
          maxWidth: isSmallScreen ? '320px' : isMobile ? '400px' : isTablet ? '500px' : '600px',
          width: '100%'
        }}>
          <h1 style={{
            color: '#1a202c',
            fontSize: isSmallScreen ? '24px' : isMobile ? '28px' : isTablet ? '30px' : '32px',
            marginBottom: isSmallScreen ? '16px' : '20px',
            fontWeight: '700',
            lineHeight: '1.2'
          }}>
            PDF Study Tool
          </h1>

          <p style={{
            color: '#6b7280',
            fontSize: isSmallScreen ? '14px' : isMobile ? '16px' : '18px',
            marginBottom: isSmallScreen ? '24px' : isMobile ? '28px' : '30px',
            textAlign: 'center',
            lineHeight: '1.6'
          }}>
            Upload a PDF file to get started with your study session
          </p>

          <button
            onClick={onOpenFile}
            style={{
              background: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)',
              color: 'white',
              border: 'none',
              padding: isSmallScreen ? '12px 24px' : isMobile ? '14px 28px' : '16px 32px',
              borderRadius: isSmallScreen ? '12px' : '16px',
              fontSize: isSmallScreen ? '14px' : isMobile ? '16px' : '18px',
              fontWeight: '600',
              cursor: 'pointer',
              boxShadow: '0 10px 25px rgba(79, 70, 229, 0.3)',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              margin: '0 auto'
            }}
          >
            <Icons.Upload />
            Choose PDF File
          </button>
        </div>
      </div>
    );
  }

  // Loading State
  if (loading) {
    return (
      <div style={{
        display: 'flex',
        height: '100vh',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #f0f4f8 0%, #e8f2f7 100%)',
        flexDirection: 'column',
        padding: isSmallScreen ? '20px' : '40px'
      }}>
        <div style={{
          width: isSmallScreen ? '50px' : '60px',
          height: isSmallScreen ? '50px' : '60px',
          border: `4px solid #e5e7eb`,
          borderTop: `4px solid #4f46e5`,
          borderRadius: '50%',
          animation: 'spin 1s linear infinite',
          marginBottom: isSmallScreen ? '16px' : '20px'
        }}></div>
        <h3 style={{
          color: '#1a202c',
          fontSize: isSmallScreen ? '18px' : isMobile ? '19px' : '20px',
          marginBottom: '10px',
          textAlign: 'center'
        }}>Loading PDF...</h3>
        <p style={{
          color: '#6b7280',
          fontSize: isSmallScreen ? '14px' : '16px',
          textAlign: 'center'
        }}>Please wait while we prepare your document</p>
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div style={{
        display: 'flex',
        height: '100vh',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #f0f4f8 0%, #e8f2f7 100%)',
        flexDirection: 'column',
        padding: isSmallScreen ? '20px' : '40px'
      }}>
        <div style={{
          color: '#ef4444',
          fontSize: isSmallScreen ? '40px' : '48px',
          marginBottom: isSmallScreen ? '16px' : '20px'
        }}>
          <Icons.AlertTriangle />
        </div>
        <h3 style={{
          color: '#1a202c',
          fontSize: isSmallScreen ? '18px' : isMobile ? '19px' : '20px',
          marginBottom: '10px',
          textAlign: 'center'
        }}>Error Loading PDF</h3>
        <p style={{
          color: '#6b7280',
          marginBottom: isSmallScreen ? '16px' : '20px',
          fontSize: isSmallScreen ? '14px' : '16px',
          textAlign: 'center',
          maxWidth: isSmallScreen ? '280px' : '400px'
        }}>{error}</p>
        <button
          onClick={onOpenFile}
          style={{
            background: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)',
            color: 'white',
            border: 'none',
            padding: isSmallScreen ? '10px 20px' : '12px 24px',
            borderRadius: '8px',
            fontSize: isSmallScreen ? '13px' : '14px',
            fontWeight: '600',
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(79, 70, 229, 0.3)',
            transition: 'all 0.3s ease'
          }}
        >
          Try Another File
        </button>
      </div>
    );
  }

  // PDF Viewer State
  console.log('📋 Rendering PDF viewer with blobUrl:', blobUrl);
  console.log('📐 Current window size:', windowWidth, 'x', windowHeight, '| isSmallScreen:', isSmallScreen, '| isMobile:', isMobile, '| isCompact:', isCompact);
  return (
    <div style={{
      display: 'flex',
      height: '100vh',
      width: '100vw',
      background: 'linear-gradient(135deg, #f0f4f8 0%, #e8f2f7 100%)',
      flexDirection: (isSmallScreen || isCompact) ? 'column' : 'row',
      overflow: 'hidden'
    }}>
      {/* Sidebar */}
      <div style={{
        width: (isSmallScreen || isCompact) ? '100%' : isSmallScreen ? '60px' : isMobile ? '80px' : '100px',
        height: (isSmallScreen || isCompact) ? (isCompact ? '50px' : '70px') : '100%',
        background: 'linear-gradient(135deg, #2d3748 0%, #374151 100%)',
        display: 'flex',
        flexDirection: (isSmallScreen || isCompact) ? 'row' : 'column',
        alignItems: 'center',
        justifyContent: (isSmallScreen || isCompact) ? 'space-around' : 'flex-start',
        padding: (isSmallScreen || isCompact) ? '8px 16px' : '20px 0',
        gap: (isSmallScreen || isCompact) ? '8px' : '15px',
        boxShadow: (isSmallScreen || isCompact) ? '0 2px 10px rgba(0,0,0,0.1)' : '2px 0 10px rgba(0,0,0,0.1)',
        borderRadius: (isSmallScreen || isCompact) ? '0 0 20px 20px' : '0 20px 20px 0',
        order: (isSmallScreen || isCompact) ? 2 : 1,
        flexShrink: 0
      }}>
        {/* Upload Button */}
        <button
          onClick={onOpenFile}
          style={{
            background: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)',
            border: 'none',
            borderRadius: isSmallScreen ? '8px' : '12px',
            padding: isSmallScreen ? '8px 12px' : isCompact ? '6px 10px' : isMobile ? '10px 14px' : '12px 16px',
            cursor: 'pointer',
            color: 'white',
            fontSize: isSmallScreen ? '14px' : isCompact ? '12px' : isMobile ? '16px' : '18px',
            fontWeight: '600',
            boxShadow: '0 4px 12px rgba(79, 70, 229, 0.3)',
            transition: 'all 0.3s ease',
            display: 'flex',
            alignItems: 'center',
            gap: (isSmallScreen || isCompact) ? '6px' : '8px',
            minWidth: isSmallScreen ? 'auto' : '60px'
          }}
          title="Upload New PDF"
        >
          <Icons.Upload /> {(isSmallScreen || isCompact) && windowWidth > 400 ? 'Upload' : ''}
        </button>

        {/* Zoom In */}
        <button
          onClick={handleZoomIn}
          style={{
            background: 'rgba(255, 255, 255, 0.1)',
            border: 'none',
            borderRadius: isSmallScreen ? '6px' : '8px',
            padding: isSmallScreen ? '6px 10px' : isCompact ? '4px 8px' : isMobile ? '8px 12px' : '10px 14px',
            cursor: 'pointer',
            color: 'white',
            fontSize: isSmallScreen ? '12px' : isCompact ? '10px' : isMobile ? '14px' : '16px',
            fontWeight: '500',
            transition: 'all 0.3s ease',
            display: 'flex',
            alignItems: 'center',
            gap: (isSmallScreen || isCompact) ? '4px' : '6px',
            minWidth: isSmallScreen ? 'auto' : '50px'
          }}
          title="Zoom In"
        >
          <Icons.ZoomIn /> {(isSmallScreen || isCompact) && windowWidth > 400 ? 'Zoom+' : ''}
        </button>

        {/* Zoom Out */}
        <button
          onClick={handleZoomOut}
          style={{
            background: 'rgba(255, 255, 255, 0.1)',
            border: 'none',
            borderRadius: isSmallScreen ? '6px' : '8px',
            padding: isSmallScreen ? '6px 10px' : isCompact ? '4px 8px' : isMobile ? '8px 12px' : '10px 14px',
            cursor: 'pointer',
            color: 'white',
            fontSize: isSmallScreen ? '12px' : isCompact ? '10px' : isMobile ? '14px' : '16px',
            fontWeight: '500',
            transition: 'all 0.3s ease',
            display: 'flex',
            alignItems: 'center',
            gap: (isSmallScreen || isCompact) ? '4px' : '6px',
            minWidth: isSmallScreen ? 'auto' : '50px'
          }}
          title="Zoom Out"
        >
          <Icons.ZoomOut /> {(isSmallScreen || isCompact) && windowWidth > 400 ? 'Zoom-' : ''}
        </button>
      </div>

      {/* PDF Viewer */}
      <div style={{
        flex: 1,
        padding: isSmallScreen ? '8px' : isCompact ? '6px' : isMobile ? '12px' : '16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
        order: (isSmallScreen || isCompact) ? 1 : 2,
        minHeight: isCompact ? '300px' : 'auto'
      }}>
        <div style={{
          width: '100%',
          maxWidth: isSmallScreen ? '100%' : isMobile ? '95%' : isTablet ? '90%' : '95%',
          height: (isSmallScreen || isCompact) ? 'calc(100vh - 90px)' : isMobile ? 'calc(100vh - 20px)' : '100%',
          minHeight: isCompact ? '280px' : '400px',
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(10px)',
          borderRadius: isSmallScreen ? '12px' : '16px',
          overflow: 'hidden',
          boxShadow: '0 20px 60px rgba(0,0,0,0.15), 0 8px 25px rgba(0,0,0,0.1)',
          position: 'relative',
          border: '1px solid rgba(255,255,255,0.3)'
        }}>
          <embed
            ref={iframeRef}
            src={`${blobUrl}#toolbar=0&navpanes=0&scrollbar=1&statusbar=0&messages=0&zoom=fit`}
            type="application/pdf"
            style={{
              width: '100%',
              height: '100%',
              border: 'none',
              borderRadius: isSmallScreen ? '12px' : '16px',
              transform: `scale(${zoomLevel / 100})`,
              transformOrigin: 'center center',
              transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              minHeight: isCompact ? '280px' : '400px'
            }}
            onLoad={handleIframeLoad}
            title="PDF Viewer"
            key={blobUrl} // Force re-render when blob changes
          />
        </div>

        {/* File Info - Floating */}
        <div style={{
          position: 'absolute',
          top: isSmallScreen ? '8px' : isCompact ? '6px' : '12px',
          right: isSmallScreen ? '8px' : isCompact ? '6px' : '12px',
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(10px)',
          borderRadius: isSmallScreen ? '8px' : '10px',
          padding: isSmallScreen ? '6px 8px' : isCompact ? '4px 6px' : '8px 12px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
          border: '1px solid rgba(255,255,255,0.3)',
          maxWidth: isSmallScreen ? '150px' : isCompact ? '120px' : '200px',
          fontSize: isSmallScreen ? '10px' : isCompact ? '9px' : '12px'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: isSmallScreen ? '4px' : '6px',
            marginBottom: '2px'
          }}>
            <div style={{
              color: '#4f46e5',
              fontSize: isSmallScreen ? '14px' : isCompact ? '12px' : '16px',
              flexShrink: 0
            }}>
              <Icons.File />
            </div>
            <div style={{ overflow: 'hidden' }}>
              <h4 style={{
                color: '#1a202c',
                fontSize: isSmallScreen ? '10px' : isCompact ? '9px' : '12px',
                fontWeight: '600',
                margin: 0,
                marginBottom: '1px',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                maxWidth: isSmallScreen ? '80px' : isCompact ? '60px' : '120px'
              }}>{fileInfo?.name}</h4>
              <p style={{
                color: '#6b7280',
                fontSize: isSmallScreen ? '8px' : isCompact ? '7px' : '10px',
                margin: 0,
                whiteSpace: 'nowrap'
              }}>{fileInfo?.size} • {zoomLevel}%</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
