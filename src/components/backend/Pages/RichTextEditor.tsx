"use client";

import { CKEditor } from "@ckeditor/ckeditor5-react";
import {
  Autoformat,
  BlockQuote,
  Bold,
  ClassicEditor,
  Essentials,
  FindAndReplace,
  Fullscreen,
  Heading,
  Indent,
  IndentBlock,
  Italic,
  Link,
  List,
  Paragraph,
  PasteFromOffice,
  RemoveFormat,
  SelectAll,
  ShowBlocks,
  SourceEditing,
  SpecialCharacters,
  SpecialCharactersEssentials,
  Strikethrough,
  Underline,
  Undo,
} from "ckeditor5";

interface RichTextEditorProps {
  value?: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export default function RichTextEditor({ value = "", onChange, disabled }: RichTextEditorProps) {
  return (
    <div className="cms-rich-text-editor">
      <CKEditor
        editor={ClassicEditor}
        disabled={disabled}
        data={value}
        config={{
          licenseKey: "GPL",
          plugins: [
            Autoformat,
            BlockQuote,
            Bold,
            Essentials,
            FindAndReplace,
            Fullscreen,
            Heading,
            Indent,
            IndentBlock,
            Italic,
            Link,
            List,
            Paragraph,
            PasteFromOffice,
            RemoveFormat,
            SelectAll,
            ShowBlocks,
            SourceEditing,
            SpecialCharacters,
            SpecialCharactersEssentials,
            Strikethrough,
            Underline,
            Undo,
          ],
          toolbar: {
            items: [
              "undo", "redo", "|",
              "findAndReplace", "selectAll", "|",
              "heading", "|",
              "bold", "italic", "underline", "strikethrough", "removeFormat", "|",
              "link", "specialCharacters", "blockQuote", "|",
              "bulletedList", "numberedList", "outdent", "indent", "|",
              "showBlocks", "sourceEditing", "fullscreen",
            ],
            shouldNotGroupWhenFull: false,
          },
          heading: {
            options: [
              { model: "paragraph", title: "Paragraph", class: "ck-heading_paragraph" },
              { model: "heading2", view: "h2", title: "Heading 2", class: "ck-heading_heading2" },
              { model: "heading3", view: "h3", title: "Heading 3", class: "ck-heading_heading3" },
              { model: "heading4", view: "h4", title: "Heading 4", class: "ck-heading_heading4" },
            ],
          },
          link: {
            addTargetToExternalLinks: true,
            defaultProtocol: "https://",
          },
        }}
        onChange={(_event, editor) => onChange(editor.getData())}
      />
    </div>
  );
}
