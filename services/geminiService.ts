import { GoogleGenAI, Type } from "@google/genai";
import { DeviceType, EmulatorTweaks, SystemOptimizationPlan, ErrorAnalysis } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

// --- AI-Powered Error Analysis Service ---
export const analyzeErrorAndSuggestSolution = async (errorMessage: string): Promise<ErrorAnalysis> => {
    try {
        const model = 'gemini-2.5-flash';
        const errorSchema = {
            type: Type.OBJECT,
            properties: {
                explanation: { type: Type.STRING, description: "A simple, non-technical explanation of the error in Hindi." },
                solutionSteps: { 
                    type: Type.ARRAY, 
                    description: "An array of simple, actionable steps in Hindi for the user to try.",
                    items: { type: Type.STRING }
                },
            },
            required: ['explanation', 'solutionSteps'],
        };

        const prompt = `
        SYSTEM: You are an expert and friendly IT support technician for a web application called "headshot.exe". Your user is likely not technical. An error occurred. Your task is to explain the error in simple Hindi and provide actionable steps to fix it.

        RAW ERROR MESSAGE: "${errorMessage}"

        TASK: Analyze the raw error message and generate a JSON object.
        1.  **explanation**: Write a simple, one-sentence explanation of what went wrong in Hindi. For example, if it's a network error, say something like "ऐसा लगता है कि इंटरनेट कनेक्शन में कोई समस्या है।" If it's a server error, say "AI सर्वर से जवाब नहीं मिल रहा है, कृपया थोड़ी देर बाद प्रयास करें।"
        2.  **solutionSteps**: Provide an array of 2-3 simple, actionable steps in Hindi. For example: ["अपना इंटरनेट कनेक्शन जांचें।", "पेज को रीफ़्रेश करने का प्रयास करें।", "यदि समस्या बनी रहती है तो थोड़ी देर प्रतीक्षा करें।"].

        Your entire output must be a single, valid JSON object conforming to the schema.
        `;

        const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: errorSchema,
            }
        });

        const parsedResponse = JSON.parse(response.text);
        return parsedResponse;

    } catch (error) {
        console.error("Critical Error: AI error analysis failed.", error);
        // Fallback in case the error analysis itself fails
        return {
            explanation: "एक अप्रत्याशित त्रुटि हुई और हमारा AI सहायक भी इसका विश्लेषण करने में विफल रहा।",
            solutionSteps: ["कृपया अपना इंटरनेट कनेक्शन जांचें और पेज को रीफ़्रेश करें।", "यह एक अस्थायी समस्या हो सकती है।"]
        };
    }
};


// --- Core AI Services with Enhanced Prompts ---

const FUTURE_PROOFING_DIRECTIVE = `
CRITICAL DIRECTIVE: Your knowledge must be absolutely current. Base all your recommendations on the latest released version of the Free Fire game client and the latest stable version of the relevant operating system (Android/iOS/Windows). Your advice must be universally applicable across a wide range of devices, from low-end to high-end, unless specified otherwise.
`;

export const generateTips = async (topic: string): Promise<string> => {
    const model = 'gemini-2.5-flash';
    const prompt = `As an elite Free Fire coach, provide a detailed, step-by-step guide on the drag headshot technique for "${topic}".
${FUTURE_PROOFING_DIRECTIVE}
Focus exclusively on headshots, ignoring bodyshots. Break down the technique into these parts:
1.  **Optimal Crosshair Placement**: Where to aim before firing.
2.  **Precise Drag Motion**: Describe the exact speed, direction (e.g., straight pull, J-drag), and distance of the thumb/mouse drag.
3.  **Critical Timing**: When to fire and when to start the drag.
4.  **Recommended Weapons**: Best weapons for this specific technique in the current meta.
5.  **Common Mistakes to Avoid**: What not to do.
Format the output clearly using Markdown.`;

    const response = await ai.models.generateContent({
        model,
        contents: prompt,
    });
    
    return response.text;
};

export interface ConfigOptions {
    device: DeviceType;
    playingStyle?: string;
    // Mobile specific
    modelName?: string;
    // Android specific
    androidVersion?: string;
    useHeadshotConfig?: boolean;
    // iOS specific
    iosVersion?: string;
    // PC specific
    dpi?: string;
    emulator?: string;
    inGameGeneralSensi?: string;
    inGameRedDotSensi?: string;
    cpu?: string;
    gpu?: string;
    ram?: string;
}

export interface GfxConfigOptions {
    resolution: string;
    graphicsApi: string;
    fps: string;
    antiAliasing: string;
    shadows: string;
    textureQuality: string;
    deviceProfile: string;
}

