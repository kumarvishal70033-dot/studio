
'use client';

import { useState } from 'react';
import { Check, Clipboard, Terminal } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

interface CodeDisplayProps {
  filePath: string | null;
  code: string;
  language: string;
  isLoading?: boolean;
}

export function CodeDisplay({ filePath, code, language, isLoading = false }: CodeDisplayProps) {
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = () => {
    if (!code) return;
    navigator.clipboard.writeText(code);
    setIsCopied(true);
    setTimeout(() => {
      setIsCopied(false);
    }, 2000);
  };

  return (
    <Card className="flex-1 flex flex-col h-full bg-card/50">
      <CardHeader className="flex flex-row items-center justify-between p-4">
        <CardTitle className="font-code text-sm font-medium flex items-center gap-2 text-muted-foreground">
          <Terminal className="w-5 h-5" />
          {filePath || 'No file selected'}
        </CardTitle>
        <Button variant="ghost" size="icon" onClick={handleCopy} disabled={!code || isCopied}>
          {isCopied ? <Check className="w-4 h-4 text-green-500" /> : <Clipboard className="w-4 h-4" />}
          <span className="sr-only">Copy code</span>
        </Button>
      </CardHeader>
      <CardContent className="p-0 flex-1 relative">
        <div className="absolute inset-0 overflow-auto">
          {isLoading ? (
            <div className="p-4 space-y-2">
              <Skeleton className="h-4 w-[80%]" />
              <Skeleton className="h-4 w-[90%]" />
              <Skeleton className="h-4 w-[70%]" />
              <Skeleton className="h-4 w-[85%]" />
            </div>
          ) : (
            <pre className="p-4 text-sm font-code">
              <code>{code}</code>
            </pre>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
