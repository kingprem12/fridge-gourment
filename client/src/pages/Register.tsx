import { useState } from "react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ChefHat, Loader2, Eye, EyeOff } from "lucide-react";
import { motion } from "framer-motion";

export default function Register() {
  const { register } = useAuth();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [clientError, setClientError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setClientError("");
    if (password !== confirmPassword) {
      setClientError("Passwords do not match");
      return;
    }
    if (password.length < 6) {
      setClientError("Password must be at least 6 characters");
      return;
    }
    register.mutate({ username, email, password });
  };

  const errorMsg = clientError || register.error?.message;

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
            <p className="text-muted-foreground font-serif italic mt-2">Join the kitchen crew!</p>
          </div>

          <div className="bg-white rounded-2xl shadow-xl border-t-8 border-primary p-8 relative overflow-hidden">
            <div className="absolute inset-0 pointer-events-none opacity-[0.025] bg-[linear-gradient(0deg,transparent_23px,#000_24px)] bg-[length:100%_24px]" />
            <div className="relative z-10">
              <h2 className="text-2xl font-display font-bold text-primary text-center mb-6">Create Account</h2>

              {errorMsg && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-sm text-destructive text-center font-medium"
                >
                  {errorMsg}
                </motion.div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label className="font-bold uppercase tracking-wider text-xs text-muted-foreground">Username</Label>
                  <Input
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    placeholder="chef_john"
                    required
                    autoComplete="username"
                    className="h-12 font-serif text-base bg-background border-2 focus-visible:ring-primary/30"
                    data-testid="input-username"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="font-bold uppercase tracking-wider text-xs text-muted-foreground">Email</Label>
                  <Input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="chef@example.com"
                    required
                    autoComplete="email"
                    className="h-12 font-serif text-base bg-background border-2 focus-visible:ring-primary/30"
                    data-testid="input-email"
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
                      autoComplete="new-password"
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

                <div className="space-y-1.5">
                  <Label className="font-bold uppercase tracking-wider text-xs text-muted-foreground">Confirm Password</Label>
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    autoComplete="new-password"
                    className="h-12 font-serif text-base bg-background border-2 focus-visible:ring-primary/30"
                    data-testid="input-confirm-password"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={register.isPending}
                  className="w-full h-12 text-base font-bold uppercase tracking-widest bg-primary hover:bg-primary/90 shadow-md hover:shadow-lg transition-all mt-2"
                  data-testid="button-register"
                >
                  {register.isPending ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" /> Creating account...
                    </span>
                  ) : "Create Account"}
                </Button>
              </form>

              <div className="mt-6 text-center">
                <p className="text-sm text-muted-foreground font-serif">
                  Already have an account?{" "}
                  <Link href="/login" className="text-primary font-bold hover:underline">
                    Sign in
                  </Link>
                </p>
              </div>
            </div>
          </div>

          <p className="text-center text-xs text-muted-foreground mt-6 font-serif italic">
            "The secret ingredient is always love — and good ingredients."
          </p>
        </motion.div>
      </div>
    </div>
  );
}
