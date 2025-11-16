import { useState, useEffect } from 'react';
import { MarkdownParser, MindMapNode } from '@/lib/markdownParser';
import { MarkdownEditor } from '@/components/MarkdownEditor';
import { MindmapCanvas } from '@/components/MindmapCanvas';
import { SettingsPanel } from '@/components/SettingsPanel';

const SAMPLE_MARKDOWN = `# 프로젝트 기획

## 목표
프로젝트의 핵심 목표를 정의합니다.

- 사용자 경험 개선
- 성능 최적화
- 기능 확장

## 기술 스택

### 프론트엔드
- React
- TypeScript
- Tailwind CSS

### 백엔드
- Node.js
- Express
- MongoDB

## 일정

| 단계 | 기간 | 담당자 |
|------|------|--------|
| 기획 | 1주 | PM팀 |
| 개발 | 4주 | 개발팀 |
| 테스트 | 1주 | QA팀 |

## 참고 링크
- [프로젝트 문서](https://example.com/docs)
- [디자인 가이드](https://example.com/design)

\`\`\`javascript
// 샘플 코드
function hello() {
  console.log("Hello, MindMap!");
}
\`\`\`
`;

function App() {
  const [markdown, setMarkdown] = useState(SAMPLE_MARKDOWN);
  const [tree, setTree] = useState<MindMapNode | null>(null);
  const [settings, setSettings] = useState({
    layoutType: 'radial' as const,
    lineStyle: 'curved' as const,
    lineWidth: 2,
    colorTheme: 'default',
    nodeStyle: 'rounded' as const,
    nodeSpacing: 150,
    fontSize: 14,
    showGrid: true,
    showShadow: true,
    bgColor: '#ffffff',
    gridColor: '#e0e0e0',
    nodeColor: '#3498db',
    textColor: '#2c3e50',
    lineColor: '#95a5a6',
  });

  const parser = new MarkdownParser();

  useEffect(() => {
    const parsed = parser.parse(markdown);
    setTree(parsed);
  }, [markdown]);

  return (
    <div className="flex h-screen overflow-hidden bg-gray-100">
      {/* 마크다운 에디터 */}
      <div className="w-96 flex-shrink-0 border-r shadow-lg">
        <MarkdownEditor value={markdown} onChange={setMarkdown} />
      </div>

      {/* 마인드맵 시각화 */}
      <div className="flex-1 min-w-0">
        <MindmapCanvas tree={tree} settings={settings} />
      </div>

      {/* 설정 패널 */}
      <div className="w-80 flex-shrink-0 shadow-lg">
        <SettingsPanel settings={settings} onSettingsChange={setSettings} />
      </div>
    </div>
  );
}

export default App;
