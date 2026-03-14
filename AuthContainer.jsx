import { useState } from "react";
import SignInForm from "./SignInForm";
import SignUpForm from "./SignUpForm";
import OverlayPanel from "./OverlayPanel";

export default function AuthContainer() {
  const [isSignUp, setIsSignUp] = useState(false);

  return (
      <div className="
relative
w-full
max-w-5xl
min-h-[600px]
rounded-2xl
overflow-hidden
transition-colors duration-300

bg-white/90
dark:bg-[#1e293b]

shadow-2xl
dark:shadow-[0_20px_60px_rgba(0,0,0,0.6)]
">
      {/* Forms */}
      <SignInForm isSignUp={isSignUp} />
      <SignUpForm isSignUp={isSignUp} />

      {/* Overlay Panel */}
      <OverlayPanel isSignUp={isSignUp} setIsSignUp={setIsSignUp} />

      {/* Mobile Toggle Buttons */}
      <div className="md:hidden flex gap-4 p-6 border-t border-gray-200 absolute bottom-0 left-0 right-0">
        <button
          onClick={() => setIsSignUp(false)}
          className={`flex-1 py-2 rounded-full font-semibold transition ${
            !isSignUp
              ? "bg-gradient-to-r from-primaryStart to-primaryEnd text-white"
              : "bg-gray-100 text-gray-700"
          }`}
        >
          Sign In
        </button>
        <button
          onClick={() => setIsSignUp(true)}
          className={`flex-1 py-2 rounded-full font-semibold transition ${
            isSignUp
              ? "bg-gradient-to-r from-primaryStart to-primaryEnd text-white"
              : "bg-gray-100 text-gray-700"
          }`}
        >
          Sign Up
        </button>
      </div>
    </div>
  );
}
