import { useMemo, useRef, useState } from 'react';
import { autocompletion, closeBrackets, completionKeymap } from '@codemirror/autocomplete';
import { StreamLanguage, indentUnit } from '@codemirror/language';
import { shell } from '@codemirror/legacy-modes/mode/shell';
import { oneDark } from '@codemirror/theme-one-dark';
import { EditorView, keymap } from '@codemirror/view';
import CodeMirror, { type ReactCodeMirrorRef } from '@uiw/react-codemirror';
import { Maximize2, Minimize2, Sparkles, WrapText } from 'lucide-react';
import { useTheme } from 'next-themes';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  quickInsertTemplates,
  shellCompletionSource,
} from '@/features/scripts/components/shell-completions';
import { cn } from '@/lib/utils';

interface ShellCodeEditorProps {
  value: string;
  onChange?: (value: string) => void;
  readOnly?: boolean;
  height?: string;
  expandedHeight?: string;
  className?: string;
  placeholder?: string;
}

const lightEditorTheme = EditorView.theme({
  '&': {
    backgroundColor: 'var(--background)',
    color: 'var(--foreground)',
    fontSize: '13px',
  },
  '.cm-content': {
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
    padding: '10px 0',
  },
  '.cm-gutters': {
    backgroundColor: 'var(--muted)',
    color: 'var(--muted-foreground)',
    borderRight: '1px solid var(--border)',
    fontSize: '12px',
  },
  '.cm-activeLine': {
    backgroundColor: 'color-mix(in oklch, var(--muted) 65%, transparent)',
  },
  '.cm-activeLineGutter': {
    backgroundColor: 'color-mix(in oklch, var(--accent) 85%, transparent)',
  },
  '.cm-tooltip.cm-tooltip-autocomplete': {
    backgroundColor: 'var(--popover)',
    color: 'var(--popover-foreground)',
    border: '1px solid var(--border)',
    borderRadius: '8px',
    boxShadow: '0 8px 24px rgb(0 0 0 / 0.12)',
  },
});

const darkEditorOverride = EditorView.theme({
  '&': {
    fontSize: '13px',
  },
  '.cm-content': {
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
    padding: '10px 0',
  },
  '.cm-gutters': {
    fontSize: '12px',
  },
});

export function ShellCodeEditor({
  value,
  onChange,
  readOnly = false,
  height = '320px',
  expandedHeight = '520px',
  className,
  placeholder = '#!/usr/bin/env bash\nset -euo pipefail\n',
}: ShellCodeEditorProps) {
  const { resolvedTheme } = useTheme();
  const editorRef = useRef<ReactCodeMirrorRef>(null);
  const [lineWrap, setLineWrap] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const [cursor, setCursor] = useState({ line: 1, col: 1 });

  const isDark = resolvedTheme === 'dark';

  const extensions = useMemo(() => {
    const base = [
      StreamLanguage.define(shell),
      indentUnit.of('  '),
      closeBrackets(),
      isDark ? darkEditorOverride : lightEditorTheme,
    ];

    if (lineWrap) {
      base.push(EditorView.lineWrapping);
    }

    if (!readOnly) {
      base.push(
        autocompletion({
          override: [shellCompletionSource],
          activateOnTyping: true,
          closeOnBlur: true,
          defaultKeymap: true,
        }),
        keymap.of(completionKeymap),
      );
    }

    return base;
  }, [isDark, lineWrap, readOnly]);

  const insertSnippet = (snippetCode: string) => {
    const view = editorRef.current?.view;
    if (!view || readOnly) return;

    const { from, to } = view.state.selection.main;
    view.dispatch({
      changes: { from, to, insert: snippetCode },
      selection: { anchor: from + snippetCode.length },
    });
    view.focus();
  };

  const lineCount = value ? value.split('\n').length : 1;

  return (
    <div className={cn('overflow-hidden rounded-lg border border-border bg-background', className)}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/40 px-3 py-1.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {!readOnly ? (
            <>
              <span className="mr-1 flex items-center gap-1 text-xs font-medium text-muted-foreground">
                <Sparkles className="size-3.5 text-primary" />
                快捷片段:
              </span>
              {quickInsertTemplates.map((tpl) => (
                <Button
                  key={tpl.label}
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={() => insertSnippet(tpl.code)}
                >
                  {tpl.label}
                </Button>
              ))}
            </>
          ) : (
            <Badge variant="outline" className="text-[11px]">
              Shell / Bash 只读预览
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant={lineWrap ? 'secondary' : 'ghost'}
            size="xs"
            onClick={() => setLineWrap((prev) => !prev)}
            title="切换自动换行"
          >
            <WrapText className="mr-1 size-3" />
            换行
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => setExpanded((prev) => !prev)}
            title={expanded ? '还原高度' : '放大编辑区'}
          >
            {expanded ? (
              <>
                <Minimize2 className="mr-1 size-3" />
                收起
              </>
            ) : (
              <>
                <Maximize2 className="mr-1 size-3" />
                放大
              </>
            )}
          </Button>
        </div>
      </div>

      <CodeMirror
        ref={editorRef}
        value={value}
        height={expanded ? expandedHeight : height}
        theme={isDark ? oneDark : 'light'}
        readOnly={readOnly}
        editable={!readOnly}
        placeholder={placeholder}
        extensions={extensions}
        onChange={(nextVal) => onChange?.(nextVal)}
        onUpdate={(viewUpdate) => {
          if (viewUpdate.selectionSet || viewUpdate.docChanged) {
            const head = viewUpdate.state.selection.main.head;
            const line = viewUpdate.state.doc.lineAt(head);
            setCursor({ line: line.number, col: head - line.from + 1 });
          }
        }}
        basicSetup={{
          lineNumbers: true,
          highlightActiveLineGutter: !readOnly,
          highlightActiveLine: !readOnly,
          foldGutter: true,
          dropCursor: !readOnly,
          allowMultipleSelections: true,
          indentOnInput: true,
          bracketMatching: true,
          closeBrackets: true,
          autocompletion: false,
          highlightSelectionMatches: true,
          searchKeymap: true,
        }}
      />

      <div className="flex flex-wrap items-center justify-between gap-2 border-t bg-muted/30 px-3 py-1 text-[11px] text-muted-foreground">
        <div className="flex items-center gap-3 tabular-nums">
          <span>
            行 {cursor.line}，列 {cursor.col}
          </span>
          <span>共 {lineCount} 行</span>
          <span>{value.length} 字符</span>
        </div>
        <div className="flex items-center gap-2">
          {!readOnly ? <span>输入字符或按 Ctrl/⌘ + Space 触发代码提示</span> : null}
          <Badge variant="secondary" className="h-4 px-1.5 text-[10px]">
            Bash
          </Badge>
        </div>
      </div>
    </div>
  );
}
