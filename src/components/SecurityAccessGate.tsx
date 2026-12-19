import { useState } from 'react';
import { Cpu, Fingerprint } from 'lucide-react';

interface SecurityAccessGateProps {
  onUnlock: () => void;
}

export function SecurityAccessGate({ onUnlock }: SecurityAccessGateProps) {
  const [scanning, setScanning] = useState(false);

  const handleAuthenticate = () => {
    if (scanning) return;
    setScanning(true);
    window.setTimeout(() => {
      onUnlock();
    }, 520);
  };

  return (
    <div className="access-gate">
      <div className="access-chip" aria-hidden="true">
        <Cpu size={30} strokeWidth={1.7} />
      </div>
      <div className="access-brand">A.R.C. // HOME LAB SYSTEMS</div>
      <h1 className="access-title">HUD STANDBY</h1>
      <p className="access-sub">
        HOME SERVER MISSION CONTROL // VISUAL LOCK SCREEN //
        <br />
        {scanning ? 'INITIALIZING TELEMETRY HUD...' : 'CLICK TO RESUME MISSION CONTROL DISPLAY'}
      </p>

      <button
        type="button"
        className={`access-ring-btn ${scanning ? 'access-ring-btn--scanning' : ''}`}
        onClick={handleAuthenticate}
        aria-label="Initialize Mission Control HUD"
      >
        <span className="access-ring-outer" aria-hidden="true" />
        <span className="access-ring-inner">
          <Fingerprint size={38} strokeWidth={1.6} />
        </span>
      </button>

      <button type="button" className="access-action-btn" onClick={handleAuthenticate}>
        {scanning ? 'VERIFYING UPLINK...' : 'INITIALIZE HUD / ACCESS'}
      </button>

      <div className="access-footer">ARC OS 2.4.0 &nbsp;•&nbsp; HOMELAB NODE-01 &nbsp;•&nbsp; SECURE</div>
    </div>
  );
}
