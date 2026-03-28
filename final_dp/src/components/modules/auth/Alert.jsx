import { useEffect, useState } from "react";
import { Info, TriangleAlert, CircleX, CircleCheck, X } from "lucide-react";

const typeStyles = {
  info: "border-blue-300 bg-blue-100 text-blue-800",
  warning: "border-yellow-300 bg-yellow-100 text-yellow-800",
  error: "border-red-300 bg-red-100 text-red-800",
  success: "border-green-300 bg-green-100 text-green-800",
};

const iconMap = {
  "info-circle": <Info className="w-5 h-5" />,
  "warning-triangle": <TriangleAlert className="w-5 h-5" />,
  "error-circle": <CircleX className="w-5 h-5" />,
  "check-circle": <CircleCheck className="w-5 h-5" />,
};

export default function Alert({ alert, onClose, style, responsiveStyle }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    setShow(true);
    const timer = setTimeout(() => {
      setShow(false);
      setTimeout(onClose, 200);
    }, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const alertStyle = typeStyles[alert.type] || typeStyles.info;
  const icon = iconMap[alert.icon] || <Info className="w-5 h-5" />;

  return (
    <div
      className={`
       w-full max-w-sm border rounded-xl shadow-lg transition-all duration-300 overflow-hidden 
      ${alertStyle}
      ${show ? "translate-x-0 opacity-100" : "translate-x-5 opacity-0"}
      `}
      style={{
        ...style,
        ...responsiveStyle,
      }}
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 text-lg">{icon}</div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="font-semibold capitalize">{alert.label || alert.type}</p>
            {alert.closable && (
              <button
                onClick={() => {
                  setShow(false);
                  setTimeout(onClose, 100);
                }}
                className="text-sm opacity-70 hover:opacity-100"
                aria-label="Close alert"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <p className="text-sm mt-1 whitespace-nowrap overflow-hidden text-ellipsis">{alert.message}</p>
        </div>
      </div>
    </div>
  );
}
