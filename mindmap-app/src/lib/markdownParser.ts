export interface MindMapNode {
  id: number;
  type: 'root' | 'header' | 'list' | 'text' | 'code' | 'table' | 'link' | 'image';
  text: string;
  level?: number;
  indent?: number;
  language?: string;
  rows?: string[][];
  url?: string;
  alt?: string;
  children: MindMapNode[];
  content: MindMapNode[];
}

export class MarkdownParser {
  parse(markdown: string): MindMapNode {
    const lines = markdown.split('\n');
    const nodes: MindMapNode[] = [];
    let currentNode: MindMapNode | null = null;
    let nodeId = 0;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (!line.trim()) continue;

      // 헤더 파싱
      const headerMatch = line.match(/^(#{1,6})\s+(.+)$/);
      if (headerMatch) {
        const level = headerMatch[1].length;
        const text = headerMatch[2];
        const node: MindMapNode = {
          id: nodeId++,
          type: 'header',
          level: level,
          text: text,
          children: [],
          content: []
        };
        nodes.push(node);
        currentNode = node;
        continue;
      }

      // 리스트 파싱
      const listMatch = line.match(/^(\s*)[-*+]\s+(.+)$/);
      if (listMatch) {
        const indent = listMatch[1].length;
        const text = listMatch[2];

        // 링크 추출
        const linkMatch = text.match(/\[([^\]]+)\]\(([^)]+)\)/);
        // 이미지 추출
        const imageMatch = text.match(/!\[([^\]]*)\]\(([^)]+)\)/);

        let node: MindMapNode;

        if (imageMatch) {
          node = {
            id: nodeId++,
            type: 'image',
            text: imageMatch[1] || 'Image',
            url: imageMatch[2],
            alt: imageMatch[1],
            indent: indent,
            children: [],
            content: []
          };
        } else if (linkMatch) {
          node = {
            id: nodeId++,
            type: 'link',
            text: linkMatch[1],
            url: linkMatch[2],
            indent: indent,
            children: [],
            content: []
          };
        } else {
          node = {
            id: nodeId++,
            type: 'list',
            indent: indent,
            text: text,
            children: [],
            content: []
          };
        }

        if (currentNode) {
          currentNode.children.push(node);
        } else {
          nodes.push(node);
        }
        continue;
      }

      // 코드 블록 파싱
      if (line.startsWith('```')) {
        const language = line.substring(3).trim();
        let codeContent = '';
        i++;
        while (i < lines.length && !lines[i].startsWith('```')) {
          codeContent += lines[i] + '\n';
          i++;
        }

        const node: MindMapNode = {
          id: nodeId++,
          type: 'code',
          language: language || 'text',
          text: codeContent.trim(),
          children: [],
          content: []
        };

        if (currentNode) {
          currentNode.content.push(node);
        } else {
          nodes.push(node);
        }
        continue;
      }

      // 테이블 파싱
      if (line.includes('|')) {
        const tableRows = [line];
        i++;
        while (i < lines.length && lines[i].includes('|')) {
          tableRows.push(lines[i]);
          i++;
        }
        i--;

        const node: MindMapNode = {
          id: nodeId++,
          type: 'table',
          text: tableRows.join('\n'),
          rows: tableRows.map(row =>
            row.split('|').map(cell => cell.trim()).filter(cell => cell)
          ),
          children: [],
          content: []
        };

        if (currentNode) {
          currentNode.content.push(node);
        } else {
          nodes.push(node);
        }
        continue;
      }

      // 일반 텍스트
      if (line.trim()) {
        const node: MindMapNode = {
          id: nodeId++,
          type: 'text',
          text: line.trim(),
          children: [],
          content: []
        };

        if (currentNode) {
          currentNode.content.push(node);
        } else {
          nodes.push(node);
        }
      }
    }

    return this.buildTree(nodes);
  }

  private buildTree(nodes: MindMapNode[]): MindMapNode {
    if (nodes.length === 0) {
      return {
        id: -1,
        type: 'root',
        text: '마인드맵',
        level: 0,
        children: [],
        content: []
      };
    }

    const root: MindMapNode = {
      id: -1,
      type: 'root',
      text: '마인드맵',
      level: 0,
      children: [],
      content: []
    };

    const stack: MindMapNode[] = [root];

    for (const node of nodes) {
      if (node.type === 'header') {
        while (stack.length > 1 && stack[stack.length - 1].level! >= node.level!) {
          stack.pop();
        }
        stack[stack.length - 1].children.push(node);
        stack.push(node);
      } else {
        stack[stack.length - 1].children.push(node);
      }
    }

    return root;
  }
}