export const generateGfxConfig = async (options: GfxConfigOptions): Promise<string> => {
    const model = 'gemini-2.5-pro';
    const prompt = `
    SYSTEM: You are a master GFX Tool engineer for mobile games, specializing in Free Fire. Your primary directive is to generate a powerful and functional GFX configuration file (in a standard .ini format) that effectively overrides the game's default settings. Your highest priority is ensuring these settings, especially resolution, are applied successfully, even if the game tries to lock them.
    ${FUTURE_PROOFING_DIRECTIVE}

    USER'S DESIRED SETTINGS:
    - Resolution: ${options.resolution}
    - Graphics API: ${options.graphicsApi}
    - FPS Limit: ${options.fps}
    - Anti-Aliasing: ${options.antiAliasing}
    - Shadows: ${options.shadows}
    - Texture Quality: ${options.textureQuality}
    - Device Profile: ${options.deviceProfile}

    TASK:
    Generate the content for a GFX configuration file based on the user's settings.
    - The file should have standard sections like [UserSettings], [Performance], [Graphics], [Developer], etc.
    - Critically, use configuration keys and values that are known to be effective in forcing settings like resolution and FPS, bypassing in-game limitations where possible.
    - Under each section, create key-value pairs that reflect the user's choices. Use standard and advanced config naming conventions.
    - For boolean values like shadows, use 0 for disable/false and 1 for enable/true.
    - Translate the user's text choice (e.g., "Medium") into a numerical value where appropriate (e.g., TextureQuality=1). Low=0, Medium=1, High=2.
    - Add a comment at the top of the file: "; GFX Configuration for Free Fire - Generated by headshot.exe"
    - Do NOT add any other text, explanations, or separators. The output must be ONLY the .ini file content.
    `;

    const response = await ai.models.generateContent({
        model,
        contents: prompt,
    });

    return response.text;
};

export const generateSystemOptimizations = async (profile: string): Promise<string> => {
    const model = 'gemini-2.5-pro';

    const systemOptimizationSchema = {
      type: Type.OBJECT,
      properties: {
        checklist: {
          type: Type.ARRAY,
          description: "An array of optimization steps.",
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "Short title for the step." },
              shortDescription: { type: Type.STRING, description: "One-sentence explanation." },
              detailedSteps: { type: Type.STRING, description: "Markdown-formatted step-by-step guide." },
            },
            required: ['title', 'shortDescription', 'detailedSteps'],
          },
        },
        adbCommands: {
          type: Type.STRING,
          description: "A single string containing a block of ADB shell commands, with comments.",
        },
      },
      required: ['checklist', 'adbCommands'],
    };
    
    const prompt = `
    SYSTEM: You are an expert Android performance tuner specializing in optimizing low-end devices for gaming, specifically Free Fire. Your task is to generate a system-wide optimization plan as a single JSON object.
    ${FUTURE_PROOFING_DIRECTIVE}

    DEVICE PROFILE: ${profile}

    TASK:
    Your entire output must be a single JSON object conforming to the provided schema.
    1.  **checklist**: An array of 4-6 of the most impactful optimization objects a user can perform in Android settings. Each object must have "title", "shortDescription", and "detailedSteps" (Markdown-formatted). For "Ultra Low-Spec", be extremely aggressive.
    2.  **adbCommands**: A single string containing a block of ADB shell commands. Include comments. If none are relevant, provide a comment like "# No specific ADB commands recommended for this profile.".
    `;

    const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: systemOptimizationSchema,
        }
    });

    return response.text;
}

