export default function TypingIndicator() {
  return (
    <div className="flex items-center gap-2">
      <div className="size-8 rounded-full bg-gradient-to-br from-violet-500 to-teal-500 flex-shrink-0" />
      <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl rounded-bl-sm px-4 py-3">
        <span className="inline-flex gap-1 items-center">
          <span className="size-2 rounded-full bg-gray-400 animate-bounce [animation-delay:0ms]" />
          <span className="size-2 rounded-full bg-gray-400 animate-bounce [animation-delay:150ms]" />
          <span className="size-2 rounded-full bg-gray-400 animate-bounce [animation-delay:300ms]" />
        </span>
      </div>
    </div>
  );
}