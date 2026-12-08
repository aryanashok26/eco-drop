export function DropletSpinner({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-8">
      <div className="relative flex h-14 w-14 items-center justify-center">
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-[#E5F4E8] border-t-[#208B52]" />
        <svg
          viewBox="0 0 64 64"
          fill="none"
          className="animate-droplet-pulse h-8 w-8"
          aria-hidden="true"
        >
          <path
            d="M32 8C32 8 15 26.8 15 38.4C15 47.6 22.6 54 32 54C41.4 54 49 47.6 49 38.4C49 26.8 32 8 32 8Z"
            fill="#208B52"
          />
          <path
            d="M38.5 28.5C32.5 28.8 27.6 33.4 27.4 39.4C27.3 40.6 27.5 41.7 27.9 42.7C33.6 42 38.5 37.2 38.8 31C38.9 30.1 38.8 29.3 38.5 28.5Z"
            fill="#E5F4E8"
          />
        </svg>
      </div>
      {label && <p className="text-sm font-medium text-[#17251D]/70">{label}</p>}
    </div>
  );
}
