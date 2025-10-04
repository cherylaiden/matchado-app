import { SignupForm } from "@/components/auth/signup-form"
import Image from "next/image"

export default function SignupPage() {
  return (
    <div className="min-h-screen flex bg-[#F5F1EB]">
      {/* Left side - Image */}
      <div className="hidden lg:flex lg:w-1/2 relative">
        <Image
          src="/sign-up-pic.webp"
          alt="Matcha signup"
          fill
          className="object-cover"
          priority
        />
      </div>
      
      {/* Right side - Signup Form */}
      <div 
        className="w-full lg:w-1/2 flex items-start justify-center p-4 pt-16 relative bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: 'url("/log-in-pic-3.jpg")' }}
      >
        <div className="absolute inset-0 bg-white/20 backdrop-blur-sm"></div>
        <div className="relative z-10">
          <SignupForm />
        </div>
      </div>
    </div>
  )
}
