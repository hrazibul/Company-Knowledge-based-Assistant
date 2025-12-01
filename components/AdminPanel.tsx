
import React, { useState, useEffect } from 'react';
import { Settings, Model, AppearanceSettings } from '../types';
import { EnterIcon, CheckIcon } from './icons';

interface AdminPanelProps {
  settings: Settings;
  setSettings: React.Dispatch<React.SetStateAction<Settings>>;
}

const FONT_SIZES: { key: AppearanceSettings['fontSize']; label: string }[] = [
    { key: 'sm', label: 'S' },
    { key: 'base', label: 'M' },
    { key: 'lg', label: 'L' },
];

const BG_COLORS: { key: AppearanceSettings['chatBackgroundColor']; className: string }[] = [
    { key: 'default', className: 'bg-gray-200 dark:bg-gray-700' },
    { key: 'blue', className: 'bg-blue-200 dark:bg-blue-900' },
    { key: 'green', className: 'bg-green-200 dark:bg-green-900' },
    { key: 'beige', className: 'bg-orange-200 dark:bg-stone-800' },
];


const AdminPanel: React.FC<AdminPanelProps> = ({ settings, setSettings }) => {
    // Local state for API Key to support "enter to save" behavior
    const [apiKeyInput, setApiKeyInput] = useState(settings.apiKey || '');
    const [isKeySaved, setIsKeySaved] = useState(false);

    useEffect(() => {
        setApiKeyInput(settings.apiKey || '');
    }, [settings.apiKey]);

    const handleModelChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setSettings(prev => ({ ...prev, model: e.target.value as Model }));
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setSettings(prev => ({ ...prev, [name]: parseInt(value) }));
    };

    const handleApiKeyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setApiKeyInput(e.target.value);
        setIsKeySaved(false);
    };

    const handleApiKeySave = () => {
        setSettings(prev => ({ ...prev, apiKey: apiKeyInput }));
        setIsKeySaved(true);
        setTimeout(() => setIsKeySaved(false), 2000);
    };

    const handleApiKeyKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            handleApiKeySave();
            e.currentTarget.blur();
        }
    };

    const handleAppearanceChange = (key: keyof AppearanceSettings, value: string) => {
        setSettings(prev => ({
            ...prev,
            appearance: {
                ...prev.appearance,
                [key]: value,
            }
        }));
    };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium mb-4 border-b pb-2 border-gray-200 dark:border-gray-700">Admin Settings</h3>
      <div className="space-y-4">
        <div>
          <label htmlFor="apiKey" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Gemini API Key</label>
          <div className="relative mt-1">
            <input
                type="password"
                name="apiKey"
                id="apiKey"
                value={apiKeyInput}
                onChange={handleApiKeyChange}
                onKeyDown={handleApiKeyKeyDown}
                onBlur={handleApiKeySave}
                placeholder="Enter your Gemini API Key"
                className="block w-full pl-3 pr-10 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
            />
            <button 
                onClick={handleApiKeySave}
                className={`absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-full transition-colors ${
                    isKeySaved ? 'text-green-500' : 'text-gray-400 hover:text-primary hover:bg-gray-100 dark:hover:bg-gray-600'
                }`}
                title="Press Enter to save"
            >
                {isKeySaved ? <CheckIcon className="w-4 h-4" /> : <EnterIcon className="w-4 h-4" />}
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-1 dark:text-gray-400">
            Don't you have a Key? <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Get your Api Key Here</a>
          </p>
        </div>
        <div>
          <label htmlFor="model" className="block text-sm font-medium text-gray-700 dark:text-gray-300">AI Model</label>
          <select
            id="model"
            name="model"
            value={settings.model}
            onChange={handleModelChange}
            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 dark:border-gray-600 dark:bg-gray-700 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm rounded-md"
          >
            <option value="copilot">Copilot (recommended)</option>
            <option value="general">General LLM (Gemini Pro)</option>
            <option value="fast">Fast/Cost-Effective</option>
          </select>
        </div>
        <div>
          <label htmlFor="maxTokens" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Max Tokens per Response</label>
          <input
            type="number"
            name="maxTokens"
            id="maxTokens"
            value={settings.maxTokens}
            onChange={handleInputChange}
            className="mt-1 block w-full border-gray-300 dark:border-gray-600 dark:bg-gray-700 rounded-md shadow-sm focus:ring-primary focus:border-primary sm:text-sm"
          />
        </div>
        <div>
          <label htmlFor="chunkSize" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Chunk Size (tokens)</label>
          <input
            type="number"
            name="chunkSize"
            id="chunkSize"
            step="50"
            value={settings.chunkSize}
            onChange={handleInputChange}
            className="mt-1 block w-full border-gray-300 dark:border-gray-600 dark:bg-gray-700 rounded-md shadow-sm focus:ring-primary focus:border-primary sm:text-sm"
          />
        </div>
        <div>
          <label htmlFor="retrievedPassages" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Number of Retrieved Passages</label>
          <input
            type="number"
            name="retrievedPassages"
            id="retrievedPassages"
            max="10"
            min="1"
            value={settings.retrievedPassages}
            onChange={handleInputChange}
            className="mt-1 block w-full border-gray-300 dark:border-gray-600 dark:bg-gray-700 rounded-md shadow-sm focus:ring-primary focus:border-primary sm:text-sm"
          />
        </div>
      </div>

      <h3 className="text-lg font-medium mb-4 mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">Appearance Settings</h3>
       <div className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Chat Background</label>
                <div className="flex items-center space-x-2">
                    {BG_COLORS.map(color => (
                        <button
                            key={color.key}
                            type="button"
                            onClick={() => handleAppearanceChange('chatBackgroundColor', color.key)}
                            className={`w-8 h-8 rounded-full border-2 transition-all ${color.className} ${settings.appearance.chatBackgroundColor === color.key ? 'ring-2 ring-offset-2 dark:ring-offset-gray-800 ring-primary' : 'border-transparent hover:border-gray-400'}`}
                            aria-label={`Set background to ${color.key}`}
                        />
                    ))}
                </div>
            </div>
             <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Font Size</label>
                 <div className="flex items-center space-x-2">
                    {FONT_SIZES.map(size => (
                        <button
                            key={size.key}
                            type="button"
                            onClick={() => handleAppearanceChange('fontSize', size.key)}
                            className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${settings.appearance.fontSize === size.key ? 'bg-primary text-white' : 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600'}`}
                        >
                            {size.label}
                        </button>
                    ))}
                </div>
            </div>
       </div>
    </div>
  );
};

export default AdminPanel;
