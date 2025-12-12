'use client';

import React, { useState } from 'react';
import { useCommunicationPipeline } from '@/hooks/useCommunicationPipeline';
import { LiveCaptions } from '@/components/features/LiveCaptions';
import { AvatarViewer } from '@/components/3d/AvatarViewer';
import { Settings } from '@/components/features/Settings';
import { Button } from '@/components/ui/button';
import { Mic, MicOff, Settings as SettingsIcon } from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';

export default function MainApp() {
  const pipeline = useCommunicationPipeline();
  const [textSize, setTextSize] = useState<'sm' | 'md' | 'lg' | 'xl'>('lg');

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 md:p-8 flex flex-col gap-6">
      <header className="flex justify-between items-center">
        <h1 className="text-2xl font-bold tracking-tight">Deaf/HoH Communication Platform</h1>
        
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon">
              <SettingsIcon className="h-5 w-5" />
              <span className="sr-only">Open Settings</span>
            </Button>
          </SheetTrigger>
          <SheetContent>
            <Settings 
              textSize={textSize} 
              setTextSize={setTextSize}
              sttProvider={pipeline.sttProvider}
              visualProvider={pipeline.visualProvider}
            />
          </SheetContent>
        </Sheet>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1">
        {/* Left Column: Visual Translation */}
        <section aria-label="Sign Language Translation" className="flex flex-col gap-4">
          <div className="aspect-video w-full bg-slate-100 dark:bg-slate-900 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800">
             <AvatarViewer 
               isSpeaking={pipeline.isSpeaking} 
               animationState={pipeline.animationState}
             />
          </div>
          
          <div className="flex justify-center">
             <Button 
               size="lg"
               className={`w-full max-w-sm gap-2 ${pipeline.isRecording ? 'bg-red-500 hover:bg-red-600' : ''}`}
               onClick={pipeline.isRecording ? pipeline.stop : pipeline.start}
             >
               {pipeline.isRecording ? (
                 <>
                   <MicOff className="h-5 w-5" /> Stop Listening
                 </>
               ) : (
                 <>
                   <Mic className="h-5 w-5" /> Start Listening
                 </>
               )}
             </Button>
          </div>
          {pipeline.error && (
            <div role="alert" className="p-4 bg-red-50 text-red-600 rounded-lg border border-red-200">
              {pipeline.error}
            </div>
          )}
        </section>

        {/* Right Column: Live Captions */}
        <section aria-label="Live Captions" className="flex flex-col h-full">
          <LiveCaptions 
            transcript={pipeline.transcript} 
            textSize={textSize} 
            className="flex-1 min-h-[300px]"
          />
        </section>
      </div>
    </main>
  );
}
