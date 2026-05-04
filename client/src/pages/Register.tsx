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
  const [name, setName] = useState("");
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
    register.mutate({ username: name, email, password });
  };

  const errorMsg = clientError || register.error?.message;

  return (
    <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center p-4">
      <div className="w-full max-w-md py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-2xl shadow-sm border border-stone-100 mb-6">
              <ChefHat size={32} className="text-rose-500" strokeWidth={1.5} />
            </div>
            <h1 className="text-4xl font-display font-medium text-stone-900 tracking-tight mb-2">
              Fridge Gourmet <span className="text-emerald-500 font-light">AI</span>
            </h1>
            <p className="text-stone-500 text-sm font-light tracking-wide">
              Create an account to start your culinary journey.
            </p>
          </div>

          <div className="bg-white rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-stone-100 p-8 sm:p-10">
            <h2 className="text-2xl font-medium text-stone-800 mb-6">Register</h2>

            {errorMsg && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mb-6 p-4 bg-rose-50 border border-rose-100 rounded-2xl text-sm text-rose-600 font-medium flex items-center"
              >
                {errorMsg}
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                  Full Name
                </Label>
                <Input
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Chef John"
                  required
                  autoComplete="name"
                  className="h-14 rounded-2xl bg-stone-50/50 border-stone-200 focus-visible:ring-emerald-500/20 focus-visible:border-emerald-500 transition-all px-4 text-stone-800 placeholder:text-stone-300"
                  data-testid="input-name"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                  Email Address
                </Label>
                <Input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="chef@example.com"
                  required
                  autoComplete="email"
                  className="h-14 rounded-2xl bg-stone-50/50 border-stone-200 focus-visible:ring-emerald-500/20 focus-visible:border-emerald-500 transition-all px-4 text-stone-800 placeholder:text-stone-300"
                  data-testid="input-email"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                  Password
                </Label>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    autoComplete="new-password"
                    className="h-14 rounded-2xl bg-stone-50/50 border-stone-200 focus-visible:ring-emerald-500/20 focus-visible:border-emerald-500 transition-all px-4 pr-12 text-stone-800 placeholder:text-stone-300"
                    data-testid="input-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-200 rounded-full p-1"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                  Confirm Password
                </Label>
                <Input
                  type={showPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  autoComplete="new-password"
                  className="h-14 rounded-2xl bg-stone-50/50 border-stone-200 focus-visible:ring-emerald-500/20 focus-visible:border-emerald-500 transition-all px-4 text-stone-800 placeholder:text-stone-300"
                  data-testid="input-confirm-password"
                />
              </div>

              <Button
                type="submit"
                disabled={register.isPending}
                className="w-full h-14 rounded-2xl text-sm font-medium bg-rose-500 hover:bg-rose-600 text-white shadow-[0_4px_14px_0_rgb(244,63,94,0.39)] hover:shadow-[0_6px_20px_rgba(244,63,94,0.23)] hover:-translate-y-0.5 transition-all duration-200 mt-2"
                data-testid="button-register"
              >
                {register.isPending ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" /> Creating account...
                  </span>
                ) : "Create Account"}
              </Button>
            </form>

            <div className="mt-8 text-center">
              <p className="text-sm text-stone-500">
                Already have an account?{" "}
                <Link href="/login" className="text-emerald-600 font-medium hover:text-emerald-700 transition-colors">
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
