import { useRef } from 'react';
import { Textarea } from '@/components/ui/textarea';

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
}

export function MarkdownEditor({ value, onChange }: MarkdownEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const textarea = textareaRef.current;
      if (!textarea) return;

      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const text = textarea.value;

      if (e.shiftKey) {
        // Shift+Tab: 들여쓰기 제거
        const lineStart = text.lastIndexOf('\n', start - 1) + 1;
        const line = text.substring(lineStart, start);
        if (line.startsWith('  ')) {
          const newText = text.substring(0, lineStart) + text.substring(lineStart).replace(/^  /, '');
          onChange(newText);
          setTimeout(() => {
            textarea.selectionStart = textarea.selectionEnd = start - 2;
          }, 0);
        }
      } else {
        // Tab: 들여쓰기 추가
        const newText = text.substring(0, start) + '  ' + text.substring(end);
        onChange(newText);
        setTimeout(() => {
          textarea.selectionStart = textarea.selectionEnd = start + 2;
        }, 0);
      }
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 bg-slate-800 text-white">
        <h2 className="text-lg font-semibold">📝 마크다운 에디터</h2>
      </div>
      <Textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="마크다운을 입력하세요...

예시:
# 중심 아이디어

## 주요 주제 1
- 세부 항목 1
- 세부 항목 2

## 주요 주제 2
일반 텍스트 문단도 지원됩니다.

### 하위 주제
- [링크 예시](https://example.com)
- ![이미지](https://via.placeholder.com/150)

## 코드 예시
\`\`\`javascript
console.log('Hello World');
\`\`\`

## 테이블 예시
| 항목 | 설명 |
|------|------|
| A    | 설명A |
| B    | 설명B |
"
        className="flex-1 resize-none border-0 rounded-none font-mono text-sm"
        style={{ minHeight: '100%' }}
      />
    </div>
  );
}
