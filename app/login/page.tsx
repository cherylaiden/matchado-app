import { ProtectedRoute } from "@/components/auth/protected-route"
import { LoginForm } from "@/components/auth/login-form"
import Image from "next/image"

export default function LoginPage() {
  return (
    <ProtectedRoute requireAuth={false} redirectTo="/">
      <div className="min-h-screen flex bg-[#F5F1EB]">
        {/* Left side - Image */}
        <div className="hidden lg:flex lg:w-1/2 relative">
          <Image
            src="/log-in-pic.JPG"
            alt="Matcha login"
            fill
            className="object-cover"
            priority
          />
        </div>
        
        {/* Right side - Login Form */}
        <div 
          className="w-full lg:w-1/2 flex items-center justify-center p-4 relative bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: 'url("/log-in-pic-3.jpg")' }}
        >
          <div className="absolute inset-0 bg-white/20 backdrop-blur-sm"></div>
          <div className="relative z-10">
            <LoginForm />
          </div>
        </div>
      </div>
    </ProtectedRoute>
  )
}
