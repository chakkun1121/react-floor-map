import React from "react";
import Markdown from "react-markdown";
import { Description } from "../lib/react-floor-map/types/map";

interface Props {
  description?: Description;
  disableLinks?: boolean;
  className?: string;
  onInternalLinkClick?: (id: string) => void;
}

export const DescriptionRenderer: React.FC<Props> = ({
  description,
  disableLinks,
  className,
  onInternalLinkClick,
}) => {
  if (!description) return null;

  const content =
    typeof description === "string" ? description : description.content;
  const isMarkdown = typeof description === "object" && description.isMarkdown;

  if (!isMarkdown) {
    return <div className={className}>{content}</div>;
  }

  return (
    <div className={`markdown-body ${className || ""}`}>
      <Markdown
        components={{
          a: ({ node, ...props }) => {
            if (disableLinks) return <span>{props.children}</span>;

            const href = props.href || "";
            if (href.startsWith("#")) {
              const id = href.substring(1);
              return (
                <button
                  onClick={e => {
                    e.preventDefault();
                    if (onInternalLinkClick) onInternalLinkClick(id);
                  }}
                  className="text-blue-600 hover:underline cursor-pointer bg-transparent border-none p-0 font-[inherit] inline">
                  {props.children}
                </button>
              );
            }

            return (
              <a
                {...props}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline inline-flex items-center gap-0.5">
                {props.children}
              </a>
            );
          },
        }}>
        {content}
      </Markdown>
    </div>
  );
};
