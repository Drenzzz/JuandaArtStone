import { useEffect } from "react";
import { IconBold, IconH2, IconH3, IconItalic, IconLink, IconList, IconListNumbers } from "@tabler/icons-react";
import Link from "@tiptap/extension-link";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { cn } from "cn";
import { Button } from "../../ui/button";

export function RichTextEditor({
  value,
  onChange,
  minHeightClass = "min-h-36",
}: {
  value: string;
  onChange: (html: string) => void;
  minHeightClass?: string;
}) {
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
    return <div className={cn("rounded-lg border border-input bg-background p-3", minHeightClass)} />;
  }

  function addLink() {
    const prev = editor?.getAttributes("link").href as string | undefined;
    const url = window.prompt("Masukkan URL tautan:", prev ?? "https://");
    if (url === null) return;
    if (url === "") {
      editor?.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor?.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  }

  return (
    <div className="overflow-hidden rounded-lg border border-input bg-background focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
      <div className="flex flex-wrap items-center gap-1 border-b border-border bg-muted/40 p-1.5">
        <Button
          type="button"
          size="icon-xs"
          variant={editor.isActive("bold") ? "default" : "ghost"}
          aria-label="Tebal"
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <IconBold className="size-3.5" />
        </Button>
        <Button
          type="button"
          size="icon-xs"
          variant={editor.isActive("italic") ? "default" : "ghost"}
          aria-label="Miring"
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <IconItalic className="size-3.5" />
        </Button>
        <Button
          type="button"
          size="icon-xs"
          variant={editor.isActive("heading", { level: 2 }) ? "default" : "ghost"}
          aria-label="Heading 2"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        >
          <IconH2 className="size-3.5" />
        </Button>
        <Button
          type="button"
          size="icon-xs"
          variant={editor.isActive("heading", { level: 3 }) ? "default" : "ghost"}
          aria-label="Heading 3"
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        >
          <IconH3 className="size-3.5" />
        </Button>
        <Button
          type="button"
          size="icon-xs"
          variant={editor.isActive("bulletList") ? "default" : "ghost"}
          aria-label="Daftar poin"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <IconList className="size-3.5" />
        </Button>
        <Button
          type="button"
          size="icon-xs"
          variant={editor.isActive("orderedList") ? "default" : "ghost"}
          aria-label="Daftar bernomor"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <IconListNumbers className="size-3.5" />
        </Button>
        <Button
          type="button"
          size="icon-xs"
          variant={editor.isActive("link") ? "default" : "ghost"}
          aria-label="Tautan"
          onClick={addLink}
        >
          <IconLink className="size-3.5" />
        </Button>
      </div>

      <EditorContent
        editor={editor}
        className={cn(
          "prose prose-sm max-w-none px-3 py-2 text-sm outline-none [&_.ProseMirror]:outline-none",
          minHeightClass,
        )}
      />
    </div>
  );
}
