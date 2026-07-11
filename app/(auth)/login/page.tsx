import { Suspense } from "react";
import { LoginForm } from "./login-form";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/30 px-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">
            Masuk ke Dashboard
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Khusus admin & petugas klinik
          </p>
        </div>
        <Suspense fallback={<div className="h-64" />}>
          <LoginForm />
        </Suspense>

        <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm">
          <p className="font-medium text-amber-900">Mode Demo Portofolio</p>
          <p className="text-amber-800 mt-1">
            Silakan coba login pakai akun berikut:
          </p>
          <div className="mt-2 font-mono text-xs bg-white/60 rounded p-2 text-amber-900">
            <p>Email: admin@klinikku.id</p>
            <p>Password: admin123</p>
          </div>
        </div>
      </div>
    </main>
  );
}