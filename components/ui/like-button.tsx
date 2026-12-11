"use client"

import React, { useState } from "react"
import { AnimationSequence, useAnimate } from "motion/react"

import { cn } from "@/lib/utils"

interface IconProps {
  className?: string
}

const Icon: React.FC<IconProps> = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 512 512"
    className={cn("h-4 w-4", className)}
    fill="currentColor"
  >
    <path d="M47.6 300.4L228.3 469.1c7.5 7 17.4 10.9 27.7 10.9s20.2-3.9 27.7-10.9L464.4 300.4c30.4-28.3 47.6-68 47.6-109.5v-5.8c0-69.9-50.5-129.5-119.4-141C347 36.5 300.6 51.4 268 84L256 96 244 84c-32.6-32.6-79-47.5-124.6-39.9C50.5 55.6 0 115.2 0 185.1v5.8c0 41.5 17.2 81.2 47.6 109.5z" />
  </svg>
)

interface LikeButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onClick"> {
  className?: string
  children?: React.ReactNode
  iconCount?: number
  /** Card row: 20px tall, same as the author line. */
  dense?: boolean
  /** When set, the heart follows this value instead of internal state. */
  liked?: boolean
  onLikedChange?: (liked: boolean) => void
  onClick?: React.MouseEventHandler<HTMLButtonElement>
}

export function LikeButton({
  className,
  children,
  iconCount = 20,
  dense = false,
  liked: likedProp,
  onLikedChange,
  onClick,
  ...props
}: LikeButtonProps) {
  const [scope, animate] = useAnimate()
  const [likedState, setLikedState] = useState(false)
  const liked = likedProp ?? likedState

  const randomNumber = (min: number, max: number): number =>
    Math.floor(Math.random() * (max - min + 1) + min)

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    const next = !liked
    if (likedProp === undefined) setLikedState(next)
    onLikedChange?.(next)
    onClick?.(event)

    const icons = Array.from({ length: iconCount })
    const iconsAnimation = icons.map((_, index) => [
      `.icon-${index}`,
      {
        x: randomNumber(-100, 100),
        y: randomNumber(-100, 100),
        opacity: [1, 0],
        scale: [randomNumber(1, 1.5), 0],
      },
      {
        duration: 0.7,
        at: "<",
      },
    ])

    const iconsReset = icons.map((_, index) => [
      `.icon-${index}`,
      {
        x: 0,
        y: 0,
      },
      {
        duration: 0.000001,
      },
    ])

    if (!liked) {
      animate([...iconsReset, ...iconsAnimation] as AnimationSequence)
    }
  }

  return (
    <div ref={scope} className="relative inline-flex w-max shrink-0">
      <button
        type="button"
        onClick={handleClick}
        aria-pressed={liked}
        className={cn(
          "relative inline-flex w-max shrink-0 cursor-pointer items-center justify-center rounded-md font-normal whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
          dense
            ? "h-5 gap-1 px-0 text-[12px] leading-5 [&_svg]:size-3.5"
            : "h-10 gap-2 bg-neutral-100 px-3.5 text-[13px] hover:bg-neutral-100/90 dark:bg-neutral-900 dark:hover:bg-neutral-900/90 [&_svg]:size-4",
          liked
            ? "text-black dark:text-white"
            : "text-black/70 dark:text-white/70",
          className,
        )}
        {...props}
      >
        <Icon
          className={
            liked ? "text-red-500" : "text-neutral-400 dark:text-neutral-500"
          }
        />
        {children}
        <span aria-hidden className="pointer-events-none absolute inset-0">
          {Array.from({ length: iconCount }).map((_, index) => (
            <Icon
              key={index}
              className={`absolute top-1/2 left-1/2 text-red-500 opacity-0 icon-${index}`}
            />
          ))}
        </span>
      </button>
    </div>
  )
}
