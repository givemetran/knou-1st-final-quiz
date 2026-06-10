import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'

interface Props {
  content: string
  title: string
}

export default function SummaryViewer({ content, title }: Props) {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6 pb-3 border-b border-gray-200 dark:border-gray-700">
        {title}
      </h1>
      <div className="prose prose-sm max-w-none dark:prose-invert
        prose-headings:font-bold prose-headings:text-gray-900 dark:prose-headings:text-gray-100
        prose-p:text-gray-700 dark:prose-p:text-gray-300
        prose-code:bg-gray-100 dark:prose-code:bg-gray-800 prose-code:rounded prose-code:px-1
        prose-pre:bg-gray-100 dark:prose-pre:bg-gray-800
        prose-table:text-sm
        prose-th:bg-gray-100 dark:prose-th:bg-gray-700
        prose-img:rounded-lg prose-img:shadow-sm">
        <ReactMarkdown
          remarkPlugins={[remarkGfm, remarkMath]}
          rehypePlugins={[rehypeKatex]}
        >
          {content}
        </ReactMarkdown>
      </div>
    </div>
  )
}
