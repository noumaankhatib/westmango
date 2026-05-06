"use client";

import { useEffect, useRef, useState } from "react";

interface Props {
  name: string;
  defaultValue?: string;
  placeholder?: string;
}

const TOOLBAR: { cmd: string; label: string; title: string; arg?: string }[] = [
  { cmd: "bold", label: "B", title: "Bold (Ctrl+B)" },
  { cmd: "italic", label: "I", title: "Italic (Ctrl+I)" },
  { cmd: "underline", label: "U", title: "Underline (Ctrl+U)" },
  { cmd: "formatBlock", label: "H2", title: "Heading", arg: "h2" },
  { cmd: "formatBlock", label: "H3", title: "Subheading", arg: "h3" },
  { cmd: "formatBlock", label: "P", title: "Paragraph", arg: "p" },
  { cmd: "insertUnorderedList", label: "• List", title: "Bulleted list" },
  { cmd: "insertOrderedList", label: "1. List", title: "Numbered list" },
  { cmd: "removeFormat", label: "Clear", title: "Remove formatting" },
];

export default function RichTextEditor({ name, defaultValue = "", placeholder }: Props) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [html, setHtml] = useState(defaultValue);
  const [showHtml, setShowHtml] = useState(false);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== defaultValue) {
      editorRef.current.innerHTML = defaultValue;
    }
  }, [defaultValue]);

  function exec(cmd: string, arg?: string) {
    if (!editorRef.current) return;
    editorRef.current.focus();
    document.execCommand(cmd, false, arg);
    setHtml(editorRef.current.innerHTML);
  }

  function insertLink() {
    const url = window.prompt("Enter URL:", "https://");
    if (!url) return;
    exec("createLink", url);
  }

  function onInput() {
    if (!editorRef.current) return;
    setHtml(editorRef.current.innerHTML);
  }

  function onHtmlChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    setHtml(e.target.value);
    if (editorRef.current) editorRef.current.innerHTML = e.target.value;
  }

  return (
    <div className="rounded-xl border border-cream-200 bg-white overflow-hidden focus-within:ring-2 focus-within:ring-gold/30 focus-within:border-gold">
      <div className="flex flex-wrap items-center gap-1 px-2 py-1.5 border-b border-cream-200 bg-cream-50">
        {TOOLBAR.map((t) => (
          <button
            key={t.label}
            type="button"
            title={t.title}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => exec(t.cmd, t.arg)}
            className="px-2 py-1 text-xs font-semibold text-charcoal hover:bg-white rounded-md transition-colors"
          >
            {t.label}
          </button>
        ))}
        <button
          type="button"
          title="Insert link"
          onMouseDown={(e) => e.preventDefault()}
          onClick={insertLink}
          className="px-2 py-1 text-xs font-semibold text-charcoal hover:bg-white rounded-md transition-colors"
        >
          Link
        </button>
        <div className="ml-auto">
          <button
            type="button"
            onClick={() => setShowHtml((v) => !v)}
            className="px-2 py-1 text-xs font-medium text-charcoal/60 hover:text-charcoal hover:bg-white rounded-md transition-colors"
            title="Toggle HTML source"
          >
            {showHtml ? "Visual" : "HTML"}
          </button>
        </div>
      </div>

      {showHtml ? (
        <textarea
          value={html}
          onChange={onHtmlChange}
          rows={8}
          className="w-full px-3 py-2.5 text-sm font-mono text-charcoal bg-white focus:outline-none resize-y"
          placeholder={placeholder}
        />
      ) : (
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={onInput}
          data-placeholder={placeholder}
          className="rte-content max-w-none px-3 py-2.5 min-h-[160px] text-sm text-charcoal focus:outline-none [&:empty]:before:content-[attr(data-placeholder)] [&:empty]:before:text-charcoal/40 [&_h2]:text-base [&_h2]:font-semibold [&_h2]:mt-3 [&_h2]:mb-2 [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:mt-2 [&_h3]:mb-1 [&_p]:my-1.5 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-1.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-1.5 [&_a]:text-saffron [&_a]:underline [&_strong]:font-semibold"
        />
      )}

      <input type="hidden" name={name} value={html} />
    </div>
  );
}
