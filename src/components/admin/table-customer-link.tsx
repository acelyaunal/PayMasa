"use client";

import { useEffect, useRef, useState } from "react";

type TableCustomerLinkProps = {
  labels: {
    copied: string;
    copy: string;
  };
  path: string;
};

export function TableCustomerLink({ labels, path }: TableCustomerLinkProps) {
  const [copied, setCopied] = useState(false);
  const linkRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (linkRef.current) {
      linkRef.current.textContent = `${window.location.origin}${path}`;
    }
  }, [path]);

  async function copyUrl() {
    const url = `${window.location.origin}${path}`;

    await navigator.clipboard.writeText(url);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <code
        className="min-w-0 flex-1 truncate rounded-md bg-neutral-100 px-2 py-1 text-xs font-medium text-neutral-700"
        ref={linkRef}
      >
        {path}
      </code>
      <div className="flex items-center gap-2">
        <button
          className="h-8 rounded-md border border-neutral-200 bg-white px-3 text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
          onClick={copyUrl}
          type="button"
        >
          {labels.copy}
        </button>
        {copied ? (
          <span className="text-xs font-medium text-emerald-700">
            {labels.copied}
          </span>
        ) : null}
      </div>
    </div>
  );
}
