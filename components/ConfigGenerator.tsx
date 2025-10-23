import React, { useState, useEffect, useRef, useCallback } from 'react';
import { generateConfig, ConfigOptions, analyzeErrorAndSuggestSolution } from '../services/geminiService';
import { Button } from './common/Button';
import { DeviceType, EmulatorTweaks, ErrorAnalysis, HistoryType } from '../types';
import { ErrorDisplay } from './common/ErrorDisplay';
import { ConfirmationDialog } from './common/ConfirmationDialog';
import { getDeviceProfile, addHistoryItem } from '../utils/storage';
import { CopyToClipboardButton } from './common/CopyToClipboardButton';
import { LoadingOverlay } from './common/LoadingOverlay';
import { AdBanner } from './common/AdBanner';
import { useFeedback } from '../contexts/FeedbackContext';

const PC_LOADING_MESSAGES = [
    "Connecting to AI mainframe...",
    "Analyzing emulator & DPI matrix...",
    "Assessing hardware configuration...",
    "Calibrating system-level sensitivity...",
    "Tuning X/Y axis for headshot vectors...",
    "Generating final .reg file...",
];

const ANDROID_LOADING_MESSAGES = [
    "Accessing mobile configuration database...",
    "Analyzing device model and OS version...",
    "Calculating optimal touch sensitivity...",
    "Adjusting for screen refresh rate...",
    "Generating personalized sensi...",
];


