import { useEffect, useState } from "react";
import {
  IconArrowBackUp,
  IconArrowForwardUp,
  IconBlockquote,
  IconBold,
  IconClearFormatting,
  IconCode,
  IconH2,
  IconH3,
  IconH4,
  IconItalic,
  IconLink,
  IconLinkOff,
  IconList,
  IconListNumbers,
  IconMinus,
  IconPilcrow,
  IconSourceCode,
  IconStrikethrough,
  IconUnderline,
} from "@tabler/icons-react";
import Link from "@tiptap/extension-link";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { cn } from "cn";
import { htmlToPlain } from "../../../lib/html";
import { Button } from "../../ui/button";
import { Input } from "../../ui/input";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../../ui/tooltip";

function ToolbarDivider() {
  return <span className="mx-0.5 h-4 w-px shrink-0 bg-border/80" aria-hidden="true" />;
}

function EditorToolbarButton({
  label,
  active = false,
  disabled = false,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            type="button"
            size="icon-xs"
            variant={active ? "default" : "ghost"}
            aria-label={label}
            disabled={disabled}
            onClick={onClick}
          />
        }
      >
        {children}
      </TooltipTrigger>
      <TooltipContent side="top" sideOffset={6}>
        {label}
      </TooltipContent>
    </Tooltip>
  );
}

