import { Button } from "@/components/ui/button";
import { Bell, Heart, Loader2, Shield } from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function AuthScreen() {
  const { login, isLoggingIn } = useInternetIdentity();

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#EBF3FD] via-white to-[#FFF4EC] flex flex-col items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-[380px] flex flex-col items-center"
      >
        {/* Logo */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="mb-8 relative"
        >
          <div className="w-24 h-24 rounded-[28px] bg-primary flex items-center justify-center shadow-card mb-4 mx-auto">
            <span className="text-4xl">🏠</span>
          </div>
          <h1 className="font-display text-3xl font-bold text-center text-foreground">
            Family<span className="text-primary">Gether</span>
          </h1>
          <p className="text-center text-muted-foreground font-body mt-2 text-base">
            Stay Connected with Your Family
          </p>
        </motion.div>

        {/* Feature highlights */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="w-full space-y-3 mb-10"
        >
          {[
            {
              icon: Heart,
              text: "Daily check-ins & family status",
              color: "text-rose-500",
            },
            {
              icon: Bell,
              text: "Shared tasks, events & reminders",
              color: "text-accent",
            },
            {
              icon: Shield,
              text: "Private & secure family space",
              color: "text-primary",
            },
          ].map(({ icon: Icon, text, color }) => (
            <div
              key={text}
              className="flex items-center gap-3 bg-white rounded-xl px-4 py-3 shadow-xs border border-border"
            >
              <Icon size={20} className={color} />
              <span className="font-body text-sm text-foreground">{text}</span>
            </div>
          ))}
        </motion.div>

        {/* Sign in button */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.4 }}
          className="w-full"
        >
          <Button
            onClick={() => login()}
            disabled={isLoggingIn}
            className="w-full h-14 rounded-2xl text-base font-body font-semibold bg-primary hover:bg-primary/90 text-primary-foreground shadow-card"
          >
            {isLoggingIn ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Signing in…
              </>
            ) : (
              "Sign In to FamilyGether"
            )}
          </Button>
          <p className="text-center text-xs text-muted-foreground font-body mt-3">
            Secured by Internet Identity · No password needed
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
}
