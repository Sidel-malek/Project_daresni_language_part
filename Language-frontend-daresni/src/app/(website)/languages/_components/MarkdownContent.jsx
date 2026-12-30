import Markdown from "react-markdown";

export default function MarkdownContent({ step }) {
  return (
    <article>
      <h1 className="text-4xl font-bold mb-6">{step?.title}</h1>
      <Markdown
        components={{
          h2: Heading2,
        }}
        className="space-y-3 leading-7 [&_strong]:[unicode-bidi:isolate] [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-6 [&_ol]:pl-6 [&_blockquote]:border-l-4 [&_blockquote]:border-primary [&_blockquote]:pl-4 [&_blockquote]:text-gray-600"
      >
        {step?.content}
      </Markdown>
    </article>
  );
}

const Heading2 = (props) => {
  return <h2 className="text-3xl">{props.children}</h2>;
};