export function RichTextEditor({
  value,
  onChange,
  minHeightClass = "min-h-44",
}: {
  value: string;
  onChange: (html: string) => void;
  minHeightClass?: string;
}) {
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");

  const editor = useEditor({
    extensions: [
      StarterKit,
      Link.configure({ openOnClick: false, HTMLAttributes: { rel: "noopener noreferrer" } }),
    ],
    content: value,
    immediatelyRender: false,
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getHTML());
    },
  });

  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value || "", { emitUpdate: false });
    }
  }, [value, editor]);

  if (!editor) {
    return (
      <div
        className={cn(
          "rounded-lg border border-input bg-background p-3 dark:bg-input/20",
          minHeightClass,
        )}
      />
    );
  }

  function openLinkEditor() {
    const prev = (editor?.getAttributes("link").href as string | undefined) ?? "https://";
    setLinkUrl(prev);
    setLinkOpen((v) => !v);
  }

  function applyLink() {
    const trimmed = linkUrl.trim();
    if (!trimmed) {
      editor?.chain().focus().extendMarkRange("link").unsetLink().run();
    } else {
      editor?.chain().focus().extendMarkRange("link").setLink({ href: trimmed }).run();
    }
    setLinkOpen(false);
  }

  function handleToggleCodeBlock() {
    if (!editor) return;
    if (editor.isActive("codeBlock")) {
      editor.chain().focus().toggleCodeBlock().run();
      return;
    }
    const { from, to, empty } = editor.state.selection;
    if (!empty) {
      const selectedText = editor.state.doc.textBetween(from, to, "\n");
      if (selectedText.includes("\n")) {
        editor
          .chain()
          .focus()
          .insertContentAt(
            { from, to },
            {
              type: "codeBlock",
              content: [{ type: "text", text: selectedText }],
            },
          )
          .run();
        return;
      }
    }
    editor.chain().focus().toggleCodeBlock().run();
  }

  const plainText = htmlToPlain(editor.getHTML());
  const wordCount = plainText ? plainText.split(/\s+/).filter(Boolean).length : 0;
  const charCount = plainText.length;

  return (
    <TooltipProvider delay={250}>
      <div className="overflow-hidden rounded-lg border border-input bg-background focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/20">
        <div className="flex flex-wrap items-center gap-0.5 border-b border-border bg-muted/40 p-1.5">
          <EditorToolbarButton
            label="Urungkan (Ctrl+Z)"
            disabled={!editor.can().undo()}
            onClick={() => editor.chain().focus().undo().run()}
          >
            <IconArrowBackUp className="size-3.5" />
          </EditorToolbarButton>
          <EditorToolbarButton
            label="Ulangi (Ctrl+Y)"
            disabled={!editor.can().redo()}
            onClick={() => editor.chain().focus().redo().run()}
          >
            <IconArrowForwardUp className="size-3.5" />
          </EditorToolbarButton>

          <ToolbarDivider />

          <EditorToolbarButton
            label="Tebal"
            active={editor.isActive("bold")}
            onClick={() => editor.chain().focus().toggleBold().run()}
          >
            <IconBold className="size-3.5" />
          </EditorToolbarButton>
          <EditorToolbarButton
            label="Miring"
            active={editor.isActive("italic")}
            onClick={() => editor.chain().focus().toggleItalic().run()}
          >
            <IconItalic className="size-3.5" />
          </EditorToolbarButton>
          <EditorToolbarButton
            label="Garis Bawah"
            active={editor.isActive("underline")}
            onClick={() => editor.chain().focus().toggleUnderline().run()}
          >
            <IconUnderline className="size-3.5" />
          </EditorToolbarButton>
          <EditorToolbarButton
            label="Coret"
            active={editor.isActive("strike")}
            onClick={() => editor.chain().focus().toggleStrike().run()}
          >
            <IconStrikethrough className="size-3.5" />
          </EditorToolbarButton>
          <EditorToolbarButton
            label="Kode Sebaris"
            active={editor.isActive("code")}
            onClick={() => editor.chain().focus().toggleCode().run()}
          >
            <IconCode className="size-3.5" />
          </EditorToolbarButton>

          <ToolbarDivider />

          <EditorToolbarButton
            label="Paragraf Normal"
            active={editor.isActive("paragraph")}
            onClick={() => editor.chain().focus().setParagraph().run()}
          >
            <IconPilcrow className="size-3.5" />
          </EditorToolbarButton>
          <EditorToolbarButton
            label="Heading 2"
            active={editor.isActive("heading", { level: 2 })}
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          >
            <IconH2 className="size-3.5" />
          </EditorToolbarButton>
          <EditorToolbarButton
            label="Heading 3"
            active={editor.isActive("heading", { level: 3 })}
            onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          >
            <IconH3 className="size-3.5" />
          </EditorToolbarButton>
          <EditorToolbarButton
            label="Heading 4"
            active={editor.isActive("heading", { level: 4 })}
            onClick={() => editor.chain().focus().toggleHeading({ level: 4 }).run()}
          >
            <IconH4 className="size-3.5" />
          </EditorToolbarButton>

          <ToolbarDivider />

          <EditorToolbarButton
            label="Daftar Poin"
            active={editor.isActive("bulletList")}
            onClick={() => editor.chain().focus().toggleBulletList().run()}
          >
            <IconList className="size-3.5" />
          </EditorToolbarButton>
          <EditorToolbarButton
            label="Daftar Bernomor"
            active={editor.isActive("orderedList")}
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
          >
            <IconListNumbers className="size-3.5" />
          </EditorToolbarButton>
          <EditorToolbarButton
            label="Kutipan"
            active={editor.isActive("blockquote")}
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
          >
            <IconBlockquote className="size-3.5" />
          </EditorToolbarButton>
          <EditorToolbarButton
            label="Blok Kode"
            active={editor.isActive("codeBlock")}
            onClick={handleToggleCodeBlock}
          >
            <IconSourceCode className="size-3.5" />
          </EditorToolbarButton>
          <EditorToolbarButton
            label="Garis Pemisah"
            onClick={() => editor.chain().focus().setHorizontalRule().run()}
          >
            <IconMinus className="size-3.5" />
          </EditorToolbarButton>

          <ToolbarDivider />

          <EditorToolbarButton
            label="Sisipkan Tautan"
            active={editor.isActive("link") || linkOpen}
            onClick={openLinkEditor}
          >
            <IconLink className="size-3.5" />
          </EditorToolbarButton>
          {editor.isActive("link") && (
            <EditorToolbarButton
              label="Hapus Tautan"
              onClick={() => editor.chain().focus().unsetLink().run()}
            >
              <IconLinkOff className="size-3.5" />
            </EditorToolbarButton>
          )}
          <EditorToolbarButton
            label="Bersihkan Format"
            onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}
          >
            <IconClearFormatting className="size-3.5" />
          </EditorToolbarButton>
        </div>

        {linkOpen && (
          <div className="flex flex-wrap items-center gap-2 border-b border-border bg-muted/25 px-2.5 py-2">
            <Input
              type="url"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  applyLink();
                } else if (e.key === "Escape") {
                  e.preventDefault();
                  setLinkOpen(false);
                }
              }}
              placeholder="https://contoh.com"
              className="h-7 flex-1 text-xs"
              autoFocus
            />
            <Button type="button" size="xs" onClick={applyLink}>
              Terapkan
            </Button>
            <Button type="button" size="xs" variant="ghost" onClick={() => setLinkOpen(false)}>
              Batal
            </Button>
          </div>
        )}

        <div
          onClick={() => editor.chain().focus().run()}
          className={cn("cursor-text px-3.5 py-3", minHeightClass)}
        >
          <EditorContent
            editor={editor}
            className="text-sm text-foreground outline-none [&_.ProseMirror]:min-h-36 [&_.ProseMirror]:outline-none"
          />
        </div>

        <div className="flex items-center justify-between border-t border-border/70 bg-muted/20 px-3 py-1 text-[11px] text-muted-foreground tabular-nums">
          <span>Klik area mana saja untuk mulai mengetik</span>
          <span>
            {wordCount} kata · {charCount} karakter
          </span>
        </div>
      </div>
    </TooltipProvider>
  );
}
