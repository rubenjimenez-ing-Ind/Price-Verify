import Image from 'next/image';

interface MarcaPriceVerifyProps {
  tamano?: number;
  className?: string;
  alt?: string;
}

export function MarcaPriceVerify({
  tamano = 44,
  className = '',
  alt = 'PriceVerify',
}: MarcaPriceVerifyProps) {
  return (
    <Image
      src="/logo-priceverify.svg"
      alt={alt}
      width={tamano}
      height={tamano}
      className={className}
    />
  );
}
