"use client";

import { QRCodeSVG } from "qrcode.react";
import { useEffect, useRef, useState } from "react";

type TableQrProps = {
  labels: {
    close: string;
    qrShow: string;
    qrTitle: string;
    unnamedTable: string;
  };
  tableName?: string;
  url: string;
};

export function TableQr({ labels, tableName, url }: TableQrProps) {
  const [isOpen, setIsOpen] = useState(false);
  const linkRef = useRef<HTMLElement>(null);
  const fullUrl =
    typeof window === "undefined" ? url : `${window.location.origin}${url}`;

  useEffect(() => {
    if (isOpen && linkRef.current) {
      linkRef.current.textContent = `${window.location.origin}${url}`;
    }
  }, [isOpen, url]);

  return (
    <>
      <button
        className="h-8 rounded-md border border-neutral-200 bg-white px-3 text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
        onClick={() => setIsOpen(true)}
        type="button"
      >
        {labels.qrShow}
      </button>

      {isOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-sm rounded-lg bg-white p-5 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-neutral-500">
                  {labels.qrTitle}
                </p>
                <h2 className="mt-1 text-xl font-semibold text-neutral-950">
                  {tableName ?? labels.unnamedTable}
                </h2>
              </div>
              <button
                className="rounded-md border border-neutral-200 px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
                onClick={() => setIsOpen(false)}
                type="button"
              >
                {labels.close}
              </button>
            </div>

            <div className="mt-5 flex justify-center rounded-lg border border-neutral-200 bg-white p-4">
              <QRCodeSVG value={fullUrl} size={220} />
            </div>

            <code
              className="mt-4 block truncate rounded-md bg-neutral-100 px-3 py-2 text-xs font-medium text-neutral-700"
              ref={linkRef}
            >
              {url}
            </code>
          </div>
        </div>
      ) : null}
    </>
  );
}
