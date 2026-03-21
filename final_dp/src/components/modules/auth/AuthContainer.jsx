import { useState } from "react";
import SignInForm from "./SignInForm";
import SignUpForm from "./SignUpForm";
import OverlayPanel from "./OverlayPanel";

export default function AuthContainer({ setMessage, setError, addAlert, navigate }) {
  const [isSignUp, setIsSignUp] = useState(false);

  return (
    <div
      className="
      relative
      w-full
      max-w-5xl
      min-h-[500px] md:min-h-[600px]
      rounded-3xl
      overflow-hidden
      transition-colors duration-300
      grid
      md:grid-cols-2
      bg-white/90
      dark:bg-[#1e293b]

      shadow-2xl
      dark:shadow-[0_20px_60px_rgba(0,0,0,0.6)]
      "
    >
      {/* Forms */}
      <SignInForm isSignUp={isSignUp} setMessage={setMessage} setError={setError} addAlert={addAlert} navigate={navigate} />
      <SignUpForm isSignUp={isSignUp} setMessage={setMessage} setError={setError} addAlert={addAlert} setIsSignUp={setIsSignUp} />

      {/* Overlay Panel */}
      <OverlayPanel isSignUp={isSignUp} setIsSignUp={setIsSignUp} />

      {/* Mobile Toggle Buttons */}
      <div className="mt-4 md:hidden
      py-3
      px-6">
  <button
    onClick={() => setIsSignUp(!isSignUp)}
    className="
    w-full
    py-3
    rounded-full
    font-semibold
    bg-gradient-to-r
    from-blue-500
    to-cyan-400
    text-white
    hover:opacity-90
    transition
"
  >
    {isSignUp ? "Sign In" : "Sign Up"}
  </button>
</div>
    </div>
  );
}
