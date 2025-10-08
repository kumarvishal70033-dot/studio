
'use client';

import { useState, useTransition } from 'react';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CodeXml, Loader, Sparkles, Terminal } from 'lucide-react';

import { handleGenerateCode } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { KOTLIN_BOILERPLATE, XML_BOILERPLATE, ANDROID_MANIFEST_BOILERPLATE, GRADLE_BOILERPLATE } from '@/lib/boilerplate';

import { Sidebar, SidebarContent, SidebarHeader, SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { ProjectStructure } from '@/components/project-structure';
import { CodeDisplay } from '@/components/code-display';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

const FormSchema = z.object({
  prompt: z.string().min(10, { message: "Please enter a prompt with at least 10 characters." }),
  language: z.enum(['java', 'kotlin', 'xml']),
});

type Language = z.infer<typeof FormSchema>['language'];

const initialFiles: Record<string, string> = {
  "app/src/main/java/com/example/myapp/MainActivity.kt": KOTLIN_BOILERPLATE,
  "app/src/main/res/layout/activity_main.xml": XML_BOILERPLATE,
  "app/src/main/AndroidManifest.xml": ANDROID_MANIFEST_BOILERPLATE,
  "app/build.gradle.kts": GRADLE_BOILERPLATE,
};

export function CodeCanvasClient() {
  const [files, setFiles] = useState<Record<string, string>>(initialFiles);
  const [selectedFilePath, setSelectedFilePath] = useState<string | null>("app/src/main/java/com/example/myapp/MainActivity.kt");
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      prompt: "",
      language: 'kotlin',
    },
  });

  const onSubmit = (data: z.infer<typeof FormSchema>) => {
    startTransition(async () => {
      const result = await handleGenerateCode(data);
      if (result.success) {
        setFiles(prevFiles => {
          const newFiles = { ...prevFiles };
          const { language } = data;
          const javaPath = "app/src/main/java/com/example/myapp/MainActivity.java";
          const kotlinPath = "app/src/main/java/com/example/myapp/MainActivity.kt";
          const xmlPath = "app/src/main/res/layout/activity_main.xml";
          let newSelectedPath = xmlPath;

          if (language === 'java') {
            delete newFiles[kotlinPath];
            newFiles[javaPath] = result.code;
            newSelectedPath = javaPath;
          } else if (language === 'kotlin') {
            delete newFiles[javaPath];
            newFiles[kotlinPath] = result.code;
            newSelectedPath = kotlinPath;
          } else {
            newFiles[xmlPath] = result.code;
            newSelectedPath = xmlPath;
          }
          return newFiles;
        });
        toast({
          title: "Code Generated!",
          description: "The project structure has been updated.",
        });
      } else {
        toast({
          variant: "destructive",
          title: "Generation Failed",
          description: result.error,
        });
      }
    });
  };

  const selectedFileContent = selectedFilePath ? files[selectedFilePath] : "// Select a file to view its content";
  const selectedFileLang = selectedFilePath?.split('.').pop() ?? 'text';

  return (
    <SidebarProvider>
      <div className="min-h-screen">
        <Sidebar>
          <SidebarHeader className="p-4">
            <div className="flex items-center gap-2">
              <CodeXml className="w-8 h-8 text-primary" />
              <h1 className="text-2xl font-headline font-bold">Code Canvas</h1>
            </div>
          </SidebarHeader>
          <SidebarContent className="p-0">
            <ProjectStructure
              files={Object.keys(files)}
              selectedFile={selectedFilePath}
              onSelectFile={setSelectedFilePath}
            />
          </SidebarContent>
        </Sidebar>
        <SidebarInset>
          <div className="p-4 h-full flex flex-col gap-6">
            <div className="flex items-center gap-2">
              <div className="md:hidden">
                <SidebarTrigger/>
              </div>
              <h1 className="text-3xl font-headline font-bold tracking-tight">Android Studio Code Generator</h1>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1">
              <Card className="flex flex-col">
                <CardHeader>
                  <CardTitle className="font-headline flex items-center gap-2">
                    <Sparkles className="w-6 h-6 text-accent" />
                    AI Code Generator
                  </CardTitle>
                  <CardDescription>
                    Describe the component you want to build, select a language, and let AI do the rest.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col">
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 flex-1 flex flex-col">
                      <FormField
                        control={form.control}
                        name="language"
                        render={({ field }) => (
                          <FormItem className="space-y-3">
                            <FormLabel>Language</FormLabel>
                            <FormControl>
                              <Tabs defaultValue={field.value} onValueChange={field.onChange} className="w-full">
                                <TabsList className="grid w-full grid-cols-3">
                                  <TabsTrigger value="kotlin">Kotlin</TabsTrigger>
                                  <TabsTrigger value="java">Java</TabsTrigger>
                                  <TabsTrigger value="xml">XML</TabsTrigger>
                                </TabsList>
                              </Tabs>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="prompt"
                        render={({ field }) => (
                          <FormItem className="flex-1 flex flex-col">
                            <FormLabel>Prompt</FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder="e.g., 'A login screen with email and password fields and a submit button'"
                                className="resize-none flex-1"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button type="submit" disabled={isPending} className="w-full">
                        {isPending ? <Loader className="animate-spin" /> : <Sparkles />}
                        Generate Code
                      </Button>
                    </form>
                  </Form>
                </CardContent>
              </Card>

              <div className="flex flex-col h-full">
                <CodeDisplay
                  key={selectedFilePath}
                  filePath={selectedFilePath}
                  code={selectedFileContent}
                  language={selectedFileLang}
                  isLoading={isPending}
                />
              </div>
            </div>
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
