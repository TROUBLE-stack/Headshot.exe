import React, { useState } from 'react';
import { generateGfxConfig, GfxConfigOptions, analyzeErrorAndSuggestSolution } from '../services/geminiService';
import { Button } from './common/Button';
import { ErrorDisplay } from './common/ErrorDisplay';
import { ConfirmationDialog } from './common/ConfirmationDialog';
import { ErrorAnalysis, HistoryType } from '../types';
import { addHistoryItem } from '../utils/storage';
import { CopyToClipboardButton } from './common/CopyToClipboardButton';
import { LoadingOverlay } from './common/LoadingOverlay';
import { AdBanner } from './common/AdBanner';
import { useFeedback } from '../contexts/FeedbackContext';

const GFX_LOADING_MESSAGES = [
    "Compiling shader performance data...",
    "Analyzing device-specific rendering capabilities...",
    "Bypassing engine's default graphical locks...",
    "Calibrating resolution and texture parameters...",
    "Generating custom GFX override file...",
];

export const GfxTool: React.FC = () => {
    const [options, setOptions] = useState<GfxConfigOptions>({
        resolution: '1280x720 (720p)',
        graphicsApi: 'Vulkan (Recommended)',
        fps: '90',
        antiAliasing: 'Disabled',
        shadows: 'Disabled',
        textureQuality: 'Low',
        deviceProfile: 'Mid-Range Device',
    });
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<ErrorAnalysis | null>(null);
    const [gfxConfig, setGfxConfig] = useState<string>('');
    const [loadingMessage, setLoadingMessage] = useState('Initializing...');
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const { showFeedback } = useFeedback();

    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const { name, value } = e.target;
        setOptions(prev => ({ ...prev, [name]: value }));
    };

    const handleGenerateConfig = async () => {
        setIsLoading(true);
        setError(null);
        setGfxConfig('');

        let messageIndex = 0;
        setLoadingMessage(GFX_LOADING_MESSAGES[messageIndex]);
        const intervalId = setInterval(() => {
            messageIndex = (messageIndex + 1) % GFX_LOADING_MESSAGES.length;
            setLoadingMessage(GFX_LOADING_MESSAGES[messageIndex]);
        }, 1500);

        try {
            const generatedConfig = await generateGfxConfig(options);
            setGfxConfig(generatedConfig);
            addHistoryItem({
                type: HistoryType.GFX_CONFIG,
                data: generatedConfig,
                timestamp: Date.now(),
                context: options.deviceProfile
            });
            showFeedback('GFX Config Generated Successfully!');
        } catch (e) {
            let errorMessage = "An unknown error occurred.";
            if (e instanceof Error) {
                errorMessage = e.message;
            }
            const analyzedError = await analyzeErrorAndSuggestSolution(errorMessage);
            setError(analyzedError);
        } finally {
            clearInterval(intervalId);
            setIsLoading(false);
        }
    };
    
    const executeDownload = () => {
        if (!gfxConfig) return;
        const element = document.createElement("a");
        const file = new Blob([gfxConfig], { type: 'text/plain;charset=utf-8' });
        element.href = URL.createObjectURL(file);
        element.download = "gamer_config.ini";
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
    };

    return (
        <section className="panel-glass p-6 space-y-6 max-w-4xl mx-auto">
            <LoadingOverlay isLoading={isLoading} message={loadingMessage}>
                <AdBanner key="gfx-loading-ad" />
            </LoadingOverlay>

            <h2 className="text-3xl uppercase tracking-wider text-center">GFX Tool</h2>
            <p className="text-center text-lg">Generate a custom `.ini` file to unlock your device's maximum graphical potential.</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="deviceProfile" className="block text-lg">Device Profile:</label>
                    <select id="deviceProfile" name="deviceProfile" value={options.deviceProfile} onChange={handleChange} className="custom-input custom-select">
                        <option>Low-End Device</option>
                        <option>Mid-Range Device</option>
                        <option>High-End Device</option>
                    </select>
                </div>
                <div>
                    <label htmlFor="resolution" className="block text-lg">Resolution:</label>
                    <select id="resolution" name="resolution" value={options.resolution} onChange={handleChange} className="custom-input custom-select">
                        <option>960x540 (540p)</option>
                        <option>1280x720 (720p)</option>
                        <option>1920x1080 (1080p)</option>
                        <option>2560x1440 (1440p)</option>
                    </select>
                </div>
                <div>
                    <label htmlFor="graphicsApi" className="block text-lg">Graphics API:</label>
                    <select id="graphicsApi" name="graphicsApi" value={options.graphicsApi} onChange={handleChange} className="custom-input custom-select">
                        <option>OpenGL ES 3.1</option>
                        <option>Vulkan (Recommended)</option>
                    </select>
                </div>
                <div>
                    <label htmlFor="fps" className="block text-lg">FPS Limit:</label>
                    <select id="fps" name="fps" value={options.fps} onChange={handleChange} className="custom-input custom-select">
                        <option>30</option>
                        <option>60</option>
                        <option>90</option>
                        <option>120</option>
                    </select>
                </div>
                <div>
                    <label htmlFor="antiAliasing" className="block text-lg">Anti-Aliasing:</label>
                    <select id="antiAliasing" name="antiAliasing" value={options.antiAliasing} onChange={handleChange} className="custom-input custom-select">
                        <option>Disabled</option>
                        <option>2x</option>
                        <option>4x</option>
                    </select>
                </div>
                <div>
                    <label htmlFor="shadows" className="block text-lg">Shadows:</label>
                    <select id="shadows" name="shadows" value={options.shadows} onChange={handleChange} className="custom-input custom-select">
                        <option>Disabled</option>
                        <option>Low</option>
                        <option>Medium</option>
                    </select>
                </div>
                <div className="md:col-span-2">
                    <label htmlFor="textureQuality" className="block text-lg">Texture Quality:</label>
                    <select id="textureQuality" name="textureQuality" value={options.textureQuality} onChange={handleChange} className="custom-input custom-select">
                        <option>Low</option>
                        <option>Medium</option>
                        <option>High</option>
                    </select>
                </div>
            </div>

            <Button onClick={handleGenerateConfig} isLoading={isLoading}>
                Generate GFX Config
            </Button>

            {error && <ErrorDisplay error={error} />}

            <div aria-live="polite">
                {gfxConfig && !isLoading && (
                    <div className="space-y-4">
                        <h3 className="text-2xl">Generated GFX Configuration:</h3>
                        <div className="relative">
                            <pre className="bg-black/50 border border-[#00ff41]/30 p-4 h-96 overflow-y-auto scrollbar-thin whitespace-pre-wrap break-words">
                                {gfxConfig}
                            </pre>
                            <CopyToClipboardButton textToCopy={gfxConfig} />
                        </div>
                        <Button onClick={() => setIsConfirmOpen(true)}>
                            Download gamer_config.ini
                        </Button>
                        <div className="p-4 bg-black/20 border border-[#00ff41]/20 space-y-2">
                            <h4 className="text-xl font-bold">How to use the .ini file:</h4>
                            <p className="text-yellow-300">NOTE: This procedure is for advanced users and may require root access on some devices.</p>
                            <ol className="list-decimal list-inside space-y-1">
                                <li>Download the `gamer_config.ini` file to your device.</li>
                                <li>Using a file manager, navigate to the game's data folder (e.g., `Android/data/com.dts.freefireth/files/`).</li>
                                <li>Locate the existing configuration file (often named similarly to `user_custom.ini` or `graphics.ini`).</li>
                                <li><strong>Backup the original file.</strong> This is crucial.</li>
                                <li>Replace the contents of the original file with the text from the generated file, or replace the file entirely if names match.</li>
                            </ol>
                        </div>
                    </div>
                )}
            </div>
            
            <ConfirmationDialog
                isOpen={isConfirmOpen}
                onClose={() => setIsConfirmOpen(false)}
                onConfirm={executeDownload}
                title="Confirm GFX File Download"
            >
                <div className="space-y-2">
                    <p>You are about to download <span className="font-bold text-white">gamer_config.ini</span>.</p>
                    <p className="text-yellow-400 text-sm">Modifying game files can be risky. Ensure you have backed up your original settings. Proceed at your own risk.</p>
                    <p>Are you sure you want to proceed?</p>
                </div>
            </ConfirmationDialog>
        </section>
    );
};
