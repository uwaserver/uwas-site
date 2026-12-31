import Markdown, { defaultUrlTransform } from "react-markdown";
import remarkGfm from "remark-gfm";

export function ReleaseMarkdown({
  markdown,
  baseUrl,
}: {
  markdown: string;
  baseUrl: string;
}) {
  return (
    <div className="release-markdown">
      <Markdown
        remarkPlugins={[remarkGfm]}
        skipHtml
        disallowedElements={["img"]}
        urlTransform={(url) => {
          const safe = defaultUrlTransform(url);
          if (!safe) return "";
          try {
            return new URL(safe, baseUrl).href;
          } catch {
            return "";
          }
        }}
        components={{
          h1: ({ children }) => <h3>{children}</h3>,
          h2: ({ children }) => <h3>{children}</h3>,
          a: ({ children, href }) => (
            <a href={href} target="_blank" rel="noreferrer">{children}</a>
          ),
        }}
      >
        {markdown}
      </Markdown>
    </div>
  );
}
