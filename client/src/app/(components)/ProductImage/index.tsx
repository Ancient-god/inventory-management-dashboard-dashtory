import { Package } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

type ProductImageProps = {
  name: string;
  size: number;
  className?: string;
};

export default function ProductImage({ name, size, className }: ProductImageProps) {
  const [failed, setFailed] = useState(false);
  const key = encodeURIComponent(name.toLowerCase().replace(/\s+/g, "-")) + ".png";
  if (failed) {
    return (
      <div className={`flex items-center justify-center rounded-lg bg-gray-100 text-gray-500 ${className ?? ""}`}
        style={{ width: size, height: size }} role="img" aria-label={`No image available for ${name}`}>
        <Package aria-hidden="true" />
      </div>
    );
  }
  return (
    <Image
      src={`https://prathvilolu.s3.ap-south-1.amazonaws.com/${key}`}
      alt={name}
      width={size}
      height={size}
      style={{ width: size, height: size, objectFit: "contain" }}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}
