import { MindMapNode } from '../types';

interface ConnectionsProps {
  nodes: MindMapNode[];
  zoom: number;
}

export default function Connections({ nodes, zoom }: ConnectionsProps) {
  const nodeMap = new Map(nodes.map(n => [n.id, n]));

  const connections = nodes
    .filter(n => n.parentId !== null)
    .map(n => {
      const parent = nodeMap.get(n.parentId!);
      if (!parent) return null;
      return { from: parent, to: n };
    })
    .filter(Boolean) as { from: MindMapNode; to: MindMapNode }[];

  return (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ overflow: 'visible' }}
    >
      {connections.map(({ from, to }) => {
        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const cx1 = from.x + dx * 0.4;
        const cy1 = from.y;
        const cx2 = to.x - dx * 0.4;
        const cy2 = to.y;

        return (
          <path
            key={`${from.id}-${to.id}`}
            d={`M ${from.x} ${from.y} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${to.x} ${to.y}`}
            fill="none"
            stroke={to.color}
            strokeWidth={2.5 / zoom}
            strokeLinecap="round"
            opacity={0.6}
          />
        );
      })}
    </svg>
  );
}
