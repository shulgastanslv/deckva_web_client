"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

const prints = [
  { angle: -9, y: "8%" },
  { angle: -3, y: "-6%" },
  { angle: 3, y: "-6%" },
  { angle: 9, y: "8%" },
];

export function CarouselPrints({
  slides,
  alt,
  className,
}: {
  slides: string[];
  alt: string;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <div
      role="img"
      aria-label={alt}
      className={cn("flex w-full items-center justify-center", className)}
    >
      {slides.map((src, index) => {
        const { angle, y } = prints[index];
        return (
          <motion.div
            key={src}
            initial={reduceMotion ? false : { rotate: 0, x: `${-angle * 7}%`, y: "0%" }}
            whileInView={{ rotate: angle, x: "0%", y }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: reduceMotion ? 0 : 0.75, ease: [0.18, 1, 0.36, 1] }}
            className="-mx-[5.5%] w-[30%]"
          >
            <Image
              src={src}
              alt=""
              width={320}
              height={400}
              sizes="(max-width: 768px) 28vw, 212px"
              className="h-auto w-full rounded-[5%] drop-shadow-xl"
            />
          </motion.div>
        );
      })}
    </div>
  );
}
