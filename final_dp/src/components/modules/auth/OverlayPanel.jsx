export default function OverlayPanel({ isSignUp, setIsSignUp }) {
  return (
    <div
      className={`
      hidden md:flex
      absolute top-0 right-0 w-1/2 h-full 
      flex-col
      px-10
      py-16

      flex items-center justify-center text-white
      transition-transform duration-700 ease-in-out
        bg-gradient-to-r
        from-blue-500
        via-blue-400
        to-cyan-400
      dark:bg-[linear-gradient(to_top,#09203f_0%,#537895_100%)]
      ${
        isSignUp ? '-translate-x-full' : 'translate-x-0'
      }`}
    >


      {!isSignUp ? (
        <div className="text-center px-8 py-12">
          <h2 className="text-4xl font-bold mb-4">Hello, Friend!</h2>
          <p className="mb-8 text-lg">
            Join us and start your journey with amazing features
          </p>
          <button
            onClick={() => setIsSignUp(true)}
            className="border-2 border-white text-white 
                       rounded-full px-8 py-3 
                       hover:bg-white hover:text-black
                       transition font-semibold
                       max-w-max
                       mx-auto"
          >
            Sign Up
          </button>
        </div>
      ) : (
        <div className="text-center px-8 py-12">
          <h2 className="text-4xl font-bold mb-4">Welcome Back!</h2>
          <p className="mb-8 text-lg">
            To keep connected with us please login with your personal details
          </p>
          <button
            onClick={() => setIsSignUp(false)}
            className="border-2 border-white text-white 
                       rounded-full px-8 py-3 
                       hover:bg-white hover:text-black
                       transition font-semibold
                       max-w-max
                       mx-auto
                       "
          >
            Sign In
          </button>
        </div>
      )}
    </div>
  )
}