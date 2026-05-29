import React from 'react';
import { useUser, SignInButton, UserButton } from '@clerk/clerk-react';
import { Play, Pause } from 'lucide-react';
import { Button } from '@/components/ui/button';

type Props = {
  t: any;
  lang: string;
  toggleLanguage: () => void;
  toggleAudio: () => void;
  isAudioPlaying: boolean;
  isLoaded: boolean;
  isSignedIn: boolean;
};

export default function Header({ t, lang, toggleLanguage, toggleAudio, isAudioPlaying, isLoaded, isSignedIn }: Props) {
  const { user } = useUser();

  return (
    <header className="border-b border-gray-200 sticky top-0 z-40 bg-white/95 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">RP237 Innovator</h1>
          <p className="text-sm text-gray-500">{t.heroEyebrow}</p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleLanguage}
            className="text-sm"
          >
            {lang.toUpperCase()}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleAudio}
            className="h-13 w-13 p-0"
          >
            {isAudioPlaying ? <Pause className="h-20 w-20" /> : <Play className="h-20 w-20" />}
          </Button>
          {isLoaded &&
            (isSignedIn ? (
              <UserButton afterSignOutUrl="/" />
            ) : (
              <SignInButton mode="modal">
                <Button size="sm" className="text-sm">Sign In</Button>
              </SignInButton>
            ))}
        </div>
      </div>
    </header>
  );
}
