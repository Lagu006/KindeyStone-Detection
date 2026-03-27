import { useState, FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/use-toast";

type LoginFormProps = {
  onLogin: (identity: string, password: string) => Promise<void>;
};

const isEmail = (value: string) => /\S+@\S+\.\S+/.test(value);

export default function LoginForm({ onLogin }: LoginFormProps) {
  const [identity, setIdentity] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!identity.trim() || !password.trim()) {
      toast({ title: "Missing fields", description: "Please enter username/email and password." });
      return;
    }

    if (identity.includes("@") && !isEmail(identity)) {
      toast({ title: "Invalid email", description: "Please enter a valid email address." });
      return;
    }

    setIsLoading(true);
    try {
      await onLogin(identity.trim(), password);
    } catch (error: any) {
      toast({ title: "Login failed", description: error?.message || "Unable to login" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-sm rounded-xl border border-border bg-card p-6 shadow-sm">
      <h2 className="mb-4 text-center text-xl font-bold">Login</h2>
      <label className="mb-2 block text-sm font-medium text-foreground">Username or Email</label>
      <Input
        value={identity}
        onChange={(e) => setIdentity(e.target.value)}
        placeholder="Enter username or email"
      />

      <label className="mt-4 mb-2 block text-sm font-medium text-foreground">Password</label>
      <div className="relative">
        <Input
          type={showPassword ? "text" : "password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter password"
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-2 top-2 text-xs text-muted-foreground"
        >
          {showPassword ? "Hide" : "Show"}
        </button>
      </div>

      <Button type="submit" className="mt-6 w-full" disabled={isLoading}>
        {isLoading ? "Signing in..." : "Sign In"}
      </Button>
    </form>
  );
}
