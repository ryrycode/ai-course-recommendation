import Image from "next/image";

export default function HeaderCloud() {
  return (
    <div className="absolute top-0 left-0 w-full z-20 pointer-events-none">
      <Image
        src="/HCloud.png"
        alt=""
        width={1920}
        height={300}
        priority
        className="w-full h-auto"
      />
    </div>
  );
}