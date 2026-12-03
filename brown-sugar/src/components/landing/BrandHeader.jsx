import Image from "next/image";
import { PinIcon } from "./Icons";

export default function BrandHeader() {
  return (
    <header className="brand">
      <h1 className="brand__logo">
        <Image
          src="/media/logo-brown-sugar-gold.png"
          alt="Brown Sugar Restaurant"
          width={1341}
          height={579}
          loading="eager"
          fetchPriority="high"
          sizes="(max-width: 600px) 46vw, 210px"
        />
      </h1>
      <p className="brand__location" dir="ltr">
        <PinIcon width={15} height={15} />
        <span>BOUMHEL</span>
      </p>
    </header>
  );
}