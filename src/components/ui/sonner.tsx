import { Toaster as Sonner, toast } from "sonner"
import { useThemeContext } from "@/components/ThemeProvider"

type ToasterProps = React.ComponentProps<typeof Sonner>

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme } = useThemeContext()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      position="top-right"
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:text-foreground group-[.toaster]:bg-[var(--glass-bg)] group-[.toaster]:backdrop-blur-[30px] group-[.toaster]:saturate-[200%] group-[.toaster]:[-webkit-backdrop-filter:blur(30px)_saturate(200%)] group-[.toaster]:border group-[.toaster]:border-[var(--glass-border)] group-[.toaster]:shadow-[var(--glass-shadow)] group-[.toaster]:rounded-xl",
          description: "group-[.toast]:text-muted-foreground opacity-90",
          actionButton:
            "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground group-[.toast]:border-0 group-[.toast]:rounded-lg group-[.toast]:px-3 group-[.toast]:py-1.5 group-[.toast]:font-medium",
          cancelButton:
            "group-[.toast]:bg-muted/50 group-[.toast]:text-muted-foreground group-[.toast]:border-0 group-[.toast]:rounded-lg group-[.toast]:px-3 group-[.toast]:py-1.5",
          success: "group-[.toaster]:border-primary/30",
          error: "group-[.toaster]:border-destructive/30", 
          warning: "group-[.toaster]:border-amber-500/30",
          info: "group-[.toaster]:border-blue-500/30",
        },
        duration: 4000,
      }}
      {...props}
    />
  )
}

export { Toaster, toast }
