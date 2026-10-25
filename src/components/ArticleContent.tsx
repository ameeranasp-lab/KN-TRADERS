import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

/** Explicit utilities retain the existing article design without a typography plugin. */
export default function ArticleContent({ content }: { content: string }) {
  return (
    <div className="max-w-none text-base md:text-lg text-muted-foreground leading-relaxed
      [&_h2]:text-foreground [&_h2]:font-bold [&_h2]:text-2xl [&_h2]:mt-8 [&_h2]:mb-4 [&_h2]:leading-tight
      [&_h3]:text-foreground [&_h3]:font-bold [&_h3]:text-xl [&_h3]:mt-6 [&_h3]:mb-3 [&_h3]:leading-snug
      [&_p]:my-4 [&_strong]:text-foreground [&_strong]:font-semibold
      [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-6 [&_ol]:pl-6 [&_ul]:my-4 [&_ol]:my-4 [&_li]:my-2
      [&_a]:text-primary [&_a]:font-medium hover:[&_a]:underline [&_a]:underline-offset-4
      [&_table]:w-full [&_table]:border-collapse [&_table]:border [&_table]:border-border [&_table]:text-sm md:[&_table]:text-base
      [&_th]:bg-muted [&_th]:text-foreground [&_th]:p-3 [&_th]:text-left [&_th]:font-semibold
      [&_td]:p-3 [&_td]:border-t [&_td]:border-border [&_td]:align-top">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ table: ({ children }) => <div className="overflow-x-auto my-6"><table>{children}</table></div> }}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
