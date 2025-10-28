
import React, { useEffect, useRef, useId } from 'react';

// @ts-ignore
const mermaid = window.mermaid;

interface MermaidDiagramProps {
  code: string;
}

const MermaidDiagram: React.FC<MermaidDiagramProps> = ({ code }) => {
  const ref = useRef<HTMLDivElement>(null);
  const id = `mermaid-diagram-${useId()}`;

  useEffect(() => {
    if (ref.current && code) {
      try {
        mermaid.render(id, code, (svgCode: string) => {
          if(ref.current) {
            ref.current.innerHTML = svgCode;
          }
        });
      } catch (e) {
        console.error("Mermaid render error:", e);
        if (ref.current) {
          ref.current.innerHTML = 'Error rendering diagram.';
        }
      }
    }
  }, [code, id]);

  if (!code) {
    return null;
  }

  return <div ref={ref} key={code}></div>;
};

export default MermaidDiagram;
