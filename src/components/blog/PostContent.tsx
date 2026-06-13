interface Props { html: string }

export default function PostContent({ html }: Props) {
  return (
    <div
      className="
        prose prose-base sm:prose-lg max-w-none

        prose-headings:font-bold prose-headings:scroll-mt-24 prose-headings:leading-snug
        prose-headings:text-gray-900

        prose-h2:text-2xl sm:prose-h2:text-3xl prose-h2:mt-10 prose-h2:mb-4
        prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-3

        prose-p:text-gray-700 prose-p:leading-relaxed prose-p:my-5

        prose-a:text-red-600 hover:prose-a:text-red-700 prose-a:font-medium
        prose-a:no-underline hover:prose-a:underline prose-a:underline-offset-2

        prose-strong:text-gray-900 prose-strong:font-semibold
        prose-em:text-gray-600

        prose-ul:text-gray-700 prose-ol:text-gray-700 prose-li:text-gray-700
        prose-li:my-1.5 prose-ul:my-5 prose-ol:my-5

        prose-blockquote:border-l-4 prose-blockquote:border-red-400
        prose-blockquote:bg-red-50 prose-blockquote:not-italic
        prose-blockquote:text-gray-600 prose-blockquote:rounded-r-xl
        prose-blockquote:py-1 prose-blockquote:my-7

        prose-code:text-red-700 prose-code:bg-red-50
        prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md
        prose-code:text-[0.85em] prose-code:font-mono
        prose-code:before:content-none prose-code:after:content-none

        prose-pre:bg-gray-950 prose-pre:text-gray-100
        prose-pre:rounded-xl prose-pre:shadow-md
        prose-pre:overflow-x-auto prose-pre:text-sm

        prose-img:rounded-2xl prose-img:shadow-lg prose-img:w-full prose-img:my-8

        prose-hr:border-gray-200 prose-hr:my-10

        prose-table:block prose-table:w-full prose-table:overflow-x-auto prose-table:text-sm
        prose-th:text-gray-900 prose-th:bg-gray-50 prose-th:font-semibold
        prose-td:text-gray-700

        [&_pre]:!whitespace-pre [&_pre]:scrollbar-thin
        [&_table]:block [&_table]:overflow-x-auto [&_table]:max-w-full
        [&_blockquote_p]:my-0
        [&_iframe]:w-full [&_iframe]:rounded-xl [&_iframe]:my-6 [&_iframe]:aspect-video
        [&_iframe]:border-0
      "
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
