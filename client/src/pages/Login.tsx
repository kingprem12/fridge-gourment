import { useState } from "react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ChefHat, Loader2, Eye, EyeOff } from "lucide-react";
import { motion } from "framer-motion";

export default function Login() {
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login.mutate({ username, password });
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-primary rounded-full shadow-lg mb-4">
              <ChefHat size={40} className="text-primary-foreground" strokeWidth={2} />
            </div>
            <h1 className="text-5xl font-display text-primary">The Retro</h1>
            <span className="font-script text-3xl text-accent-foreground">Kitchen</span>
            <p className="text-muted-foreground font-serif italic mt-2">Welcome back, chef!</p>
          </div>

          <div className="bg-white rounded-2xl shadow-xl border-t-8 border-primary p-8 relative overflow-hidden">
            <div className="absolute inset-0 pointer-events-none opacity-[0.025] bg-[linear-gradient(0deg,transparent_23px,#000_24px)] bg-[length:100%_24px]" />
            <div className="relative z-10">
              <h2 className="text-2xl font-display font-bold text-primary text-center mb-6">Sign In</h2>

              {login.isError && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-sm text-destructive text-center font-medium"
                >
                  {login.error?.message}
                </motion.div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-1.5">
                  <Label className="font-bold uppercase tracking-wider text-xs text-muted-foreground">Username</Label>
                  <Input
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    placeholder="your_username"
                    required
                    autoComplete="username"
                    className="h-12 font-serif text-base bg-background border-2 focus-visible:ring-primary/30"
                    data-testid="input-username"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="font-bold uppercase tracking-wider text-xs text-muted-foreground">Password</Label>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                      autoComplete="current-password"
                      className="h-12 font-serif text-base bg-background border-2 focus-visible:ring-primary/30 pr-12"
                      data-testid="input-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={login.isPending}
                  className="w-full h-12 text-base font-bold uppercase tracking-widest bg-primary hover:bg-primary/90 shadow-md hover:shadow-lg transition-all"
                  data-testid="button-login"
                >
                  {login.isPending ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" /> Signing in...
                    </span>
                  ) : "Sign In"}
                </Button>
              </form>

              <div className="mt-6 text-center">
                <p className="text-sm text-muted-foreground font-serif">
                  New to the kitchen?{" "}
                  <Link href="/register" className="text-primary font-bold hover:underline">
                    Create an account
                  </Link>
                </p>
              </div>
            </div>
          </div>

          <p className="text-center text-xs text-muted-foreground mt-6 font-serif italic">
            "Good food is the foundation of genuine happiness."
          </p>
        </motion.div>
      </div>
    </div>
  );
}
