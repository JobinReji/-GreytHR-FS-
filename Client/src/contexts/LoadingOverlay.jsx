import { motion, AnimatePresence } from "framer-motion";
import { useLoader } from "./LoaderContext";

export default function LoadingOverlay() {
  const { loading, message } = useLoader();

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-br from-black/70 to-gray-900/80 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Floating Orbs Loader */}
          <div className="flex space-x-3 mb-6">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="w-6 h-6 rounded-full bg-[#ba7c3c] dark:bg-[#67c4ed] shadow-lg"
                animate={{
                  y: [0, -15, 0],
                  opacity: [0.6, 1, 0.6],
                }}
                transition={{
                  repeat: Infinity,
                  duration: 1.2,
                  delay: i * 0.2,
                  ease: "easeInOut",
                }}
              />
            ))}
          </div>

          {/* Pulsing Message */}
          <motion.p
            className="text-lg font-semibold text-white tracking-wide"
            animate={{ opacity: [0.5, 1, 0.5], scale: [1, 1.05, 1] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
          >
            {message || "Loading..."}
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
