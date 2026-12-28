"use client";

import { Package } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

export default function ProductImage({ name, size = 96 }: { name: string; size?: number }) {
  const [failed, setFailed] = useState(false);
  const base = process.env.NEXT_PUBLIC_PRODUCT_IMAGE_BASE_URL?.replace(/\/$/, "");
  return (
    <div className="flex shrink-0 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 overflow-hidden" style={{ width: size, height: size }}>
      {base && !failed ? (
        <Image unoptimized src={base + "/" + encodeURIComponent(name.toLowerCase().replace(/\s+/g, "-")) + ".png"}
          alt={name} width={size} height={size} onError={() => setFailed(true)} className="h-full w-full object-contain" />
      ) : <Package aria-hidden="true" className="text-slate-400" size={Math.round(size / 2.5)} />}
    </div>
  );
}