export const ConfigGenerator: React.FC = () => {
    // Common State
    const [device, setDevice] = useState<DeviceType>(DeviceType.ANDROID);
    const [playingStyle, setPlayingStyle] = useState('Balanced');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<ErrorAnalysis | null>(null);
    const [loadingMessage, setLoadingMessage] = useState('Initializing...');
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [downloadDetails, setDownloadDetails] = useState<{content: string, fileName: string} | null>(null);
    const [validationErrors, setValidationErrors] = useState<Record<string, string | null>>({});
    const { showFeedback } = useFeedback();


    // Result State
    const [regeditContent, setRegeditContent] = useState<string>('');
    const [emulatorTweaks, setEmulatorTweaks] = useState<EmulatorTweaks | null>(null);
    const [androidConfig, setAndroidConfig] = useState<string>('');
    const [detectionStatus, setDetectionStatus] = useState<string>('Analyzing system signature...');

    // Mobile State
    const [modelName, setModelName] = useState('');
    const [androidVersion, setAndroidVersion] = useState('');
    const [iosVersion, setIosVersion] = useState('');
    const [useHeadshotConfig, setUseHeadshotConfig] = useState(false);

    // PC State
    const [dpi, setDpi] = useState('800');
    const [emulator, setEmulator] = useState('BlueStacks');
    const [inGameGeneralSensi, setInGameGeneralSensi] = useState('50');
    const [inGameRedDotSensi, setInGameRedDotSensi] = useState('60');
    const [cpu, setCpu] = useState('');
    const [gpu, setGpu] = useState('');
    const [ram, setRam] = useState('');
    
    // --- Validation ---
    const validate = useCallback((name: string, value: string): string | null => {
        const numValue = Number(value);
        switch (name) {
            case 'dpi':
                if (!value) return "DPI is required.";
                if (isNaN(numValue)) return "DPI must be a number.";
                if (numValue < 400 || numValue > 3600) return "DPI must be between 400 and 3600.";
                return null;
            case 'inGameGeneralSensi':
            case 'inGameRedDotSensi':
                if (!value) return "Sensitivity is required.";
                if (isNaN(numValue)) return "Must be a number.";
                if (numValue < 0 || numValue > 100) return "Must be between 0 and 100.";
                return null;
            case 'ram':
                 if (value && (isNaN(numValue) || numValue < 1 || numValue > 128)) {
                    return "RAM must be a number between 1 and 128.";
                 }
                return null;
            case 'modelName':
            case 'cpu':
            case 'gpu':
            case 'androidVersion':
            case 'iosVersion':
                if (value.length > 50) return "Input is too long (max 50 chars)."
                return null;
            default:
                return null;
        }
    }, []);

    // --- Effects ---

    // Effect for Auto Device Detection & Profile Loading
    useEffect(() => {
        const profile = getDeviceProfile();
        if (profile) {
            setModelName(profile.modelName || '');
            setAndroidVersion(profile.androidVersion || '');
            setIosVersion(profile.iosVersion || '');
            setDpi(profile.dpi || '800');
            setEmulator(profile.emulator || 'BlueStacks');
            setInGameGeneralSensi(profile.inGameGeneralSensi || '50');
            setInGameRedDotSensi(profile.inGameRedDotSensi || '60');
            setCpu(profile.cpu || '');
            setGpu(profile.gpu || '');
            setRam(profile.ram || '');
            setDetectionStatus('Loaded saved device profile. You can make adjustments below.');
            return;
        }

        const detectDevice = () => {
            const ua = navigator.userAgent;

            if ((navigator as any).userAgentData) {
                const uaData = (navigator as any).userAgentData;
                const platform = uaData.platform.toLowerCase();

                if (uaData.mobile) {
                    if (platform.includes("android")) {
                        setDevice(DeviceType.ANDROID);
                        const brand = uaData.brands?.find((b: any) => 
                            !['Chromium', 'Google Chrome', 'Not;A=Brand'].includes(b.brand)
                        );
                        const model = uaData.model || '';
                        const detectedModel = brand ? `${brand.brand} ${model}`.trim() : model;
                        setModelName(detectedModel);
                        setDetectionStatus(`Auto-detected: Android (${detectedModel || 'Unknown Model'}). You can change this if incorrect.`);
                        return;
                    }
                    if (platform.includes("iphone") || platform.includes("ipad") || platform.includes("ipod")) {
                        const deviceName = platform.includes("ipad") ? "iPad" : "iPhone";
                        setDevice(DeviceType.IPHONE);
                        setModelName(deviceName);
                        setDetectionStatus(`Auto-detected: ${deviceName}. Specific model detection is limited on iOS.`);
                        return;
                    }
                }
            }

            if (/android/i.test(ua)) {
                setDevice(DeviceType.ANDROID);
                const match = ua.match(/\(Linux; Android ([\d\.]+); ([\w\s-]+)(?:\)| Build\/)/i);
                if (match && match[1] && match[2]) {
                    const version = match[1];
                    const model = match[2].trim();
                    setAndroidVersion(version);
                    setModelName(model);
                    setDetectionStatus(`Auto-detected: Android (${model}, OS: ${version}). You can change this if incorrect.`);
                } else {
                   setDetectionStatus('Auto-detected: Android. Please provide details for a better config.');
                }
                return;
            } 
            
            if (/iphone|ipad|ipod/i.test(ua)) {
                setDevice(DeviceType.IPHONE);
                const deviceName = /ipad/i.test(ua) ? 'iPad' : 'iPhone';
                setModelName(deviceName);
                const match = ua.match(/OS ([\d_]+) like Mac OS X/);
                if (match && match[1]) {
                    const version = match[1].replace(/_/g, '.');
                    setIosVersion(version);
                    setDetectionStatus(`Auto-detected: ${deviceName} (iOS ${version}). Specific model detection is limited.`);
                } else {
                    setDetectionStatus(`Auto-detected: ${deviceName}. Please specify iOS version.`);
                }
                return;
            }
            
            setDevice(DeviceType.PC_EMULATOR);
            setDetectionStatus('System signature suggests a PC. PC Emulator selected by default.');
        };
        detectDevice();
    }, []);

    // Effect to clear validation errors on device change
    useEffect(() => {
        setValidationErrors({});
    }, [device]);


    // --- Handlers ---
    const resetResults = () => {
        setError(null);
        setRegeditContent('');
        setEmulatorTweaks(null);
        setAndroidConfig('');
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        
        const stateSetters: { [key: string]: React.Dispatch<React.SetStateAction<string>> } = {
            dpi: setDpi,
            inGameGeneralSensi: setInGameGeneralSensi,
            inGameRedDotSensi: setInGameRedDotSensi,
            cpu: setCpu,
            gpu: setGpu,
            ram: setRam,
            modelName: setModelName,
            androidVersion: setAndroidVersion,
            iosVersion: setIosVersion
        };

        if (stateSetters[name]) {
            stateSetters[name](value);
        }

        const errorMessage = validate(name, value);
        setValidationErrors(prev => ({ ...prev, [name]: errorMessage }));
    };

    const handleGenerateConfig = async () => {
        setIsLoading(true);
        resetResults();

        const messages = device === DeviceType.PC_EMULATOR ? PC_LOADING_MESSAGES : ANDROID_LOADING_MESSAGES;
        let index = 0;
        setLoadingMessage(messages[index]);
        const intervalId = window.setInterval(() => {
            index = (index + 1) % messages.length;
            setLoadingMessage(messages[index]);
        }, 1500);

        try {
            const options: ConfigOptions = {
                device,
                playingStyle,
                modelName,
                androidVersion,
                iosVersion,
                useHeadshotConfig,
                dpi,
                emulator,
                inGameGeneralSensi,
                inGameRedDotSensi,
                cpu,
                gpu,
                ram
            };

            const result = await generateConfig(options);

            if (device === DeviceType.PC_EMULATOR) {
                const parts = result.split("---EMULATOR_TWEAKS---");
                const regContent = parts[0].trim();
                let tweaks = null;
                if (parts[1]) {
                    try {
                        tweaks = JSON.parse(parts[1].trim());
                    } catch (e) {
                         throw new Error("Failed to parse emulator tweaks from AI. The data was malformed.");
                    }
                }
                setRegeditContent(regContent);
                setEmulatorTweaks(tweaks);
                addHistoryItem({
                    type: HistoryType.PC_CONFIG,
                    data: { regeditContent: regContent, emulatorTweaks: tweaks },
                    timestamp: Date.now(),
                    context: `${emulator} @ ${dpi} DPI`
                });
            } else {
                setAndroidConfig(result);
                addHistoryItem({
                    type: HistoryType.MOBILE_CONFIG,
                    data: result,
                    timestamp: Date.now(),
                    context: modelName || device
                });
            }
            showFeedback('Configuration Generated Successfully!');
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

    const setupDownload = (content: string, fileName: string) => {
        if (!content.trim()) return;
        setDownloadDetails({ content, fileName });
        setIsConfirmOpen(true);
    };

    const executeDownload = () => {
        if (!downloadDetails) return;
        const { content, fileName } = downloadDetails;
        const element = document.createElement("a");
        const file = new Blob([content], {type: 'text/plain;charset=utf-8'});
        element.href = URL.createObjectURL(file);
        element.download = fileName;
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
        setDownloadDetails(null);
    };

    const handleDownloadConfigFile = () => {
        if (!androidConfig) return;
        try {
            // Attempt to parse to see if it's a valid JSON config
            const fullConfig = JSON.parse(androidConfig);
            const settingsToDownload = fullConfig.inGameSettings ? 
                JSON.stringify(fullConfig.inGameSettings, null, 2) :
                androidConfig; // Fallback to full string if structure is odd
            setupDownload(settingsToDownload, 'headshot_config.json');
        } catch (e) {
            // If it's not valid JSON, it must be a text-based guide
            setupDownload(androidConfig, 'sensitivity_guide.txt');
        }
    };


    // --- Render Helpers ---

    const renderPCInputs = () => (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
             <div>
                <label className="block text-lg">Emulator:</label>
                <select value={emulator} onChange={e => setEmulator(e.target.value)} className="custom-input custom-select">
                    <option>BlueStacks</option>
                    <option>MSI App Player</option>
                    <option>NoxPlayer</option>
                    <option>Other</option>
                </select>
                <div className="h-5"></div>
            </div>
             <div>
                <label className="block text-lg">Mouse DPI:</label>
                <input type="text" name="dpi" value={dpi} onChange={handleInputChange} className={`custom-input ${validationErrors.dpi ? 'border-red-500 focus:border-red-500 focus:shadow-[0_0_10px_rgba(255,50,50,0.5)]' : ''}`} placeholder="e.g., 800" />
                <p className="text-red-400 text-sm h-5">{validationErrors.dpi || ''}</p>
            </div>
          </div>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
               <div>
                   <label className="block text-lg">In-Game General Sensi:</label>
                   <input type="text" name="inGameGeneralSensi" value={inGameGeneralSensi} onChange={handleInputChange} className={`custom-input ${validationErrors.inGameGeneralSensi ? 'border-red-500 focus:border-red-500 focus:shadow-[0_0_10px_rgba(255,50,50,0.5)]' : ''}`} placeholder="e.g., 50"/>
                   <p className="text-red-400 text-sm h-5">{validationErrors.inGameGeneralSensi || ''}</p>
               </div>
               <div>
                   <label className="block text-lg">In-Game Red Dot Sensi:</label>
                   <input type="text" name="inGameRedDotSensi" value={inGameRedDotSensi} onChange={handleInputChange} className={`custom-input ${validationErrors.inGameRedDotSensi ? 'border-red-500 focus:border-red-500 focus:shadow-[0_0_10px_rgba(255,50,50,0.5)]' : ''}`} placeholder="e.g., 60"/>
                   <p className="text-red-400 text-sm h-5">{validationErrors.inGameRedDotSensi || ''}</p>
               </div>
           </div>
           <fieldset className="border border-[#00ff41]/30 p-4 space-y-4">
             <legend className="px-2 text-lg">PC Hardware (Optional)</legend>
             <div className="grid grid-cols-1 md:grid-cols-3 gap-x-4">
                 <div>
                    <label className="block text-lg">CPU:</label>
                    <input type="text" name="cpu" value={cpu} onChange={handleInputChange} className={`custom-input ${validationErrors.cpu ? 'border-red-500 focus:border-red-500 focus:shadow-[0_0_10px_rgba(255,50,50,0.5)]' : ''}`} placeholder="e.g., Ryzen 5 5600X"/>
                    <p className="text-red-400 text-sm h-5">{validationErrors.cpu || ''}</p>
                </div>
                <div>
                    <label className="block text-lg">GPU:</label>
                    <input type="text" name="gpu" value={gpu} onChange={handleInputChange} className={`custom-input ${validationErrors.gpu ? 'border-red-500 focus:border-red-500 focus:shadow-[0_0_10px_rgba(255,50,50,0.5)]' : ''}`} placeholder="e.g., RTX 3060"/>
                    <p className="text-red-400 text-sm h-5">{validationErrors.gpu || ''}</p>
                </div>
                <div>
                    <label className="block text-lg">RAM (GB):</label>
                    <input type="text" name="ram" value={ram} onChange={handleInputChange} className={`custom-input ${validationErrors.ram ? 'border-red-500 focus:border-red-500 focus:shadow-[0_0_10px_rgba(255,50,50,0.5)]' : ''}`} placeholder="e.g., 16"/>
                    <p className="text-red-400 text-sm h-5">{validationErrors.ram || ''}</p>
                </div>
             </div>
           </fieldset>
        </>
    );

    const renderMobileInputs = () => {
        const isAndroid = device === DeviceType.ANDROID;
        const isIos = device === DeviceType.IPHONE;
        const modelPlaceholder = isAndroid ? "e.g., Samsung Galaxy S23 Ultra" : "e.g., iPhone 14 Pro Max";

        return (
            <div className="space-y-4">
                <div>
                    <label className="block text-lg">Device Model:</label>
                    <input type="text" name="modelName" value={modelName} onChange={handleInputChange} className={`custom-input ${validationErrors.modelName ? 'border-red-500 focus:border-red-500 focus:shadow-[0_0_10px_rgba(255,50,50,0.5)]' : ''}`} placeholder={modelPlaceholder} />
                    <p className="text-red-400 text-sm h-5">{validationErrors.modelName || ''}</p>
                </div>
                {isAndroid && (
                    <div>
                        <label className="block text-lg">Android Version:</label>
                        <input type="text" name="androidVersion" value={androidVersion} onChange={handleInputChange} className={`custom-input ${validationErrors.androidVersion ? 'border-red-500 focus:border-red-500 focus:shadow-[0_0_10px_rgba(255,50,50,0.5)]' : ''}`} placeholder="e.g., 13" />
                        <p className="text-red-400 text-sm h-5">{validationErrors.androidVersion || ''}</p>
                    </div>
                )}
                {isIos && (
                     <div>
                        <label className="block text-lg">iOS Version:</label>
                        <input type="text" name="iosVersion" value={iosVersion} onChange={handleInputChange} className={`custom-input ${validationErrors.iosVersion ? 'border-red-500 focus:border-red-500 focus:shadow-[0_0_10px_rgba(255,50,50,0.5)]' : ''}`} placeholder="e.g., 16.5" />
                        <p className="text-red-400 text-sm h-5">{validationErrors.iosVersion || ''}</p>
                    </div>
                )}
                {isAndroid && (
                    <div className="flex items-center gap-3 bg-black/30 p-3 border border-[#00ff41]/20">
                        <input
                            type="checkbox"
                            id="headshotConfig"
                            checked={useHeadshotConfig}
                            onChange={(e) => setUseHeadshotConfig(e.target.checked)}
                            className="h-5 w-5 bg-black/50 border-[#00ff41] text-[#00ff41] focus:ring-[#00ff41]"
                        />
                        <label htmlFor="headshotConfig" className="text-lg">Generate Headshot Config File</label>
                    </div>
                )}
            </div>
        );
    };

    const getButtonText = () => {
        if (device === DeviceType.PC_EMULATOR) return 'Generate Regedit';
        if (device === DeviceType.IPHONE) return 'Generate Sensi';
        if (device === DeviceType.ANDROID) {
            return useHeadshotConfig ? 'Generate Config File' : 'Generate Sensi';
        }
        return 'Generate';
    };

    const isFormInvalid = () => {
        const visibleFields = device === DeviceType.PC_EMULATOR
            ? ['dpi', 'inGameGeneralSensi', 'inGameRedDotSensi', 'cpu', 'gpu', 'ram']
            : ['modelName', 'androidVersion', 'iosVersion'];
        
        return visibleFields.some(field => validationErrors[field] != null);
    };


    return (
        <section className="panel-glass p-6 space-y-6 max-w-4xl mx-auto">
             <LoadingOverlay isLoading={isLoading} message={loadingMessage}>
                <AdBanner key="config-loading-ad" />
            </LoadingOverlay>
            
            <h2 className="text-3xl uppercase tracking-wider">Configuration Generator</h2>
            <p className="text-sm text-[#00ff41]/70 bg-black/20 p-2 border border-[#00ff41]/20">
                &gt; {detectionStatus}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-lg">Device Type:</label>
                    <select value={device} onChange={e => setDevice(e.target.value as DeviceType)} className="custom-input custom-select">
                        <option value={DeviceType.ANDROID}>Android</option>
                        <option value={DeviceType.IPHONE}>iPhone</option>
                        <option value={DeviceType.PC_EMULATOR}>PC Emulator</option>
                    </select>
                </div>
                <div>
                    <label className="block text-lg">Playing Style:</label>
                    <select value={playingStyle} onChange={e => setPlayingStyle(e.target.value)} className="custom-input custom-select">
                        <option>Balanced</option>
                        <option>Rusher</option>
                        <option>Sniper</option>
                        <option>Supporter</option>
                    </select>
                </div>
            </div>

            {device === DeviceType.PC_EMULATOR ? renderPCInputs() : renderMobileInputs()}

            <Button onClick={handleGenerateConfig} isLoading={isLoading} disabled={isFormInvalid()}>
                {getButtonText()}
            </Button>

            {error && <ErrorDisplay error={error} />}

            {/* --- Results Section --- */}
            <div aria-live="polite">
                {!isLoading && regeditContent && (
                    <div className="space-y-4">
                        <h3 className="text-2xl">Generated Regedit File:</h3>
                        <div className="relative">
                            <pre className="bg-black/50 border border-[#00ff41]/30 p-4 h-64 overflow-y-auto scrollbar-thin whitespace-pre-wrap break-words">
                               {regeditContent}
                           </pre>
                           <CopyToClipboardButton textToCopy={regeditContent} />
                        </div>
                        <Button onClick={() => setupDownload(regeditContent, 'headshot_settings.reg')}>Download Regedit</Button>
                        <div className="p-4 bg-black/20 border border-[#00ff41]/20 space-y-2">
                            <h4 className="text-xl font-bold">How to use the .reg file:</h4>
                            <ol className="list-decimal list-inside space-y-1">
                                <li>Click the "Download Regedit" button to save the file.</li>
                                <li>Find the downloaded `headshot_settings.reg` file on your PC.</li>
                                <li>Double-click the file. You will see a security warning.</li>
                                <li>Click "Yes" to allow the changes to be made to your Windows Registry.</li>
                                <li>Restart your PC or emulator for the changes to take full effect.</li>
                            </ol>
                        </div>
                    </div>
                )}
                 {!isLoading && emulatorTweaks && (
                    <div className="space-y-4">
                         <h3 className="text-2xl">Emulator Optimization Matrix:</h3>
                         <div className="p-4 bg-black/20 border border-[#00ff41]/20 space-y-4">
                            <div>
                                <h4 className="font-bold text-xl">Performance:</h4>
                                <p>CPU Cores: {emulatorTweaks.performance.cpuCores}</p>
                                <p>RAM Allocation: {emulatorTweaks.performance.ramAllocation}</p>
                            </div>
                             <div>
                                <h4 className="font-bold text-xl">Display:</h4>
                                <p>Resolution: {emulatorTweaks.display.resolution}</p>
                                <p>Engine Settings: {emulatorTweaks.display.engineSettings}</p>
                            </div>
                            <div>
                                <h4 className="font-bold text-xl">In-Emulator Sensitivity:</h4>
                                <p>Sensitivity X: {emulatorTweaks.sensitivity.emulatorX}</p>
                                <p>Sensitivity Y: {emulatorTweaks.sensitivity.emulatorY}</p>
                            </div>
                            {emulatorTweaks.specialTweak && (
                                 <div>
                                    <h4 className="font-bold text-xl">Special Tweak ({emulator}):</h4>
                                    <p>Value: <span className="text-2xl">{emulatorTweaks.specialTweak.value}</span></p>
                                    <p>Description: {emulatorTweaks.specialTweak.description}</p>
                                </div>
                            )}
                         </div>
                    </div>
                )}
                {!isLoading && androidConfig && (
                     <div className="space-y-4">
                         <h3 className="text-2xl">{useHeadshotConfig ? 'Generated Headshot Config' : 'Generated Sensitivity'}</h3>
                         <div className="relative">
                            <pre className="bg-black/50 border border-[#00ff41]/30 p-4 h-96 overflow-y-auto scrollbar-thin whitespace-pre-wrap break-words">
                               {androidConfig}
                           </pre>
                           <CopyToClipboardButton textToCopy={androidConfig} />
                        </div>
                         <Button onClick={useHeadshotConfig ? handleDownloadConfigFile : () => setupDownload(androidConfig, 'sensitivity.txt')}>
                            {useHeadshotConfig ? 'Download Config File' : 'Download Sensi'}
                        </Button>
                        {useHeadshotConfig && (
                            <div className="p-4 bg-black/20 border border-[#00ff41]/20 space-y-2">
                                <h4 className="text-xl font-bold">How to Apply Headshot Config:</h4>
                                <p className="text-red-400">WARNING: This is a settings guide. Apply these values MANUALLY. Do NOT place this file in any game folders.</p>
                                <ol className="list-decimal list-inside space-y-1">
                                    <li>Open the downloaded .json file to view the settings.</li>
                                    <li>Launch Free Fire and go to the in-game settings menu.</li>
                                    <li>Manually enter the values from `inGameSettings` into your game's sensitivity sliders.</li>
                                    <li>Go to your phone's Developer Options and set the DPI (Smallest Width) to the recommended value.</li>
                                    <li>Adjust your phone's pointer speed if recommended.</li>
                                </ol>
                            </div>
                        )}
                     </div>
                )}
            </div>

            <ConfirmationDialog
                isOpen={isConfirmOpen}
                onClose={() => setIsConfirmOpen(false)}
                onConfirm={executeDownload}
                title="Confirm File Download"
            >
                {downloadDetails && (
                    <div className="space-y-2">
                        <p>You are about to download the following file:</p>
                        <p className="font-bold text-2xl text-white bg-black/30 p-2 border border-[#00ff41]/30">{downloadDetails.fileName}</p>
                        <p>Are you sure you want to proceed?</p>
                    </div>
                )}
            </ConfirmationDialog>

        </section>
    );
};
