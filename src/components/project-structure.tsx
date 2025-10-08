
'use client';

import { useState } from 'react';
import { Folder, FileCode2, FolderOpen } from 'lucide-react';

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface TreeNode {
  name: string;
  path: string;
  children?: Record<string, TreeNode>;
  isFile: boolean;
}

function buildTree(paths: string[]): Record<string, TreeNode> {
  const root: Record<string, TreeNode> = {};

  paths.forEach(path => {
    let currentLevel = root;
    const parts = path.split('/');
    parts.forEach((part, index) => {
      if (!currentLevel[part]) {
        const isFile = index === parts.length - 1;
        currentLevel[part] = {
          name: part,
          path: parts.slice(0, index + 1).join('/'),
          isFile,
          children: isFile ? undefined : {},
        };
      }
      if (currentLevel[part].children) {
        currentLevel = currentLevel[part].children!;
      }
    });
  });

  return root;
}

interface TreeViewProps {
  tree: Record<string, TreeNode>;
  selectedFile: string | null;
  onSelectFile: (path: string) => void;
  level?: number;
}

function TreeView({ tree, selectedFile, onSelectFile, level = 0 }: TreeViewProps) {
  const sortedKeys = Object.keys(tree).sort((a, b) => {
    const nodeA = tree[a];
    const nodeB = tree[b];
    if (nodeA.isFile && !nodeB.isFile) return 1;
    if (!nodeA.isFile && nodeB.isFile) return -1;
    return a.localeCompare(b);
  });

  return (
    <div className="space-y-1">
      {sortedKeys.map(key => {
        const node = tree[key];
        if (node.isFile) {
          return (
            <Button
              key={node.path}
              variant="ghost"
              size="sm"
              className={cn(
                "w-full justify-start h-8",
                selectedFile === node.path && "bg-sidebar-accent text-sidebar-accent-foreground"
              )}
              style={{ paddingLeft: `${level * 1.5 + 0.5}rem` }}
              onClick={() => onSelectFile(node.path)}
            >
              <FileCode2 className="mr-2 h-4 w-4 flex-shrink-0" />
              <span className="truncate">{node.name}</span>
            </Button>
          );
        }
        return (
          <DirectoryNode
            key={node.path}
            node={node}
            selectedFile={selectedFile}
            onSelectFile={onSelectFile}
            level={level}
          />
        );
      })}
    </div>
  );
}

interface DirectoryNodeProps {
    node: TreeNode;
    selectedFile: string | null;
    onSelectFile: (path: string) => void;
    level: number;
}

function DirectoryNode({ node, selectedFile, onSelectFile, level }: DirectoryNodeProps) {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <CollapsibleTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start h-8"
          style={{ paddingLeft: `${level * 1.5 + 0.5}rem` }}
        >
          {isOpen ? <FolderOpen className="mr-2 h-4 w-4" /> : <Folder className="mr-2 h-4 w-4" />}
          <span className="truncate">{node.name}</span>
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        {node.children && (
          <TreeView
            tree={node.children}
            selectedFile={selectedFile}
            onSelectFile={onSelectFile}
            level={level + 1}
          />
        )}
      </CollapsibleContent>
    </Collapsible>
  );
}


interface ProjectStructureProps {
  files: string[];
  selectedFile: string | null;
  onSelectFile: (path: string) => void;
}

export function ProjectStructure({ files, selectedFile, onSelectFile }: ProjectStructureProps) {
  const fileTree = buildTree(files);

  return (
    <div className="p-2">
      <h3 className="px-2 py-1 text-xs font-semibold text-muted-foreground/80 tracking-wider">PROJECT</h3>
      <TreeView tree={fileTree} selectedFile={selectedFile} onSelectFile={onSelectFile} />
    </div>
  );
}
