'use client';

import { useEffect, useRef, useState } from 'react';
import { Box } from 'lucide-react';

export function PlayerSkinViewer({ username, uuid }: { username: string; uuid?: string | null }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const viewerRef = useRef<{ dispose: () => void } | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    let viewer: any;
    const setup = async () => {
      if (!canvasRef.current) return;
      try {
        const skinview = await import('skinview3d');
        if (!active || !canvasRef.current) return;
        const skinUrl = uuid ? `https://crafatar.com/skins/${encodeURIComponent(uuid)}` : `https://mc-heads.net/skin/${encodeURIComponent(username)}`;
        viewer = new skinview.SkinViewer({ canvas: canvasRef.current, width: 260, height: 320, skin: skinUrl, background: 0x100c1b });
        viewer.autoRotate = true;
        viewer.controls.enableZoom = false;
        viewer.controls.enablePan = false;
        viewer.zoom = 0.82;
        viewer.cameraLight.intensity = 0.8;
        viewer.globalLight.intensity = 1.6;
        viewerRef.current = viewer;
        const canvas = canvasRef.current;
        const resize = () => { if (viewer && canvas.parentElement) { const width = Math.max(180, canvas.parentElement.clientWidth); viewer.width = Math.min(360, width); viewer.height = Math.min(390, Math.round(width * 1.18)); } };
        const observer = new ResizeObserver(resize); observer.observe(canvas.parentElement!); resize();
        viewer.__komaObserver = observer;
      } catch {
        if (active) setFailed(true);
      }
    };
    setup();
    return () => {
      active = false;
      if (viewer?.__komaObserver) viewer.__komaObserver.disconnect();
      viewer?.dispose?.();
      viewerRef.current = null;
    };
  }, [username, uuid]);
  return <div className="skin-viewer-shell">{failed ? <div className="skin-viewer-fallback"><Box size={40}/><span>3D SKIN PREVIEW UNAVAILABLE</span></div> : <canvas ref={canvasRef} aria-label={`${username} rotating Minecraft character`} />}</div>;
}
