export default function SignUpForm({ isSignUp }) {
  return (
    <div
      className={`absolute top-0 left-0 w-1/2 h-full 
      flex items-center justify-center px-12 
      transition-all duration-700 ease-in-out 
      ${
        isSignUp
          ? "translate-x-full opacity-100 pointer-events-auto"
          : "translate-x-0 opacity-0 pointer-events-none"
      }`}
    >
      <div className="w-full max-w-md space-y-5 
                      text-gray-800 dark:text-gray-100">

        {/* Title */}
        <h2 className="text-3xl font-bold mb-6">
          Create Account
        </h2>

        {/* Subtext */}
        <p className="mb-6 text-gray-500 dark:text-gray-400">
          Enter your details below
        </p>

        <form className="space-y-4">

          <input
            type="text"
            placeholder="Full Name"
            className="
              w-full 
              rounded-lg px-5 py-3
              transition

              bg-gray-200
              dark:bg-slate-700

              text-gray-800
              dark:text-gray-100

              focus:outline-none 
              focus:ring-2 
              focus:ring-blue-400
            "
          />

          <input
            type="email"
            placeholder="Email"
            className="
              w-full 
              rounded-lg px-5 py-3
              transition

              bg-gray-200
              dark:bg-slate-700

              text-gray-800
              dark:text-gray-100

              focus:outline-none 
              focus:ring-2 
              focus:ring-blue-400
            "
          />

          <input
            type="password"
            placeholder="Password"
            className="
              w-full 
              rounded-lg px-5 py-3
              transition

              bg-gray-200
              dark:bg-slate-700

              text-gray-800
              dark:text-gray-100

              focus:outline-none 
              focus:ring-2 
              focus:ring-blue-400
            "
          />

          <button
            type="submit"
            className="
              w-full 
              rounded-full 
              py-3 
              font-semibold 
              mt-4 
              transition-all duration-300

              bg-gradient-to-r
              from-blue-500
              to-cyan-400

              dark:bg-gradient-to-t
            dark:from-[#09203f]
            dark:to-[#537895]

            hover:scale-105
            "
          >
            Sign Up
          </button>

        </form>
      </div>
    </div>
  );
}