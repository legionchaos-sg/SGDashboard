import { cn } from "@/lib/utils"

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "animate-shimmer bg-[linear-gradient(110deg,#ececec,45%,#f5f5f5,55%,#ececec)] bg-[length:200%_100%] rounded-xl dark:bg-[linear-gradient(110deg,#1e1e1e,45%,#2d2d2d,55%,#1e1e1e)]",
        className
      )}
      {...props}
    />
  )
}

export { Skeleton }
