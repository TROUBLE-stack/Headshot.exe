import React, { useEffect, useRef } from 'react';

export const AdBanner: React.FC = () => {
    const adRef = useRef<HTMLDivElement>(null);
    const observerRef = useRef<IntersectionObserver | null>(null);

    useEffect(() => {
        // Disconnect the old observer if the component re-renders (e.g., due to key change).
        if (observerRef.current) {
            observerRef.current.disconnect();
        }

        // Create a new IntersectionObserver.
        observerRef.current = new IntersectionObserver(
            ([entry]) => {
                // When the ad container is visible in the viewport and has a size...
                if (entry.isIntersecting) {
                    try {
                        // Push the ad request to Google.
                        ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({});
                    } catch (e) {
                        console.error("AdSense push error:", e);
                    }
                    // The ad is pushed, so we don't need to observe anymore for this instance.
                    if (adRef.current && observerRef.current) {
                        observerRef.current.unobserve(adRef.current);
                    }
                }
            },
            {
                // Trigger when at least a small part of the ad container is visible.
                threshold: 0.01,
            }
        );

        // Start observing the ad container element.
        if (adRef.current) {
            observerRef.current.observe(adRef.current);
        }

        // Cleanup function to disconnect the observer when the component unmounts.
        return () => {
            if (observerRef.current) {
                observerRef.current.disconnect();
            }
        };
    }, []); // Empty dependency array is correct; the `key` prop in App.tsx handles remounting.

    return (
        <section ref={adRef} className="panel-glass p-6 space-y-4 max-w-4xl mx-auto" aria-label="Advertisement">
            <h2 className="text-sm uppercase tracking-widest text-[#00ff41]/60">// Advertisement //</h2>
            <div className="bg-black/50 border border-[#00ff41]/30 p-4 flex justify-center items-center min-h-[100px]">
                <ins className="adsbygoogle"
                     style={{ display: 'block', width: '100%' }}
                     data-ad-client="ca-pub-4244963244799087"
                     data-ad-slot="1486835503"
                     data-ad-format="auto"
                     data-full-width-responsive="true"></ins>
            </div>
        </section>
    );
};