const generatePCConfigPrompt = (options: ConfigOptions): string => {
    return `
    SYSTEM: You are an elite Free Fire PC emulator optimization expert. Your task is to generate a Windows Registry (.reg) file and a set of emulator-specific tweaks to maximize headshot accuracy.
    ${FUTURE_PROOFING_DIRECTIVE}

    USER HARDWARE & SETTINGS:
    - PC CPU: ${options.cpu || 'Not specified'}
    - PC GPU: ${options.gpu || 'Not specified'}
    - PC RAM: ${options.ram || 'Not specified'}
    - Emulator: ${options.emulator || 'Not specified'}
    - Mouse DPI: ${options.dpi || 'Not specified'}
    - In-Game General Sensitivity: ${options.inGameGeneralSensi || 'Not specified'}
    - In-Game Red Dot Sensitivity: ${options.inGameRedDotSensi || 'Not specified'}
    - Playing Style: ${options.playingStyle || 'Balanced'}

    TASK:
    1.  **Hardware Tier Analysis**: Classify the user's PC as Low-End, Mid-Range, or High-End.
    2.  **Generate .reg File**: Create the content for a Windows Registry File tailored to the playing style (Rusher=higher sensi, Sniper=lower).
        - Must start with "Windows Registry Editor Version 5.00" and include "[HKEY_CURRENT_USER\\Control Panel\\Mouse]".
        - Create values for "MouseSensitivity", "MouseSpeed", "MouseThreshold1", "MouseThreshold2", "MouseSensitivityX", and "MouseSensitivityY".
        - **DPI Logic**: If DPI is high (>=1200), set lower system sensitivity. If DPI is low (<1200), set higher system sensitivity.
        - **Aim Assist Logic**: Generate an "aimAssistLevel" key (98-100 for high DPI, 96-98 for low DPI).
    3.  **Generate Emulator Tweaks**: Create a JSON object with emulator settings tailored to the playing style.
        - Include "performance" (cpuCores, ramAllocation), "display" (resolution, engineSettings), and "sensitivity" (emulatorX, emulatorY).
        - **Special Tweak**: If emulator is "BlueStacks" or "MSI App Player", add a "specialTweak" object.

    OUTPUT FORMAT:
    First, the full .reg file content.
    Then, on a new line, the separator: "---EMULATOR_TWEAKS---"
    Finally, on a new line, the valid JSON object for emulator tweaks.
    `;
};


const generateMobileConfigPrompt = (options: ConfigOptions): string => {
    if (options.device === DeviceType.ANDROID && options.useHeadshotConfig) {
        return `
        SYSTEM: You are a Free Fire settings expert. Generate a "Headshot Config File" for an Android user. This configuration must be effective for the latest version of Free Fire. This file is a settings guide for manual application.
        ${FUTURE_PROOFING_DIRECTIVE}

        USER DEVICE:
        - Model: ${options.modelName || 'Generic Android'}
        - Android Version: ${options.androidVersion || 'Not specified'}
        - Playing Style: ${options.playingStyle || 'Balanced'}

        TASK:
        Generate a single, valid JSON object only. The JSON should contain aggressive but safe in-game settings. A "Rusher" needs higher General/Red Dot sensitivity, while a "Sniper" needs controlled Sniper Scope sensitivity.
        The JSON should contain:
        - "configName": "Headshot Config File"
        - "warning": "CRITICAL: This is a settings guide. Apply these values MANUALLY in your game and phone settings. DO NOT place this file in any game folders."
        - "inGameSettings": An object with "general", "redDot", "2xScope", "4xScope", "sniperScope", and "freeLook" (values between 95-100).
        - "phoneSettings": An object with "dpi" (suggest a value between 500-900) and "pointerSpeed" (suggest "Max").
        - "proTip": A crucial tip for using these high-sensitivity settings effectively.
        `;
    }

    const isIOS = options.device === DeviceType.IPHONE;
    const deviceName = isIOS ? 'iPhone' : 'Android';
    const osVersion = isIOS ? `iOS Version: ${options.iosVersion || 'Not specified'}` : `Android Version: ${options.androidVersion || 'Not specified'}`;
    const model = options.modelName || `Generic ${deviceName}`;

    return `
    SYSTEM: You are a Free Fire settings expert. Generate a personalized sensitivity configuration for a ${deviceName} user.
    ${FUTURE_PROOFING_DIRECTIVE}

    USER DEVICE:
    - Model: ${model}
    - ${osVersion}
    - Playing Style: ${options.playingStyle || 'Balanced'}

    TASK:
    Generate a balanced set of in-game sensitivity settings that a user can manually apply.
    - **Rusher**: Higher "General" and "Red Dot".
    - **Sniper**: Lower "4x Scope" and "Sniper Scope".
    - **Balanced/Supporter**: Well-rounded values.
    Provide values for General, Red Dot, 2x Scope, 4x Scope, Sniper Scope, Free Look, and Gyroscope sensitivities.
    Include one crucial bonus tip related to their device and playing style.

    OUTPUT: A clear, well-formatted response using Markdown.
    `;
};


export const generateConfig = async (options: ConfigOptions): Promise<string> => {
    const model = 'gemini-2.5-pro';
    let prompt = '';

    if (options.device === DeviceType.PC_EMULATOR) {
        prompt = generatePCConfigPrompt(options);
    } else {
        prompt = generateMobileConfigPrompt(options);
    }

    const response = await ai.models.generateContent({
        model,
        contents: prompt,
    });

    return response.text;
}