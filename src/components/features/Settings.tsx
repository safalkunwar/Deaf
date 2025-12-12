'use client';

import React from 'react';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';

interface SettingsProps {
  textSize: 'sm' | 'md' | 'lg' | 'xl';
  setTextSize: (size: 'sm' | 'md' | 'lg' | 'xl') => void;
  sttProvider: string;
  visualProvider: string;
}

export const Settings = ({ textSize, setTextSize, sttProvider, visualProvider }: SettingsProps) => {
  return (
    <div className="space-y-6 p-4 bg-white dark:bg-slate-950 rounded-lg border">
      <h3 className="font-semibold text-lg">Accessibility Settings</h3>
      
      <div className="space-y-2">
        <Label>Text Size</Label>
        <div className="flex gap-2">
          {(['sm', 'md', 'lg', 'xl'] as const).map((size) => (
            <button
              key={size}
              onClick={() => setTextSize(size)}
              className={`px-3 py-1 rounded border ${
                textSize === size 
                  ? 'bg-slate-900 text-white border-slate-900' 
                  : 'bg-white text-slate-900 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {size.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Active STT Provider</Label>
        <div className="text-sm font-mono bg-slate-100 p-2 rounded">{sttProvider}</div>
      </div>

      <div className="space-y-2">
        <Label>Active Visual Provider</Label>
        <div className="text-sm font-mono bg-slate-100 p-2 rounded">{visualProvider}</div>
      </div>

      <div className="space-y-4 pt-4 border-t">
        <h4 className="font-medium">3D Animation Settings</h4>
        
        <div className="space-y-2">
          <div className="flex justify-between">
            <Label>Animation Speed</Label>
            <span className="text-xs text-slate-500">1.0x</span>
          </div>
          <Slider defaultValue={[1]} max={2} step={0.1} />
        </div>

        <div className="flex items-center justify-between">
          <Label htmlFor="face-layer">Face Layer (Audio2Face)</Label>
          <Switch id="face-layer" defaultChecked />
        </div>

        <div className="flex items-center justify-between">
          <Label htmlFor="body-layer">Body Layer (PantoMatrix)</Label>
          <Switch id="body-layer" defaultChecked />
        </div>
      </div>
    </div>
  );
};
