
import React, { useRef, useEffect } from 'react';

interface MatrixBackgroundProps {
    isEnabled: boolean;
}

export const MatrixBackground: React.FC<MatrixBackgroundProps> = ({ isEnabled }) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const animationFrameId = useRef<number>(0);
    const lastFrameTime = useRef<number>(0);
    const frameInterval = 50; // approx 20fps

    useEffect(() => {
        const canvas = document.getElementById('matrix-canvas') as HTMLCanvasElement;
        if (!canvas) return;

        canvasRef.current = canvas;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        
        let w = canvas.width = window.innerWidth;
        let h = canvas.height = window.innerHeight;
        let cols = Math.floor(w / 20) + 1;
        let ypos = Array(cols).fill(0);

        const resizeHandler = () => {
            w = canvas.width = window.innerWidth;
            h = canvas.height = window.innerHeight;
            cols = Math.floor(w / 20) + 1;
            ypos = Array(cols).fill(0);
            if (isEnabled) {
                 ctx.fillStyle = '#0d0d0d';
                 ctx.fillRect(0, 0, w, h);
            }
        };

        window.addEventListener('resize', resizeHandler);

        const matrix = (timestamp: number) => {
            if (!isEnabled) {
                 if (animationFrameId.current) {
                    cancelAnimationFrame(animationFrameId.current);
                 }
                 return;
            }

            if (timestamp - lastFrameTime.current > frameInterval) {
                 lastFrameTime.current = timestamp;
                ctx.fillStyle = 'rgba(13, 13, 13, 0.05)';
                ctx.fillRect(0, 0, w, h);

                ctx.fillStyle = '#00ff41';
                ctx.font = '15pt VT323';

                ypos.forEach((y, ind) => {
                    const text = String.fromCharCode(Math.random() * 128);
                    const x = ind * 20;
                    ctx.fillText(text, x, y);

                    if (y > 100 + Math.random() * 10000) {
                        ypos[ind] = 0;
                    } else {
                        ypos[ind] = y + 20;
                    }
                });
            }
            animationFrameId.current = requestAnimationFrame(matrix);
        };
        
        if (isEnabled) {
             lastFrameTime.current = performance.now();
             animationFrameId.current = requestAnimationFrame(matrix);
        } else {
            if (animationFrameId.current) {
                cancelAnimationFrame(animationFrameId.current);
            }
            // Clear the canvas when disabled
            ctx.clearRect(0, 0, w, h);
        }

        return () => {
            window.removeEventListener('resize', resizeHandler);
            if (animationFrameId.current) {
                cancelAnimationFrame(animationFrameId.current);
            }
        };
    }, [isEnabled]);

    return null; // This component does not render anything itself
};
