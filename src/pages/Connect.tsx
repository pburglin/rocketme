import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import type { Interest } from '../context/AppContext';
import { Camera, Image, QrCode, ArrowLeft, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import jsQR from 'jsqr';

const Connect: React.FC = () => {
  const { addContact, state, isAuthenticated } = useApp();
  const navigate = useNavigate();
  
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  const [scanMode, setScanMode] = useState<'camera' | 'library' | null>(null);
  const [lastScanResult, setLastScanResult] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showOptions, setShowOptions] = useState(true);
  const [scanSuccess, setScanSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanningRef = useRef(true);

  useEffect(() => {
    return () => {
      scanningRef.current = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const openLibrary = () => {
    setScanMode('library');
    setShowOptions(false);
    fileInputRef.current?.click();
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setShowOptions(true);
      setScanMode(null);
      return;
    }

    try {
      // Read the image file
      const imageUrl = URL.createObjectURL(file);
      const img = new window.Image();
      img.src = imageUrl;
      
      img.onload = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);
        
        // Try to decode QR code
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, canvas.width, canvas.height);
        
        if (code && code.data) {
          processQRData(code.data);
        } else {
          setError('No QR code found in this image. Try a clearer photo.');
          setTimeout(() => {
            setShowOptions(true);
            setScanMode(null);
            setError(null);
          }, 3000);
        }
        
        URL.revokeObjectURL(imageUrl);
      };
      
      img.onerror = () => {
        setError('Failed to load image');
        setShowOptions(true);
        setScanMode(null);
      };
    } catch (err) {
      console.error('File scan error:', err);
      setError('Failed to scan QR code from photo');
      setShowOptions(true);
      setScanMode(null);
    }
    
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const processQRData = (data: string) => {
    try {
      const parsed = JSON.parse(data);
      
      // Validate it's a profile
      if (!parsed.name && !parsed.email && !parsed.interests) {
        setError('Invalid QR code format. Expected a RocketMe profile.');
        setTimeout(() => {
          setShowOptions(true);
          setScanMode(null);
          setError(null);
        }, 3000);
        return;
      }
      
      // Add the contact
      const password = prompt('Enter password to encrypt this contact:') || 'default';
      addContact(parsed, password);
      
      setScanSuccess(true);
      setLastScanResult(parsed);
      
      // Stop camera if running
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
      
      setTimeout(() => {
        setScanSuccess(false);
        setShowOptions(true);
        setScanMode(null);
      }, 2000);
      
    } catch (e) {
      console.error('QR parse error:', e);
      setError('Invalid QR code data. Not a valid profile.');
      setTimeout(() => {
        setShowOptions(true);
        setScanMode(null);
        setError(null);
      }, 3000);
    }
  };

  const startCamera = async () => {
    setScanMode('camera');
    setShowOptions(false);
    setError(null);
    setScanSuccess(false);
    scanningRef.current = true;
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        requestAnimationFrame(scanFrame);
      }
    } catch (err) {
      console.error('Camera error:', err);
      setError('Camera access denied. Please grant camera permission in settings.');
      setScanMode(null);
      setShowOptions(true);
    }
  };

  const scanFrame = () => {
    if (!scanningRef.current) return;
    if (!videoRef.current || !canvasRef.current || scanMode !== 'camera') return;
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    
    if (video.readyState === video.HAVE_ENOUGH_DATA && ctx) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, canvas.width, canvas.height);
      
      if (code && code.data) {
        // Found a QR code!
        processQRData(code.data);
        return;
      }
    }
    
    requestAnimationFrame(scanFrame);
  };

  const stopScanning = () => {
    scanningRef.current = false;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setScanMode(null);
    setShowOptions(true);
    setError(null);
  };

  const handleManualEntry = () => {
    const data = prompt('Enter QR data (JSON format):');
    if (data) {
      try {
        const parsed = JSON.parse(data);
        const password = prompt('Enter password to encrypt:') || 'default';
        addContact(parsed, password);
        setLastScanResult(parsed);
      } catch (e) {
        setError('Invalid QR data format');
        setTimeout(() => setError(null), 3000);
      }
    }
  };

  const getCommonInterests = (contactInterests: Interest[] = []) => {
    if (!state?.profile?.interests) return [];
    return state.profile.interests.filter(i => contactInterests.some(ci => ci.name === i.name));
  };

  // Show success animation
  if (scanSuccess) {
    return (
      <div className="page scanner-page">
        <div className="scan-success">
          <div className="success-icon">
            <Check size={64} />
          </div>
          <h2>Contact Added!</h2>
          <p>Redirecting...</p>
        </div>
      </div>
    );
  }

  // Show scan options
  if (showOptions) {
    return (
      <div className="page">
        <div className="connect-header">
          <h2>Connect with Others</h2>
          <p>Scan someone's QR code to find common interests</p>
        </div>

        <div className="scan-options">
          <button className="scan-option-btn" onClick={startCamera}>
            <div className="scan-option-icon">
              <Camera size={32} />
            </div>
            <span className="scan-option-title">Scan with Camera</span>
            <span className="scan-option-desc">Point camera at QR code</span>
          </button>

          <button className="scan-option-btn" onClick={openLibrary}>
            <div className="scan-option-icon">
              <Image size={32} />
            </div>
            <span className="scan-option-title">Scan from Photo</span>
            <span className="scan-option-desc">Select QR code from library</span>
          </button>

          <button className="scan-option-btn secondary" onClick={handleManualEntry}>
            <div className="scan-option-icon">
              <QrCode size={32} />
            </div>
            <span className="scan-option-title">Enter Manually</span>
            <span className="scan-option-desc">Type or paste QR data</span>
          </button>
        </div>

        {lastScanResult && (
          <div className="card">
            <h3>Last Connected</h3>
            <div className="contact-preview">
              <div className="contact-avatar">
                {lastScanResult.name?.charAt(0) || '?'}
              </div>
              <div>
                <strong>{lastScanResult.name || 'Anonymous'}</strong>
                <p>{lastScanResult.email}</p>
              </div>
            </div>
            <div className="common-interests">
              <span className="common-label">Common interests:</span>
              <div className="interest-tags">
                {getCommonInterests(lastScanResult.interests || []).slice(0, 5).map(i => (
                  <span key={i.name} className="interest-tag selected">{i.name}</span>
                ))}
              </div>
            </div>
            <button className="btn btn-secondary" onClick={() => setLastScanResult(null)}>
              Scan Another
            </button>
          </div>
        )}

        {error && (
          <div className="error-message" style={{ marginTop: '1rem' }}>
            {error}
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          style={{ display: 'none' }}
        />
        <canvas ref={canvasRef} style={{ display: 'none' }} />
      </div>
    );
  }

  // Camera scanning mode
  if (scanMode === 'camera') {
    return (
      <div className="page scanner-page">
        <div className="scanner-header">
          <button className="back-btn" onClick={stopScanning}>
            <ArrowLeft size={24} />
          </button>
          <span>Scan QR Code</span>
        </div>

        <div className="scanner-container">
          <video ref={videoRef} className="scanner-video" playsInline />
          <canvas ref={canvasRef} style={{ display: 'none' }} />
          <div className="scanner-overlay">
            <div className="scanner-frame"></div>
          </div>
        </div>

        <p className="scanner-hint">Position the QR code within the frame</p>

        {error && (
          <div className="error-message">
            {error}
            <button onClick={startCamera}>Try Again</button>
          </div>
        )}
      </div>
    );
  }

  return null;
};

export default Connect;
